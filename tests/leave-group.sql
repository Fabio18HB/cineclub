-- All fixtures are rolled back. No real accounts, groups or messages are changed.
BEGIN;
INSERT INTO cineclub.users(id,email,name,hash,salt,created) VALUES ('qa-leave-owner','qa-leave-owner@example.test','QA Owner','test','test',0),('qa-leave-member','qa-leave-member@example.test','QA Member','test','test',0),('qa-leave-outsider','qa-leave-outsider@example.test','QA Outsider','test','test',0);
INSERT INTO cineclub.records(id,kind,owner,room,data,created) VALUES
('qa-leave-a','room','qa-leave-owner','','{"people":["qa-leave-owner","qa-leave-member"],"private":false}',0),
('qa-leave-b','room','qa-leave-owner','','{"people":["qa-leave-owner","qa-leave-member"],"private":false}',0),
('qa-leave-private','room','qa-leave-owner','','{"people":["qa-leave-owner","qa-leave-member"],"private":true}',0);
INSERT INTO cineclub.members(id,room,"user") VALUES ('qa-la1','qa-leave-a','qa-leave-owner'),('qa-la2','qa-leave-a','qa-leave-member'),('qa-lb1','qa-leave-b','qa-leave-owner'),('qa-lb2','qa-leave-b','qa-leave-member'),('qa-lp1','qa-leave-private','qa-leave-owner');
SET LOCAL ROLE service_role;
DO $$ BEGIN
 IF public.cineclub_leave_group('qa-leave-a','qa-leave-outsider')->>'error'<>'not_member' THEN RAISE EXCEPTION 'outsider allowed';END IF;
 IF public.cineclub_leave_group('qa-leave-private','qa-leave-owner')->>'error'<>'private_chat' THEN RAISE EXCEPTION 'private conversation accepted';END IF;
 IF public.cineclub_leave_group('qa-leave-a','qa-leave-owner')->>'ok'<>'true' THEN RAISE EXCEPTION 'owner exit failed';END IF;
 IF (SELECT owner FROM cineclub.records WHERE id='qa-leave-a')<>'qa-leave-member' THEN RAISE EXCEPTION 'admin not transferred';END IF;
 IF EXISTS(SELECT 1 FROM cineclub.members WHERE room='qa-leave-a' AND "user"='qa-leave-owner') THEN RAISE EXCEPTION 'membership retained';END IF;
 IF (SELECT data::jsonb->'people' FROM cineclub.records WHERE id='qa-leave-a')<>'["qa-leave-member"]'::jsonb THEN RAISE EXCEPTION 'people not updated';END IF;
 IF public.cineclub_leave_group('qa-leave-a','qa-leave-owner')->>'error'<>'not_member' THEN RAISE EXCEPTION 'repeated leave accepted';END IF;
 PERFORM public.cineclub_leave_group('qa-leave-b','qa-leave-member');
 IF (SELECT owner FROM cineclub.records WHERE id='qa-leave-b')<>'qa-leave-owner' THEN RAISE EXCEPTION 'member exit changed admin';END IF;
 PERFORM public.cineclub_leave_group('qa-leave-a','qa-leave-member');
 IF (SELECT data::jsonb->'people' FROM cineclub.records WHERE id='qa-leave-a')<>'[]'::jsonb THEN RAISE EXCEPTION 'last participant not removed';END IF;
 IF has_function_privilege('anon','public.cineclub_leave_group(text,text)','execute') OR has_function_privilege('authenticated','public.cineclub_leave_group(text,text)','execute') THEN RAISE EXCEPTION 'RPC exposed';END IF;
END $$;
SELECT 'PASS: member and owner exits, admin transfer, final participant, private chats, outsider authorization and restricted RPC' AS result;
ROLLBACK;
