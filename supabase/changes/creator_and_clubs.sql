-- Read only consented friend activity; no new user, conversation or movie tables.
CREATE FUNCTION public.cineclub_creator_community(actor_id text,person_id text,person_name text,movie_ids jsonb) RETURNS jsonb
LANGUAGE sql SECURITY INVOKER SET search_path='' AS $$
 WITH friend_ids AS (SELECT DISTINCT CASE WHEN r.owner=actor_id THEN r.data::jsonb->>'to' ELSE r.owner END id FROM cineclub.records r WHERE r.kind='friend' AND r.data::jsonb->>'accepted'='true' AND (r.owner=actor_id OR r.data::jsonb->>'to'=actor_id)),
 friends AS (SELECT u.id,u.name FROM cineclub.users u JOIN friend_ids f ON u.id=f.id WHERE NOT EXISTS(SELECT 1 FROM cineclub.records b WHERE b.kind='block' AND ((b.owner=actor_id AND b.data::jsonb->>'to'=u.id) OR (b.owner=u.id AND b.data::jsonb->>'to'=actor_id)))),
 favorites AS (SELECT DISTINCT r.owner,(r.data::jsonb->'movie'->>'id')::text movie FROM cineclub.records r JOIN friends f ON f.id=r.owner WHERE r.kind='mark' AND r.room='' AND r.data::jsonb->>'type'='favorite' AND coalesce((SELECT s.data::jsonb->>'activity' FROM cineclub.records s WHERE s.owner=f.id AND s.kind='social-preferences' AND s.room='' ORDER BY s.created DESC LIMIT 1),'true')<>'false' AND r.data::jsonb->'movie'->>'id' IN (SELECT jsonb_array_elements_text(movie_ids)))
 SELECT jsonb_build_object('followers',coalesce((SELECT jsonb_agg(to_jsonb(f) ORDER BY f.name,f.id) FROM friends f WHERE coalesce((SELECT s.data::jsonb->>'friends' FROM cineclub.records s WHERE s.kind='director-sharing' AND s.owner=f.id AND s.room='' ORDER BY s.created DESC LIMIT 1),'false')='true' AND EXISTS(SELECT 1 FROM cineclub.records r WHERE r.owner=f.id AND r.kind='follow' AND r.room='' AND (r.data::jsonb->>'id'=person_id OR (r.data::jsonb->>'id' IS NULL AND r.data::jsonb->>'name'=person_name)))),'[]'::jsonb),'favorites',coalesce((SELECT jsonb_agg(to_jsonb(q)) FROM (SELECT movie::bigint id,count(*) count FROM favorites GROUP BY movie ORDER BY count(*) DESC,movie LIMIT 5) q),'[]'::jsonb));
