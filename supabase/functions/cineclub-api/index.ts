import {createPush} from './push.ts';
import {createHandler} from './backend.js';
import {createDatabase} from './postgres.js';
const DB=createDatabase(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const origin='https://cineclub-fabio.stonychair17.chatgpt.site';
Deno.serve(async(req:Request)=>{
 const edgeUrl=new URL(req.url);
 const path=edgeUrl.pathname.replace(/^\/cineclub-api\/?/,'').replace(/^\/functions\/v1\/cineclub-api\/?/,'');
 if(!/^[a-z-]+$/.test(path))return Response.json({error:'Rota não encontrada'},{status:404});
 if(req.method!=='GET'&&req.method!=='POST')return Response.json({error:'Método inválido'},{status:405});
 // Custom Cineclub sessions authenticate every protected operation in backend.js.
 // The gateway JWT check is replaced by that explicit application authentication.
 const environment={TMDB_TOKEN:req.headers.get('x-cine-tmdb-token')||Deno.env.get('TMDB_TOKEN'),TMDB_API_KEY:req.headers.get('x-cine-tmdb-key')||Deno.env.get('TMDB_API_KEY')};
 const PUSH=createPush(DB,environment);
 if(path==='push-internal'){if(req.method!=='POST'||!await PUSH.authorized(req.headers.get('x-cine-cron')||''))return Response.json({error:'Não autorizado'},{status:403});return Response.json(await PUSH.run());}
 const requestBody=req.method==='POST'?await req.text():undefined;
 let pushRecord=false;try{pushRecord=(path==='record'&&['message','poll','event'].includes(JSON.parse(requestBody||'{}').kind))||(path==='club-action'&&JSON.parse(requestBody||'{}').action==='weekly-poll')}catch{}
 if(pushRecord||path==='push-test')EdgeRuntime.waitUntil(PUSH.warm().catch(()=>console.warn('Push warm-up unavailable')));
 const backend=createHandler({DB,PUSH,TMDB_TOKEN:req.headers.get('x-cine-tmdb-token')||Deno.env.get('TMDB_TOKEN'),TMDB_API_KEY:req.headers.get('x-cine-tmdb-key')||Deno.env.get('TMDB_API_KEY'),OMDB_KEY:req.headers.get('x-cine-omdb-key')||Deno.env.get('OMDB_KEY')});
 const response=await backend(new Request(origin+'/api/'+path+edgeUrl.search,{method:req.method,headers:req.headers,body:requestBody}));
 if(req.method==='POST'&&response.ok&&pushRecord)EdgeRuntime.waitUntil(PUSH.flush().catch(()=>console.warn('Push delivery postponed')));
 return response;
});
