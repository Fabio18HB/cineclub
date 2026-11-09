import {fallbackSagas} from './saga-catalog.js';
import {metadataResponse} from './movie-metadata.js';
export const sagaDefinitions=[
 {id:1241,title:'Harry Potter',tag:'Uma carta. Um novo mundo.',accent:'gold'},
 {id:119,title:'O Senhor dos Anéis',tag:'Uma jornada pela Terra-média.',accent:'green'},
 {id:10,title:'Star Wars',tag:'Uma galáxia de histórias.',accent:'blue'},
 {id:295,title:'Piratas do Caribe',tag:'O horizonte é só o começo.',accent:'teal'},
 {id:10194,title:'Toy Story',tag:'Amizades que atravessam gerações.',accent:'blue'},
 {id:263,title:'Batman: O Cavaleiro das Trevas',tag:'A trilogia de Christopher Nolan.',accent:'slate'},
];
// Editorial selection; order is determined exclusively by the returned IMDb ratings.
export const acclaimedMovieIds=[278,238,155,240,389,424,122,680,550,13,27205,157336];
const cache=new Map(),inFlight=new Map();
export function sortRatedMovies(films){return films.filter(m=>Number.isFinite(Number(m.imdbRating))&&Number(m.imdbRating)>0).sort((a,b)=>Number(b.imdbRating)-Number(a.imdbRating)||(b.imdbVotes||0)-(a.imdbVotes||0))}
export function sagaFilms(parts){return [...new Map(parts.filter(m=>m.id&&m.title&&!m.adult).map(m=>[String(m.id),m])).values()].sort((a,b)=>(a.release_date||'9999').localeCompare(b.release_date||'9999')||a.id-b.id)}
async function mapLimit(values,fn,limit=4){const result=Array(values.length);let next=0;await Promise.all(Array.from({length:Math.min(limit,values.length)},async()=>{for(;;){const i=next++;if(i>=values.length)return;try{result[i]=await fn(values[i])}catch{result[i]=null}}}));return result.filter(Boolean)}
export async function discoveryResponse(req,env){
 const url=new URL(req.url),kind=url.searchParams.get('kind')||'rated';
 const language=['pt-BR','en-US','es-ES'].includes(url.searchParams.get('lang'))?url.searchParams.get('lang'):'pt-BR';
 const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'public, max-age=300'}});
 if(!['rated','sagas'].includes(kind))return json({error:'Seleção inválida'},400);
 if(!(env.TMDB_TOKEN||env.TMDB_API_KEY))return kind==='sagas'?json({results:fallbackSagas,stale:true}):json({error:'Não foi possível consultar os filmes agora.'},503);
 if(kind==='rated'&&!env.OMDB_KEY)return json({error:'As notas IMDb não estão disponíveis neste momento.'},503);
 const key=kind+language,hit=cache.get(key);if(hit&&hit.until>Date.now())return json(hit.data);
 let task=inFlight.get(key);
 if(!task){task=(async()=>{
  let data,partial=false;
  if(kind==='rated'){
   const results=await mapLimit(acclaimedMovieIds,async id=>{
    const response=await metadataResponse(new Request('https://cinectra.local/api/movie?id='+id+'&lang='+language),env,'movie');
    if(!response.ok)return null;
    const d=await response.json(),rating=Number(d.rating);
    if(!d.movie||!Number.isFinite(rating)||rating<=0)return null;
    return {...d.movie,imdbRating:rating,imdbVotes:d.ratingVotes||0};
   });
   partial=results.length<acclaimedMovieIds.length;
   data={results:sortRatedMovies(results),updatedAt:new Date().toISOString(),partial,source:'IMDb',selection:true};
  }else{
   const results=await mapLimit(sagaDefinitions,async saga=>{
    try{const remote=new URL('https://api.themoviedb.org/3/collection/'+saga.id);remote.searchParams.set('language',language);
    if(env.TMDB_API_KEY)remote.searchParams.set('api_key',env.TMDB_API_KEY);
    const response=await fetch(remote,{headers:env.TMDB_API_KEY?{}:{Authorization:'Bearer '+env.TMDB_TOKEN},signal:AbortSignal.timeout(6000)});
    if(!response.ok)throw Error('Collection unavailable');
    const d=await response.json(),parts=sagaFilms(d.parts||[]);if(!parts.length)throw Error('Empty collection');
    return {...saga,overview:saga.id===1241?fallbackSagas.find(s=>s.id===1241).overview:d.overview||'',poster:d.poster_path,backdrop:d.backdrop_path||parts.find(m=>m.backdrop_path)?.backdrop_path,parts};
    }catch{return {...fallbackSagas.find(s=>s.id===saga.id),stale:true}}
   },6);
   partial=results.length<sagaDefinitions.length||results.some(s=>s.stale);data={results,partial,stale:partial};
  }
  if(!data.results.length)throw Error(kind==='rated'?'Não foi possível carregar as notas IMDb.':'Não foi possível carregar as sagas.');
  cache.set(key,{data,until:Date.now()+(partial?60000:21600000)});return data;
 })();inFlight.set(key,task);task.finally(()=>inFlight.delete(key)).catch(()=>{});}
 try{return json(await task)}catch(e){return json({error:e.message||'Seleção temporariamente indisponível.'},502)}
}
