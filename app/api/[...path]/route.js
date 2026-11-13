import {insightsResponse} from '../../../lib/film-insights.js';
import {discoveryResponse} from '../../../lib/home-discovery.js';
import {runtimesResponse} from '../../../lib/movie-runtimes.js';
import {metadataResponse} from '../../../lib/movie-metadata.js';
import {directorsResponse} from '../../../lib/directors.js';
import {streamingResponse} from '../../../lib/streaming.js';
import {env} from 'cloudflare:workers';
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from '../../../lib/supabase-config.js';
export async function GET(req){return proxy(req)}
export async function POST(req){return proxy(req)}
async function proxy(req){
 const url=new URL(req.url);
 if(req.method!=='GET'&&req.headers.get('origin')&&req.headers.get('origin')!==url.origin)return Response.json({error:'Origem inválida'},{status:403});
 const path=url.pathname.slice(5);
 if(path==='push-internal')return Response.json({error:'Rota inválida'},{status:404});
 if(path==='push-cron'){
  if(req.method!=='POST'||!env.PUSH_CRON_SECRET||req.headers.get('authorization')!=='Bearer '+env.PUSH_CRON_SECRET)return Response.json({error:'Não autorizado'},{status:403});
  const cronHeaders={'Content-Type':'application/json','x-cine-cron':env.PUSH_CRON_SECRET};
  if(env.TMDB_API_KEY)cronHeaders['x-cine-tmdb-key']=env.TMDB_API_KEY;
  try{const r=await fetch(SUPABASE_URL+'/functions/v1/cineclub-api/push-internal',{method:'POST',headers:cronHeaders,body:'{}',signal:AbortSignal.timeout(55000)});return new Response(await r.text(),{status:r.status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}})}catch{return Response.json({error:'Notificações temporariamente indisponíveis'},{status:502})}
 }
 if(path==='home-discovery'&&req.method==='GET')return discoveryResponse(req,env);
 if(path==='film-insights')return insightsResponse(req,env);
 if(path==='runtimes')return runtimesResponse(req,env);
 if(['movie','person'].includes(path)&&req.method==='GET')return metadataResponse(req,env,path);
 if(path==='directors'&&req.method==='GET')return directorsResponse(req,env);
 if(path==='streaming')return streamingResponse(req,env.WATCHMODE_API_KEY);
 if(!/^[a-z-]+$/.test(path))return Response.json({error:'Rota inválida'},{status:400});
 const headers=new Headers({'apikey':SUPABASE_PUBLISHABLE_KEY,'Content-Type':'application/json','Origin':'https://cineclub-fabio.stonychair17.chatgpt.site'});
 if(env.TMDB_TOKEN)headers.set('x-cine-tmdb-token',env.TMDB_TOKEN);
 if(env.TMDB_API_KEY)headers.set('x-cine-tmdb-key',env.TMDB_API_KEY);
 if(env.OMDB_KEY)headers.set('x-cine-omdb-key',env.OMDB_KEY);
 // Forward only the Cineclub session, never the ChatGPT/hosting cookies or authorization headers.
 const session=req.headers.get('cookie')?.match(/(?:^|; )cine_session=([^;]+)/)?.[1];
 if(session&&/^[a-zA-Z0-9-]+$/.test(session))headers.set('cookie','cine_session='+session);
 try{
  const response=await fetch(SUPABASE_URL+'/functions/v1/cineclub-api/'+path+url.search,{method:req.method,headers,body:req.method==='POST'?await req.text():undefined,signal:AbortSignal.timeout(25000)});
  const out=new Headers({'Content-Type':'application/json','Cache-Control':'no-store'});
  const sessionCookie=response.headers.get('set-cookie')?.match(/(?:^|,\s*)cine_session=([^;,\s]*)/);
  if(sessionCookie)out.set('Set-Cookie',`cine_session=${sessionCookie[1]}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${sessionCookie[1]?'2592000':'0'}`);
  return new Response(await response.text(),{status:response.status,headers:out});
 }catch(e){console.error('Supabase backend unavailable',e.message);return Response.json({error:'O servidor está indisponível. Tente novamente em instantes.'},{status:502})}
}
