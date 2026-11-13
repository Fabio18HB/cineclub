// Cache public film credits only; no viewing history or account data belongs here.
const memory=new Map();
export async function insightsResponse(req,env,fetcher=fetch,edgeCache=globalThis.caches?.default){
 const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
 if(req.method!=='GET')return json({error:'Método inválido'},405);
 const raw=(new URL(req.url).searchParams.get('ids')||'').split(',');if(!raw.length||raw.length>12||raw.some(id=>! /^[1-9]\d{0,9}$/.test(id)))return json({error:'Escolha de 1 a 12 filmes válidos.'},400);
 if(!env.TMDB_API_KEY&&!env.TMDB_TOKEN)return json({error:'Créditos indisponíveis neste momento.'},503);
 const movies={},failed=[],ids=[...new Set(raw)];let cursor=0;
 await Promise.all(Array.from({length:Math.min(4,ids.length)},async()=>{while(cursor<ids.length){const id=ids[cursor++],key=new URL('/__metadata/film-insights-v1/'+id,req.url).href;try{
  const hit=memory.get(id);if(hit?.until>Date.now()){movies[id]=hit.data;continue}let cached;try{cached=await edgeCache?.match(key)}catch{}if(cached){movies[id]=await cached.json();continue}
  const url=new URL('https://api.themoviedb.org/3/movie/'+id);url.searchParams.set('append_to_response','credits');url.searchParams.set('language','pt-BR');if(env.TMDB_API_KEY)url.searchParams.set('api_key',env.TMDB_API_KEY);
  const r=await fetcher(url,{headers:env.TMDB_API_KEY?{}:{Authorization:'Bearer '+env.TMDB_TOKEN},signal:AbortSignal.timeout(7000)});if(!r.ok)throw Error('Metadata unavailable');const m=await r.json();if(Number(m.id)!==Number(id)||m.adult||!Array.isArray(m.credits?.crew)||!Array.isArray(m.credits?.cast))throw Error('Incomplete credits');
  const person=p=>({id:Number(p.id),name:String(p.name||'').slice(0,120),profile_path:/^\/[a-zA-Z0-9._-]+\.(jpg|png|webp)$/.test(p.profile_path||'')?p.profile_path:''});const unique=rows=>[...new Map(rows.filter(p=>Number.isSafeInteger(Number(p.id))&&Number(p.id)>0&&p.name).map(p=>[Number(p.id),person(p)])).values()];
  const data={id:Number(id),year:Number(m.release_date?.slice(0,4))||null,genres:(m.genres||[]).map(g=>({id:g.id,name:g.name})),directors:unique((m.credits?.crew||[]).filter(p=>p.job==='Director')),cast:unique(m.credits?.cast||[])};
  movies[id]=data;if(memory.size>=1500)memory.delete(memory.keys().next().value);memory.set(id,{data,until:Date.now()+30*86400000});try{await edgeCache?.put(key,Response.json(data,{headers:{'Cache-Control':'public,max-age=2592000'}}))}catch{}
 }catch{failed.push(Number(id))}}}));return json({movies,failed});
}
