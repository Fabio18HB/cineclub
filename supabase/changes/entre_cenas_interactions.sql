-- Reuse Cinectra users and source records; no duplicate activity or profile snapshots.
CREATE TABLE cineclub.community_likes (
 target text NOT NULL REFERENCES cineclub.records(id) ON DELETE CASCADE,
 actor text NOT NULL REFERENCES cineclub.users(id) ON DELETE CASCADE,
 created bigint NOT NULL DEFAULT (extract(epoch from clock_timestamp())*1000)::bigint,
 PRIMARY KEY(target,actor)
);
CREATE TABLE cineclub.community_comments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 target text NOT NULL REFERENCES cineclub.records(id) ON DELETE CASCADE,
 actor text NOT NULL REFERENCES cineclub.users(id) ON DELETE CASCADE,
 content text NOT NULL CHECK(length(btrim(content)) BETWEEN 1 AND 1000),
 created bigint NOT NULL DEFAULT (extract(epoch from clock_timestamp())*1000)::bigint
);
CREATE INDEX community_comments_target_created ON cineclub.community_comments(target,created DESC,id);
CREATE INDEX community_comments_actor ON cineclub.community_comments(actor);
CREATE INDEX community_likes_actor ON cineclub.community_likes(actor);
ALTER TABLE cineclub.community_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE cineclub.community_comments ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON cineclub.community_likes,cineclub.community_comments FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,DELETE ON cineclub.community_likes,cineclub.community_comments TO service_role;
-- Edge validates session, friendship, blocking and source sharing before calling this RPC.
CREATE FUNCTION public.cineclub_community(action text,p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE result jsonb; target_id text:=p->>'target'; actor_id text:=p->>'actor'; skip_count integer:=least(10000,greatest(0,coalesce((p->>'offset')::integer,0)));
BEGIN
 IF action='people' THEN
  SELECT jsonb_build_object('people',coalesce(jsonb_agg(to_jsonb(q)),'[]'::jsonb),'nextOffset',CASE WHEN count(*)=24 THEN skip_count+24 ELSE NULL END) INTO result FROM (SELECT u.id,u.name,u.bio FROM cineclub.users u WHERE u.id<>actor_id AND position(lower(translate(coalesce(p->>'query',''),'áàâãéêíóôõúüçÁÀÂÃÉÊÍÓÔÕÚÜÇ','aaaaeeiooouucAAAAEEIOOOUUC')) in lower(translate(u.name,'áàâãéêíóôõúüçÁÀÂÃÉÊÍÓÔÕÚÜÇ','aaaaeeiooouucAAAAEEIOOOUUC')))>0 AND NOT EXISTS(SELECT 1 FROM cineclub.records b WHERE b.kind='block' AND ((b.owner=actor_id AND b.data::jsonb->>'to'=u.id) OR (b.owner=u.id AND b.data::jsonb->>'to'=actor_id))) ORDER BY lower(u.name),u.id LIMIT 24 OFFSET skip_count) q;
  RETURN result;
 END IF;
 IF action='summaries' THEN
  IF jsonb_array_length(p->'targets')>100 THEN RAISE EXCEPTION 'Too many activities'; END IF;
  SELECT coalesce(jsonb_object_agg(t.id,jsonb_build_object('likes',(SELECT count(*) FROM cineclub.community_likes l WHERE l.target=t.id AND NOT EXISTS(SELECT 1 FROM cineclub.records b WHERE b.kind='block' AND ((b.owner=actor_id AND b.data::jsonb->>'to'=l.actor) OR (b.owner=l.actor AND b.data::jsonb->>'to'=actor_id)))),'liked',EXISTS(SELECT 1 FROM cineclub.community_likes l WHERE l.target=t.id AND l.actor=actor_id),'comments',(SELECT count(*) FROM cineclub.community_comments c WHERE c.target=t.id AND NOT EXISTS(SELECT 1 FROM cineclub.records b WHERE b.kind='block' AND ((b.owner=actor_id AND b.data::jsonb->>'to'=c.actor) OR (b.owner=c.actor AND b.data::jsonb->>'to'=actor_id)))))),'{}'::jsonb) INTO result FROM (SELECT DISTINCT jsonb_array_elements_text(p->'targets') id) t;
  RETURN result;
 END IF;
 IF action='like' THEN
  IF (p->>'liked')::boolean THEN INSERT INTO cineclub.community_likes(target,actor) VALUES(target_id,actor_id) ON CONFLICT DO NOTHING;
  ELSE DELETE FROM cineclub.community_likes WHERE target=target_id AND actor=actor_id; END IF;
 ELSIF action='comment' THEN
  INSERT INTO cineclub.community_comments(target,actor,content) VALUES(target_id,actor_id,btrim(p->>'text'));
 ELSIF action='delete-comment' THEN
  DELETE FROM cineclub.community_comments WHERE id=(p->>'comment')::uuid AND target=target_id AND actor=actor_id;
 ELSIF action<>'thread' THEN RAISE EXCEPTION 'Invalid action'; END IF;
 SELECT jsonb_build_object('likes',(SELECT count(*) FROM cineclub.community_likes l WHERE l.target=target_id AND NOT EXISTS(SELECT 1 FROM cineclub.records b WHERE b.kind='block' AND ((b.owner=actor_id AND b.data::jsonb->>'to'=l.actor) OR (b.owner=l.actor AND b.data::jsonb->>'to'=actor_id)))),'liked',EXISTS(SELECT 1 FROM cineclub.community_likes l WHERE l.target=target_id AND l.actor=actor_id),'comments',(SELECT count(*) FROM cineclub.community_comments c WHERE c.target=target_id AND NOT EXISTS(SELECT 1 FROM cineclub.records b WHERE b.kind='block' AND ((b.owner=actor_id AND b.data::jsonb->>'to'=c.actor) OR (b.owner=c.actor AND b.data::jsonb->>'to'=actor_id)))),'items',coalesce((SELECT jsonb_agg(to_jsonb(q) ORDER BY q.created DESC,q.id DESC) FROM (SELECT c.id,c.actor,c.content,c.created,u.name FROM cineclub.community_comments c JOIN cineclub.users u ON u.id=c.actor WHERE c.target=target_id AND NOT EXISTS(SELECT 1 FROM cineclub.records b WHERE b.kind='block' AND ((b.owner=actor_id AND b.data::jsonb->>'to'=c.actor) OR (b.owner=c.actor AND b.data::jsonb->>'to'=actor_id))) ORDER BY c.created DESC,c.id DESC LIMIT 20 OFFSET skip_count) q),'[]'::jsonb),'offset',skip_count) INTO result;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.cineclub_community(text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cineclub_community(text,jsonb) TO service_role;
