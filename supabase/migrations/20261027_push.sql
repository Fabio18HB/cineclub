-- Private Web Push delivery state; the browser only uses authenticated Cineclub endpoints.
CREATE TABLE cineclub.push_config(id boolean PRIMARY KEY DEFAULT true CHECK(id), value jsonb NOT NULL);
CREATE TABLE cineclub.push_devices(endpoint text PRIMARY KEY,user_id text NOT NULL REFERENCES cineclub.users(id) ON DELETE CASCADE,session_id text NOT NULL REFERENCES cineclub.sessions(id) ON DELETE CASCADE,subscription jsonb NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE cineclub.push_jobs(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,user_id text NOT NULL REFERENCES cineclub.users(id) ON DELETE CASCADE,event_key text NOT NULL,payload jsonb NOT NULL,created_at timestamptz NOT NULL DEFAULT now(),next_try timestamptz NOT NULL DEFAULT now(),locked_until timestamptz,attempts int NOT NULL DEFAULT 0,sent_at timestamptz,UNIQUE(user_id,event_key));
CREATE INDEX push_jobs_pending ON cineclub.push_jobs(next_try) WHERE sent_at IS NULL;
CREATE INDEX push_devices_user ON cineclub.push_devices(user_id);
ALTER TABLE cineclub.push_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE cineclub.push_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE cineclub.push_jobs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON cineclub.push_config,cineclub.push_devices,cineclub.push_jobs FROM public,anon,authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON cineclub.push_config,cineclub.push_devices,cineclub.push_jobs TO service_role;
GRANT USAGE,SELECT ON SEQUENCE cineclub.push_jobs_id_seq TO service_role;
CREATE FUNCTION cineclub.queue_push() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE target text; pref jsonb; info jsonb; roomdata jsonb; sender text;
BEGIN
 IF NEW.kind IN ('message','poll','event') THEN
  SELECT data::jsonb INTO roomdata FROM cineclub.records WHERE id=NEW.room AND kind='room';
  SELECT name INTO sender FROM cineclub.users WHERE id=NEW.owner;
  FOR target IN SELECT "user" FROM cineclub.members WHERE room=NEW.room AND "user"<>NEW.owner LOOP
   SELECT data::jsonb INTO pref FROM cineclub.records WHERE owner=target AND kind='preferences' ORDER BY created DESC LIMIT 1;
   IF coalesce((pref->>'chatAlerts')::boolean,true) AND EXISTS(SELECT 1 FROM cineclub.push_devices WHERE user_id=target) THEN
    info:=jsonb_build_object('title',CASE WHEN coalesce((roomdata->>'private')::boolean,false) THEN coalesce(sender,'Nova mensagem') ELSE coalesce(roomdata->>'name','Grupo Cineclub') END,'body',CASE NEW.kind WHEN 'message' THEN 'Você recebeu uma nova mensagem.' WHEN 'poll' THEN 'Uma nova votação foi criada.' ELSE 'Um novo encontro foi marcado.' END,'url','/?chat='||NEW.room,'tag','chat-'||NEW.room);
    INSERT INTO cineclub.push_jobs(user_id,event_key,payload) VALUES(target,NEW.id,info) ON CONFLICT DO NOTHING;
   END IF;
  END LOOP;
 ELSIF NEW.kind='notice' AND EXISTS(SELECT 1 FROM cineclub.push_devices WHERE user_id=NEW.owner) THEN
  INSERT INTO cineclub.push_jobs(user_id,event_key,payload) VALUES(NEW.owner,NEW.id,jsonb_build_object('title',NEW.data::jsonb->>'title','body',NEW.data::jsonb->>'text','url',CASE WHEN NEW.data::jsonb ? 'movie' THEN '/?movie='||(NEW.data::jsonb->>'movie') ELSE '/' END,'tag',NEW.id)) ON CONFLICT DO NOTHING;
 END IF;
 RETURN NEW;
END;$fn$;
REVOKE ALL ON FUNCTION cineclub.queue_push() FROM public,anon,authenticated;
CREATE TRIGGER queue_cineclub_push AFTER INSERT ON cineclub.records FOR EACH ROW EXECUTE FUNCTION cineclub.queue_push();
CREATE FUNCTION public.cineclub_push(operation text,p jsonb DEFAULT '{}') RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $fn$
DECLARE result jsonb; token text;
BEGIN
 CASE operation
 WHEN 'config' THEN SELECT value INTO result FROM cineclub.push_config WHERE id;
 WHEN 'subscribe' THEN
  IF NOT EXISTS(SELECT 1 FROM cineclub.sessions WHERE id=p->>'session' AND "user"=p->>'user' AND expires>(extract(epoch from now())*1000)::bigint) THEN RAISE EXCEPTION 'Invalid session'; END IF;
  DELETE FROM cineclub.push_devices WHERE user_id=p->>'user' AND endpoint<>p->'subscription'->>'endpoint' AND endpoint IN (SELECT endpoint FROM cineclub.push_devices WHERE user_id=p->>'user' ORDER BY created_at DESC OFFSET 9);
  INSERT INTO cineclub.push_devices(endpoint,user_id,session_id,subscription) VALUES(p->'subscription'->>'endpoint',p->>'user',p->>'session',p->'subscription') ON CONFLICT(endpoint) DO UPDATE SET user_id=excluded.user_id,session_id=excluded.session_id,subscription=excluded.subscription,created_at=CASE WHEN cineclub.push_devices.user_id=excluded.user_id THEN cineclub.push_devices.created_at ELSE now() END;
  result:='{"ok":true}';
 WHEN 'unsubscribe' THEN DELETE FROM cineclub.push_devices WHERE user_id=p->>'user' AND endpoint=p->>'endpoint';result:='{"ok":true}';
 WHEN 'logout' THEN DELETE FROM cineclub.push_devices WHERE session_id=p->>'session';result:='{"ok":true}';
 WHEN 'test' THEN
  IF NOT EXISTS(SELECT 1 FROM cineclub.push_devices WHERE user_id=p->>'user') THEN RAISE EXCEPTION 'No devices';END IF;
  INSERT INTO cineclub.push_jobs(user_id,event_key,payload) VALUES(p->>'user','test-'||(p->>'key'),jsonb_build_object('title','Cineclub conectado!','body','As notificações deste aparelho estão funcionando.','url','/','tag','cineclub-test')) ON CONFLICT DO NOTHING;result:='{"ok":true}';
 WHEN 'claim' THEN
  WITH jobs AS (SELECT id FROM cineclub.push_jobs WHERE sent_at IS NULL AND next_try<=now() AND (locked_until IS NULL OR locked_until<now()) AND attempts<5 ORDER BY id FOR UPDATE SKIP LOCKED LIMIT 30), claimed AS (UPDATE cineclub.push_jobs SET locked_until=now()+interval '2 minutes',attempts=attempts+1 WHERE id IN(SELECT id FROM jobs) RETURNING *) SELECT coalesce(jsonb_agg(to_jsonb(c)||jsonb_build_object('devices',(SELECT coalesce(jsonb_agg(d.subscription),'[]') FROM cineclub.push_devices d JOIN cineclub.sessions s ON d.session_id=s.id WHERE d.user_id=c.user_id AND s.expires>(extract(epoch from now())*1000)::bigint AND d.created_at<=c.created_at))), '[]') INTO result FROM claimed c;
 WHEN 'ack' THEN UPDATE cineclub.push_jobs SET sent_at=now(),locked_until=NULL WHERE id=(p->>'id')::bigint;result:='{}';
 WHEN 'retry' THEN UPDATE cineclub.push_jobs SET next_try=now()+interval '5 minutes',locked_until=NULL WHERE id=(p->>'id')::bigint;result:='{}';
 WHEN 'expired' THEN DELETE FROM cineclub.push_devices WHERE endpoint=p->>'endpoint';result:='{}';
 WHEN 'targets' THEN SELECT coalesce(jsonb_agg(to_jsonb(u)),'[]') INTO result FROM (SELECT d.user_id AS id,extract(epoch from min(d.created_at))*1000 AS since,(SELECT data::jsonb FROM cineclub.records WHERE owner=d.user_id AND kind='preferences' ORDER BY created DESC LIMIT 1) AS preferences,(SELECT coalesce(jsonb_agg(jsonb_build_object('data',data::jsonb,'created',created)),'[]') FROM cineclub.records WHERE owner=d.user_id AND kind='follow') AS follows FROM cineclub.push_devices d JOIN cineclub.sessions s ON s.id=d.session_id WHERE s.expires>(extract(epoch from now())*1000)::bigint GROUP BY d.user_id) u;
 WHEN 'scan-claim' THEN
  UPDATE cineclub.push_config SET value=jsonb_set(value,'{lastScan}',to_jsonb(extract(epoch from now())::bigint)) WHERE id AND coalesce((value->>'lastScan')::bigint,0)<extract(epoch from now())-3600 RETURNING '{"claimed":true}'::jsonb INTO result;
 WHEN 'notice' THEN
  INSERT INTO cineclub.records(id,kind,owner,room,data,created) VALUES('release:'||(p->>'user')||':'||(p->>'key'),'notice',p->>'user','',(p->'data')::text,(extract(epoch from now())*1000)::bigint) ON CONFLICT DO NOTHING;result:='{}';
 WHEN 'cleanup' THEN DELETE FROM cineclub.push_jobs WHERE created_at<now()-interval '7 days';DELETE FROM cineclub.push_devices WHERE session_id IN(SELECT id FROM cineclub.sessions WHERE expires<(extract(epoch from now())*1000)::bigint);result:='{}';
 ELSE RAISE EXCEPTION 'Unknown push operation';END CASE;
 RETURN coalesce(result,'{}');
END;$fn$;
REVOKE ALL ON FUNCTION public.cineclub_push(text,jsonb) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cineclub_push(text,jsonb) TO service_role;
