import {ApplicationServer} from 'jsr:@negrel/webpush@0.5.0';
import {validEndpoint,validSubscription} from './push-validation.js';
let cachedApplication:any=null,cachedUntil=0;
export function createPush(DB:any,env:any){
 const rpc=(operation:string,p:any={})=>DB.rpc('cineclub_push',{operation,p});
 let configPromise:Promise<any>|null=null,serverPromise:Promise<any>|null=null;
 const config=()=>{if(!configPromise)configPromise=rpc('config').catch(error=>{configPromise=null;throw error});return configPromise};
 const server=async()=>{if(cachedApplication&&cachedUntil>Date.now())return cachedApplication;if(cachedUntil&&cachedUntil<=Date.now()){cachedApplication=null;serverPromise=null;}if(!serverPromise)serverPromise=(async()=>{const c=await config();const keys={publicKey:await crypto.subtle.importKey('jwk',c.vapid.publicKey,{name:'ECDSA',namedCurve:'P-256'},true,['verify']),privateKey:await crypto.subtle.importKey('jwk',c.vapid.privateKey,{name:'ECDSA',namedCurve:'P-256'},false,['sign'])};return ApplicationServer.new({contactInformation:'mailto:fabheriq@gmail.com',vapidKeys:keys});})().then(application=>{cachedApplication=application;cachedUntil=Date.now()+600000;return application}).catch(error=>{serverPromise=null;configPromise=null;throw error});return serverPromise;};
 async function flush(){
  const jobs=await rpc('claim');let delivered=0,failed=0,index=0;
  async function deliver(job:any){let retry=false;
   await Promise.all(job.devices.map(async(subscription:any)=>{
    if(!validSubscription(subscription)){await rpc('expired',{endpoint:subscription.endpoint});return;}
    try{await(await server()).subscribe(subscription).pushTextMessage(JSON.stringify(job.payload),{ttl:3600,urgency:job.payload.url?.startsWith('/?chat=')||job.payload.tag==='cineclub-test'?'high':'normal'});delivered++;}
    catch(e:any){const status=e?.status||e?.statusCode||e?.response?.status;if(status===404||status===410)await rpc('expired',{endpoint:subscription.endpoint});else{retry=true;failed++;}}
   }));await rpc(retry?'retry':'ack',{id:job.id});
  }
  // A slow push endpoint must not hold every other recipient or queued message.
  await Promise.all(Array.from({length:Math.min(6,jobs.length)},async()=>{while(index<jobs.length){const job=jobs[index++];try{await deliver(job)}catch{failed++;await rpc('retry',{id:job.id}).catch(()=>{})}}}));
  return {delivered,failed,jobs:jobs.length};
 }
 async function remote(path:string,params:any={}){const url=new URL('https://api.themoviedb.org/3/'+path);for(const[k,v]of Object.entries(params))url.searchParams.set(k,String(v));if(env.TMDB_API_KEY)url.searchParams.set('api_key',env.TMDB_API_KEY);const r=await fetch(url,{headers:env.TMDB_TOKEN?{Authorization:'Bearer '+env.TMDB_TOKEN}:{},signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('TMDB unavailable');return r.json();}
 async function releases(){
  if(!(env.TMDB_API_KEY||env.TMDB_TOKEN))return {skipped:true};
  const claimed=await rpc('scan-claim');if(!claimed.claimed)return {skipped:true};
  const targets=await rpc('targets');if(!targets.length)return {users:0};
  const since=(ms:number)=>new Date(ms).toISOString().slice(0,10),today=new Date().toISOString().slice(0,10);
  let notices=0;const cinema=targets.filter((u:any)=>u.preferences?.cinemaAlerts!==false);
  if(cinema.length){const films=[];let total=1;for(let page=1;page<=Math.min(total,5);page++){const d=await remote('movie/now_playing',{region:'BR',language:'pt-BR',page});total=d.total_pages||1;films.push(...(d.results||[]));}for(const u of cinema)for(const m of films){if(m.release_date>=since(Number(u.since))&&m.release_date<=today){await rpc('notice',{user:u.id,key:'cinema-'+m.id,data:{title:'Novo filme em cartaz',text:m.title+' chegou aos cinemas no Brasil.',movie:m.id}});notices++;}}}
  const directors=new Map<string,any[]>();for(const u of targets)if(u.preferences?.directorAlerts!==false)for(const follow of(u.follows||[]).slice(0,30)){const name=follow.data.name;if(!name)continue;const list=directors.get(name)||[];list.push({user:u,follow});directors.set(name,list);}
  for(const[name,followers]of directors){try{let id=followers[0].follow.data.id;if(!id){const people=await remote('search/person',{query:name});id=people.results?.find((p:any)=>p.name.toLowerCase()===name.toLowerCase()&&p.known_for_department==='Directing')?.id;}if(!id)continue;const d=await remote(`person/${id}/movie_credits`,{language:'pt-BR'});for(const m of(d.crew||[]).filter((m:any)=>m.job==='Director'))for(const{user:u,follow}of followers){const threshold=since(Math.max(Number(u.since),Number(follow.created)));if(m.release_date>=threshold&&m.release_date<=today){await rpc('notice',{user:u.id,key:'director-'+id+'-'+m.id,data:{title:'Novo filme de '+name,text:m.title+' já foi lançado.',movie:m.id}});notices++;}}}catch{console.warn('Director release check unavailable');}}
  return {users:targets.length,notices};
 }
 return {
  async warm(){await server()},
  async key(){return {publicKey:(await config()).publicKey}},
  async authorized(secret:string){if(!secret||secret.length>256)return false;const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(secret)))).map(x=>x.toString(16).padStart(2,'0')).join('');return hash===(await config()).cronHash},
  async subscribe(user:any,session:string,subscription:any){if(!validSubscription(subscription))throw Error('Assinatura de notificação inválida');return rpc('subscribe',{user:user.id,session,subscription})},
  async unsubscribe(user:any,endpoint:string){if(!validEndpoint(endpoint))throw Error('Aparelho inválido');return rpc('unsubscribe',{user:user.id,endpoint})},
  logout:(session:string)=>rpc('logout',{session}),
  test:(user:any)=>rpc('test',{user:user.id,key:crypto.randomUUID()}),flush,
  async run(){let scan;try{scan=await releases()}catch{scan={unavailable:true}}const delivery=await flush();await rpc('cleanup');return {ok:true,scan,delivery};}
 };
}
