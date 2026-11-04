-- Called only by the authenticated application backend, with its verified session user.
CREATE OR REPLACE FUNCTION public.cineclub_leave_group(room_id text,actor_id text)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE group_row cineclub.records%ROWTYPE; details jsonb; remaining jsonb; next_owner text;
BEGIN
 SELECT * INTO group_row FROM cineclub.records WHERE id=room_id AND kind='room' FOR UPDATE;
 IF NOT FOUND THEN RETURN jsonb_build_object('error','not_found'); END IF;
 details:=group_row.data::jsonb;
 IF coalesce((details->>'private')::boolean,false) THEN RETURN jsonb_build_object('error','private_chat'); END IF;
 IF NOT EXISTS(SELECT 1 FROM cineclub.members WHERE room=room_id AND "user"=actor_id) THEN RETURN jsonb_build_object('error','not_member'); END IF;
 SELECT coalesce(jsonb_agg(value ORDER BY ord),'[]'::jsonb) INTO remaining FROM jsonb_array_elements_text(details->'people') WITH ORDINALITY AS people(value,ord) WHERE value<>actor_id;
 next_owner:=CASE WHEN group_row.owner=actor_id THEN coalesce(remaining->>0,actor_id) ELSE group_row.owner END;
 UPDATE cineclub.records SET data=jsonb_set(details,'{people}',remaining)::text,owner=next_owner WHERE id=room_id;
 DELETE FROM cineclub.members WHERE room=room_id AND "user"=actor_id;
 RETURN jsonb_build_object('ok',true,'owner',next_owner);
END;$$;
REVOKE ALL ON FUNCTION public.cineclub_leave_group(text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cineclub_leave_group(text,text) TO service_role;