$$;
REVOKE ALL ON FUNCTION public.cineclub_creator_community(text,text,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cineclub_creator_community(text,text,text,jsonb) TO service_role;
-- The shared shelf and collective ratings reuse records and current room membership.
CREATE FUNCTION public.cineclub_club(action text,p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE room_id text:=p->>'room';actor_id text:=p->>'actor';movie_id text:=p->'movie'->>'id';room_record cineclub.records; shelf cineclub.records; rows jsonb; stamp bigint:=(extract(epoch from clock_timestamp())*1000)::bigint; new_data jsonb; rating_id text; week text:=to_char(timezone('America/Sao_Paulo',current_timestamp)::date-(extract(isodow FROM timezone('America/Sao_Paulo',current_timestamp))::integer-1),'YYYY-MM-DD'); poll_id text; options jsonb;
BEGIN
 SELECT * INTO room_record FROM cineclub.records WHERE id=room_id AND kind='room' FOR SHARE;
 IF NOT FOUND OR room_record.data::jsonb->>'private' IS DISTINCT FROM 'false' OR NOT EXISTS(SELECT 1 FROM cineclub.members m WHERE m.room=room_id AND m."user"=actor_id) THEN RETURN jsonb_build_object('error','not_member'); END IF;
 IF action NOT IN ('state','add','remove','rate','unrate','weekly-poll') THEN RETURN jsonb_build_object('error','invalid_action'); END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended('cineclub-club:'||room_id,0));
 SELECT * INTO shelf FROM cineclub.records WHERE id='club-shelf:'||room_id AND kind='club-list';
 IF action IN ('add','remove') THEN
  IF action='add' THEN
   IF jsonb_typeof(p->'movie')<>'object' OR coalesce(movie_id,'')!~'^[1-9][0-9]{0,9}$' OR length(coalesce(p->'movie'->>'title','')) NOT BETWEEN 1 AND 250 THEN RETURN jsonb_build_object('error','invalid_movie'); END IF;
   IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(coalesce(shelf.data::jsonb->'movies','[]')) m WHERE m->>'id'=movie_id) THEN
    new_data:=jsonb_build_object('movies',coalesce(shelf.data::jsonb->'movies','[]')||jsonb_build_array(p->'movie'),'updatedAt',stamp);
   END IF;
  ELSE
   movie_id:=p->>'movieId';SELECT jsonb_build_object('movies',coalesce(jsonb_agg(m),'[]'::jsonb),'updatedAt',stamp) INTO new_data FROM jsonb_array_elements(coalesce(shelf.data::jsonb->'movies','[]')) m WHERE m->>'id'<>movie_id;
  END IF;
  IF new_data IS NOT NULL THEN INSERT INTO cineclub.records(id,kind,owner,room,data,created) VALUES('club-shelf:'||room_id,'club-list',room_record.owner,room_id,new_data::text,stamp) ON CONFLICT(id) DO UPDATE SET data=EXCLUDED.data; END IF;
 END IF;
 IF action IN ('rate','unrate') THEN
  movie_id:=p->>'movieId';IF coalesce(movie_id,'')!~'^[1-9][0-9]{0,9}$' THEN RETURN jsonb_build_object('error','invalid_movie'); END IF;
  rating_id:='club-rating:'||room_id||':'||actor_id||':'||movie_id;
  IF action='rate' THEN
   IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(coalesce(shelf.data::jsonb->'movies','[]')) m WHERE m->>'id'=movie_id) OR coalesce(p->>'rating','')!~'^[1-5]$' THEN RETURN jsonb_build_object('error','invalid_rating'); END IF;
   INSERT INTO cineclub.records(id,kind,owner,room,data,created) VALUES(rating_id,'club-rating',actor_id,room_id,jsonb_build_object('movie',movie_id::bigint,'rating',(p->>'rating')::integer,'updatedAt',stamp)::text,stamp) ON CONFLICT(id) DO UPDATE SET data=EXCLUDED.data;
  ELSE DELETE FROM cineclub.records WHERE id=rating_id AND owner=actor_id AND kind='club-rating'; END IF;
 END IF;
 IF action='weekly-poll' THEN
  poll_id:='club-week:'||room_id||':'||week;
  IF NOT EXISTS(SELECT 1 FROM cineclub.records WHERE id=poll_id AND kind='poll') THEN
   IF jsonb_typeof(p->'movieIds') IS DISTINCT FROM 'array' OR jsonb_array_length(p->'movieIds') NOT BETWEEN 2 AND 10 THEN RETURN jsonb_build_object('error','invalid_options'); END IF;
   WITH chosen AS (SELECT DISTINCT ON (m->>'id') left(m->>'title',78)||CASE WHEN coalesce(m->>'year','')~'^[0-9]{4}$' THEN ' ('||(m->>'year')||')' ELSE '' END label,a.ordinal FROM jsonb_array_elements(coalesce(shelf.data::jsonb->'movies','[]')) WITH ORDINALITY a(m,ordinal) WHERE m->>'id' IN (SELECT jsonb_array_elements_text(p->'movieIds')) ORDER BY m->>'id',a.ordinal), labels AS (SELECT label||CASE WHEN count(*) OVER(PARTITION BY label)>1 THEN ' · '||(row_number() OVER(ORDER BY ordinal))::text ELSE '' END option,ordinal FROM chosen)
   SELECT jsonb_agg(option ORDER BY ordinal) INTO options FROM labels;
   IF coalesce(jsonb_array_length(options),0)<>jsonb_array_length(p->'movieIds') THEN RETURN jsonb_build_object('error','invalid_options'); END IF;
   INSERT INTO cineclub.records(id,kind,owner,room,data,created) VALUES(poll_id,'poll',actor_id,room_id,jsonb_build_object('title','Filme da semana · '||to_char(week::date,'DD/MM'),'options',options,'clubWeek',week)::text,stamp);
  END IF;
 END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.created),'[]'::jsonb) INTO rows FROM cineclub.records r WHERE r.room=room_id AND (r.kind IN ('club-list','club-rating') OR (r.kind='poll' AND r.data::jsonb ? 'clubWeek') OR (r.kind='vote' AND left(r.data::jsonb->>'target',length('club-week:'||room_id||':'))='club-week:'||room_id||':'));
 RETURN jsonb_build_object('records',rows,'week',week);
END $$;
REVOKE ALL ON FUNCTION public.cineclub_club(text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cineclub_club(text,jsonb) TO service_role;
