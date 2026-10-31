CREATE OR REPLACE FUNCTION public.cineclub_query(operation text,p jsonb DEFAULT '[]') RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $fn$
DECLARE result jsonb;
BEGIN
CASE operation
WHEN 'q0' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (SELECT * FROM cineclub.sessions WHERE id=(p->>0) AND expires>((p->>1))::bigint) q;
WHEN 'q1' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (SELECT id,name,email,bio FROM cineclub.users WHERE id=(p->>0)) q;
WHEN 'q2' THEN WITH q AS (INSERT INTO cineclub.records(id,kind,owner,room,data,created) VALUES((p->>0),(p->>1),(p->>2),(p->>3),(p->>4),(p->>5)::bigint) RETURNING id) SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM q;
WHEN 'q3' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (SELECT * FROM cineclub.users WHERE email=(p->>0)) q;
WHEN 'q4' THEN WITH q AS (INSERT INTO cineclub.users(id,email,name,hash,salt,created) VALUES((p->>0),(p->>1),(p->>2),(p->>3),(p->>4),(p->>5)::bigint) RETURNING id) SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM q;
WHEN 'q5' THEN WITH q AS (INSERT INTO cineclub.sessions(id,"user",expires) VALUES((p->>0),(p->>1),(p->>2)::bigint) RETURNING id) SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM q;
WHEN 'q6' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (SELECT data FROM cineclub.records WHERE owner=(p->>0) AND kind=(p->>1) ORDER BY created DESC LIMIT 1) q;
WHEN 'q7' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (SELECT * FROM cineclub.records WHERE owner=(p->>0) AND kind=(p->>1)) q;
WHEN 'q8' THEN WITH q AS (INSERT INTO cineclub.records(id,kind,owner,room,data,created) VALUES((p->>0),(p->>1),(p->>2),(p->>3),(p->>4),(p->>5)::bigint) ON CONFLICT DO NOTHING RETURNING id) SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM q;
WHEN 'q9' THEN WITH q AS (DELETE FROM cineclub.sessions WHERE id=(p->>0) RETURNING id) SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM q;
WHEN 'q10' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (SELECT * FROM cineclub.records WHERE owner=(p->>0) OR room IN (SELECT room FROM cineclub.members WHERE "user"=(p->>1)) OR (kind=(p->>2) AND (data::jsonb->>replace((p->>3),'$.',''))=(p->>4)) ORDER BY created) q;
WHEN 'q11' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (SELECT id,name,bio FROM cineclub.users WHERE id!=(p->>0) LIMIT 200) q;
WHEN 'q12' THEN WITH q AS (UPDATE cineclub.users SET name=(p->>0),bio=(p->>1) WHERE id=(p->>2) RETURNING id) SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM q;
WHEN 'q13' THEN WITH q AS (DELETE FROM cineclub.records WHERE room IN (SELECT id FROM cineclub.records WHERE kind=(p->>0) AND owner=(p->>1)) RETURNING id) SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM q;
WHEN 'q14' THEN WITH q AS (DELETE FROM cineclub.members WHERE room IN (SELECT id FROM cineclub.records WHERE kind=(p->>0) AND owner=(p->>1)) RETURNING id) SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM q;
WHEN 'q15' THEN WITH q AS (DELETE FROM cineclub.records WHERE owner=(p->>0) OR (kind=(p->>1) AND (data::jsonb->>replace((p->>2),'$.',''))=(p->>3)) RETURNING id) SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM q;
WHEN 'q16' THEN WITH q AS (DELETE FROM cineclub.members WHERE "user"=(p->>0) RETURNING id) SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM q;
WHEN 'q17' THEN WITH q AS (DELETE FROM cineclub.sessions WHERE "user"=(p->>0) RETURNING id) SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM q;
WHEN 'q18' THEN WITH q AS (DELETE FROM cineclub.users WHERE id=(p->>0) RETURNING id) SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM q;
WHEN 'q19' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (SELECT * FROM cineclub.records WHERE id=(p->>0) AND kind=(p->>1)) q;
WHEN 'q20' THEN WITH q AS (UPDATE cineclub.records SET data=(p->>0) WHERE id=(p->>1) RETURNING id) SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM q;
WHEN 'q21' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (SELECT id FROM cineclub.users WHERE id=(p->>0)) q;
WHEN 'q22' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (SELECT id FROM cineclub.records WHERE kind=(p->>0) AND ((owner=(p->>1) AND (data::jsonb->>replace((p->>2),'$.',''))=(p->>3)) OR (owner=(p->>4) AND (data::jsonb->>replace((p->>5),'$.',''))=(p->>6)))) q;
WHEN 'q23' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (SELECT id FROM cineclub.records WHERE kind=(p->>0) AND (data::jsonb->>replace((p->>1),'$.',''))='true' AND ((owner=(p->>2) AND (data::jsonb->>replace((p->>3),'$.',''))=(p->>4)) OR (owner=(p->>5) AND (data::jsonb->>replace((p->>6),'$.',''))=(p->>7)))) q;
WHEN 'q24' THEN WITH q AS (INSERT INTO cineclub.members(id,room,"user") VALUES((p->>0),(p->>1),(p->>2)) RETURNING id) SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM q;
WHEN 'q25' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (SELECT id FROM cineclub.members WHERE room=(p->>0) AND "user"=(p->>1)) q;
WHEN 'q26' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (SELECT * FROM cineclub.records WHERE id=(p->>0) AND room=(p->>1) AND kind=(p->>2)) q;
WHEN 'q27' THEN WITH q AS (DELETE FROM cineclub.records WHERE owner=(p->>0) AND kind=(p->>1) AND room=(p->>2) AND (data::jsonb->>replace((p->>3),'$.',''))=(p->>4) RETURNING id) SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM q;
WHEN 'q28' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (SELECT * FROM cineclub.records WHERE id=(p->>0) AND owner=(p->>1) AND kind=(p->>2)) q;
WHEN 'q29' THEN WITH q AS (DELETE FROM cineclub.records WHERE id=(p->>0) AND owner=(p->>1) RETURNING id) SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM q;
WHEN 'q30' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (SELECT id,name,bio FROM cineclub.users WHERE id=(p->>0)) q;
WHEN 'q31' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (SELECT * FROM cineclub.records WHERE owner=(p->>0) AND kind=(p->>1) AND (data::jsonb->>replace((p->>2),'$.',''))='true') q;
WHEN 'q32' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (SELECT * FROM cineclub.records WHERE owner=(p->>0) OR room IN (SELECT room FROM cineclub.members WHERE "user"=(p->>1)) OR id IN (SELECT room FROM cineclub.members WHERE "user"=(p->>2)) OR (kind=(p->>3) AND (data::jsonb->>replace((p->>4),'$.',''))=(p->>5)) ORDER BY created) q;
ELSE RAISE EXCEPTION 'Unknown Cineclub operation';
END CASE;
RETURN result;
END;$fn$;
REVOKE ALL ON FUNCTION public.cineclub_query(text,jsonb) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cineclub_query(text,jsonb) TO service_role;
