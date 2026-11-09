// Public film durations only. No account, viewing history or credential is cached.
const memory=new Map();
export async function runtimesResponse(req,env,fetcher=fetch,edgeCache=globalThis.caches?.default){
 const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
 if(req.method!=='GET')return json({error:'Método inválido'},405);
 const values=(new URL(req.url).searchParams.get('ids')||'').split(',');
 if(!values.length||values.length>18||values.some(id=>! /^[1-9]\d{0,9}$/.test(id)))return json({error:'Escolha de 1 a 18 filmes válidos.'},400);
 if(!env.TMDB_API_KEY&&!env.TMDB_TOKEN)return json({error:'Durações indisponíveis neste momento.'},503);
 const ids=[...new Set(values)],runtimes={},failed=[];let cursor=0;
 await Promise.all(Array.from({length:Math.min(6,ids.length)},async()=>{while(cursor<ids.length){const id=ids[cursor++],cacheKey=new URL('/__metadata/movie-runtime/'+id,req.url).href;try{
  const hit=memory.get(id);if(hit&&hit.until>Date.now()){runtimes[id]=hit.runtime;continue}
  let cached;try{cached=await edgeCache?.match(cacheKey)}catch{}
  if(cached){const value=await cached.json();if(Number.isSafeInteger(value.runtime)&&value.runtime>0){runtimes[id]=value.runtime;continue}}
  const url=new URL('https://api.themoviedb.org/3/movie/'+id);if(env.TMDB_API_KEY)url.searchParams.set('api_key',env.TMDB_API_KEY);
  const r=await fetcher(url,{headers:env.TMDB_API_KEY?{}:{Authorization:'Bearer '+env.TMDB_TOKEN},signal:AbortSignal.timeout(5000)});if(!r.ok)throw Error('Metadata unavailable');const movie=await r.json();const runtime=Number.isSafeInteger(movie.runtime)&&movie.runtime>0?movie.runtime:null;
  runtimes[id]=runtime;if(memory.size>=4000)memory.delete(memory.keys().next().value);memory.set(id,{runtime,until:Date.now()+(runtime?30*86400000:3600000)});
  if(runtime)try{await edgeCache?.put(cacheKey,Response.json({runtime},{headers:{'Cache-Control':'public,max-age=2592000'}}))}catch{}
 }catch{failed.push(Number(id))}}}));return json({runtimes,failed});
}
