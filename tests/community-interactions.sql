BEGIN;
INSERT INTO cineclub.users(id,email,name,hash,salt,created) VALUES('__community_tx_a','__community_tx_a@example.invalid','Ágata','test','test',1),('__community_tx_b','__community_tx_b@example.invalid','Bruno','test','test',1);
INSERT INTO cineclub.records(id,kind,owner,data,created) VALUES('__community_tx_post','community-post','__community_tx_a','{"text":"Rollback test","audience":"friends"}',1);
DO $$
DECLARE r jsonb; comment_id text;
BEGIN
 PERFORM public.cineclub_community('like','{"target":"__community_tx_post","actor":"__community_tx_b","liked":true}');
 r:=public.cineclub_community('like','{"target":"__community_tx_post","actor":"__community_tx_b","liked":true}');
 IF (r->>'likes')::integer<>1 OR NOT (r->>'liked')::boolean THEN RAISE EXCEPTION 'Like is not idempotent'; END IF;
 r:=public.cineclub_community('comment','{"target":"__community_tx_post","actor":"__community_tx_b","text":"Persisted comment"}');comment_id:=r->'items'->0->>'id';
 IF (r->>'comments')::integer<>1 OR r->'items'->0->>'content'<>'Persisted comment' THEN RAISE EXCEPTION 'Comment persistence failed'; END IF;
 r:=public.cineclub_community('delete-comment',jsonb_build_object('target','__community_tx_post','actor','__community_tx_a','comment',comment_id));
 IF (r->>'comments')::integer<>1 THEN RAISE EXCEPTION 'Non-author deleted a comment'; END IF;
 r:=public.cineclub_community('people','{"actor":"__community_tx_b","query":"agata"}');
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(r->'people') x WHERE x->>'id'='__community_tx_a') THEN RAISE EXCEPTION 'Accent-insensitive discovery failed'; END IF;
 INSERT INTO cineclub.records(id,kind,owner,data,created) VALUES('__community_tx_block','block','__community_tx_a','{"to":"__community_tx_b"}',1);
 r:=public.cineclub_community('thread','{"actor":"__community_tx_a","target":"__community_tx_post"}');
 IF (r->>'comments')::integer<>0 OR (r->>'likes')::integer<>0 THEN RAISE EXCEPTION 'Blocked interactions leaked'; END IF;
 DELETE FROM cineclub.records WHERE id='__community_tx_block';
 r:=public.cineclub_community('like','{"target":"__community_tx_post","actor":"__community_tx_b","liked":false}');IF (r->>'likes')::integer<>0 THEN RAISE EXCEPTION 'Unlike failed'; END IF;
 r:=public.cineclub_community('delete-comment',jsonb_build_object('target','__community_tx_post','actor','__community_tx_b','comment',comment_id));IF (r->>'comments')::integer<>0 THEN RAISE EXCEPTION 'Author deletion failed'; END IF;
 PERFORM public.cineclub_community('comment','{"target":"__community_tx_post","actor":"__community_tx_b","text":"Cascade test"}');
 DELETE FROM cineclub.records WHERE id='__community_tx_post';IF EXISTS(SELECT 1 FROM cineclub.community_comments WHERE target='__community_tx_post') THEN RAISE EXCEPTION 'Orphan comments'; END IF;
 IF has_function_privilege('anon','public.cineclub_community(text,jsonb)','execute') OR has_function_privilege('authenticated','public.cineclub_community(text,jsonb)','execute') THEN RAISE EXCEPTION 'Client RPC access'; END IF;
END $$;
ROLLBACK;
SELECT 'PASS: real Postgres persistence, unique likes, comment ownership, discovery, blocking, cascading cleanup and private RPC; test rows rolled back' AS result;
