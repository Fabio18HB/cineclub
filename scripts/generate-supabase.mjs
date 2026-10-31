import {readFileSync,writeFileSync} from 'node:fs';
const source=readFileSync('supabase/functions/cineclub-api/backend.js','utf8');
const queries=[...new Set([...source.matchAll(/'((?:SELECT |INSERT |UPDATE |DELETE )[^']*)'/g)].map(m=>m[1]))];
let schema=`-- Cineclub backend-only schema. Public clients have no direct table or SQL access.
CREATE SCHEMA cineclub;
REVOKE ALL ON SCHEMA cineclub FROM public, anon, authenticated;
GRANT USAGE ON SCHEMA cineclub TO service_role;
CREATE TABLE cineclub.users(id text PRIMARY KEY,email text NOT NULL UNIQUE,name text NOT NULL,hash text NOT NULL,salt text NOT NULL,bio text NOT NULL DEFAULT '',created bigint NOT NULL);
CREATE TABLE cineclub.sessions(id text PRIMARY KEY,"user" text NOT NULL REFERENCES cineclub.users(id) ON DELETE CASCADE,expires bigint NOT NULL);
CREATE TABLE cineclub.records(id text PRIMARY KEY,kind text NOT NULL,owner text NOT NULL REFERENCES cineclub.users(id) ON DELETE CASCADE,room text NOT NULL DEFAULT '',data text NOT NULL CHECK(jsonb_typeof(data::jsonb)='object'),created bigint NOT NULL);
CREATE TABLE cineclub.members(id text PRIMARY KEY,room text NOT NULL REFERENCES cineclub.records(id) ON DELETE CASCADE,"user" text NOT NULL REFERENCES cineclub.users(id) ON DELETE CASCADE,UNIQUE(room,"user"));
ALTER TABLE cineclub.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE cineclub.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cineclub.records ENABLE ROW LEVEL SECURITY;
ALTER TABLE cineclub.members ENABLE ROW LEVEL SECURITY;
CREATE POLICY deny_clients ON cineclub.users TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY deny_clients ON cineclub.sessions TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY deny_clients ON cineclub.records TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY deny_clients ON cineclub.members TO anon, authenticated USING (false) WITH CHECK (false);
REVOKE ALL ON ALL TABLES IN SCHEMA cineclub FROM public,anon,authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA cineclub TO service_role;
CREATE INDEX records_owner_kind ON cineclub.records(owner,kind,created);
CREATE INDEX records_room_created ON cineclub.records(room,created);
CREATE INDEX records_friend_to ON cineclub.records((data::jsonb->>'to')) WHERE kind='friend';
CREATE INDEX sessions_user ON cineclub.sessions("user");
CREATE INDEX sessions_expires ON cineclub.sessions(expires);
CREATE INDEX members_user_room ON cineclub.members("user",room);
CREATE FUNCTION public.cineclub_query(operation text,p jsonb DEFAULT '[]') RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $fn$
DECLARE result jsonb;
BEGIN
CASE operation
`;
const map={};
queries.forEach((sql,index)=>{
 const key='q'+index;map[sql]=key;
 let count=0;let pg=sql.replaceAll('?',()=>`(p->>${count++})`);
 pg=pg.replaceAll(/\b(users|sessions|records|members)\b/g,'cineclub.$1').replaceAll(/\buser\b/g,'"user"');
 pg=pg.replaceAll(/json_extract\(data,(\(p->>\d+\))\)/g,"(data::jsonb->>replace($1,'$$.',''))").replaceAll('$$.','$.');
 pg=pg.replaceAll(/\)=1/g,")='true'");
 pg=pg.replace(/expires>(\(p->>\d+\))/,'expires>($1)::bigint');
 if(sql.startsWith('INSERT')){
  pg=pg.replace('INSERT OR IGNORE','INSERT');
  const last=count-1;if(/,(created|expires)\)/.test(sql))pg=pg.replace(`(p->>${last}))`,`(p->>${last})::bigint)`);
  if(sql.includes('OR IGNORE'))pg+=' ON CONFLICT DO NOTHING';
 }
 if(pg.startsWith('SELECT'))schema+=`WHEN '${key}' THEN SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM (${pg}) q;\n`;
 else schema+=`WHEN '${key}' THEN WITH q AS (${pg} RETURNING id) SELECT coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) INTO result FROM q;\n`;
});
schema+=`ELSE RAISE EXCEPTION 'Unknown Cineclub operation';
END CASE;
RETURN result;
END;$fn$;
REVOKE ALL ON FUNCTION public.cineclub_query(text,jsonb) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cineclub_query(text,jsonb) TO service_role;
CREATE FUNCTION public.cineclub_batch(items jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $fn$
DECLARE item jsonb; result jsonb := '[]';
BEGIN
FOR item IN SELECT value FROM jsonb_array_elements(items) LOOP
 result:=result||jsonb_build_array(public.cineclub_query(item->>'operation',item->'p'));
END LOOP;
RETURN result;
END;$fn$;
REVOKE ALL ON FUNCTION public.cineclub_batch(jsonb) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cineclub_batch(jsonb) TO service_role;
`;
writeFileSync('supabase/schema.sql',schema);writeFileSync('supabase/functions/cineclub-api/operations.js','export const operations='+JSON.stringify(map,null,2)+';\n');
console.log('Generated '+queries.length+' fixed, parameterized operations.');
