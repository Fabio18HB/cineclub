CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
CREATE FUNCTION cineclub.dispatch_push() RETURNS bigint LANGUAGE sql SECURITY INVOKER SET search_path='' AS $fn$
 SELECT net.http_post(url:='https://cineclub-fabio.stonychair17.chatgpt.site/api/push-cron',headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||(SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name='cineclub_cron_secret')),body:='{}'::jsonb,timeout_milliseconds:=60000);
$fn$;
REVOKE ALL ON FUNCTION cineclub.dispatch_push() FROM public,anon,authenticated;
SELECT cron.schedule('cineclub-web-push','* * * * *','SELECT cineclub.dispatch_push()');
