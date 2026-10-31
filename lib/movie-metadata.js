// Public movie metadata only. Never cache accounts, sessions or personal rankings here.
const cache=new Map();
export function oscarSummary(value){
 const text=typeof value==='string'?value.trim():'';
 if(!text||text==='N/A')return null;
 const wins=text.match(/\bWon\s+(\d+)\s+Oscars?\b/i);
 const nominations=text.match(/\bNominated for\s+(\d+)\s+Oscars?\b/i);
 if(!wins&&!nominations)return null;
 return {wins:wins?Number(wins[1]):null,nominations:nominations?Number(nominations[1]):null};
}
export async function metadataResponse(req,env,kind){
 const url=new URL(req.url),id=url.searchParams.get('id');
 const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
 if(!/^[1-9]\d{0,9}$/.test(id||''))return json({error:kind==='person'?'Pessoa inválida':'Filme inválido'},400);
 if(!(env.TMDB_TOKEN||env.TMDB_API_KEY))return json({connected:false},503);
 const language=['pt-BR','en-US','es-ES'].includes(url.searchParams.get('lang'))?url.searchParams.get('lang'):'pt-BR';
 const key=JSON.stringify([kind,id,language,Boolean(env.OMDB_KEY)]),hit=cache.get(key);
 if(hit&&hit.until>Date.now())return json(hit.data);
 const get=async path=>{const remote=new URL('https://api.themoviedb.org/3/'+path);if(!remote.searchParams.has('language'))remote.searchParams.set('language',language);if(env.TMDB_API_KEY)remote.searchParams.set('api_key',env.TMDB_API_KEY);const r=await fetch(remote,{headers:env.TMDB_API_KEY?{}:{Authorization:'Bearer '+env.TMDB_TOKEN},signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('Consulta indisponível');return r.json()};
 try{
  let data,partial=false;
  if(kind==='person'){
   let person=await get('person/'+id+'?append_to_response=movie_credits');
   if(person.adult)return json({error:'Perfil indisponível'},404);
   person.biography_language=language.split('-')[0];
   if(!person.biography&&language!=='en-US'){try{const english=await get('person/'+id+'?language=en-US');person.biography=english.biography;person.biography_language='en'}catch{partial=true}}
   const results=[...new Map((person.movie_credits?.cast||[]).filter(m=>Number.isSafeInteger(m.id)&&m.id>0&&m.title&&!m.adult).map(m=>[m.id,m])).values()].sort((a,b)=>(b.popularity||0)-(a.popularity||0));
   data={connected:true,person:{id:person.id,name:person.name,profile_path:person.profile_path,biography:person.biography||'',biography_language:person.biography_language,birthday:person.birthday,place_of_birth:person.place_of_birth},results};
  }else{
   const movie=await get('movie/'+id+'?append_to_response=credits,watch/providers,external_ids,alternative_titles');
   let rating=null,ratingVotes=null,awards=null,awardsStatus='unavailable';
   if(env.OMDB_KEY&&/^tt\d+$/.test(movie.imdb_id||'')){
    try{const r=await fetch('https://www.omdbapi.com/?'+new URLSearchParams({apikey:env.OMDB_KEY,i:movie.imdb_id}),{signal:AbortSignal.timeout(6000)});if(!r.ok)throw Error('OMDb unavailable');const d=await r.json();if(d.Response==='True'){rating=d.imdbRating;const votes=Number(String(d.imdbVotes||'').replaceAll(',',''));ratingVotes=Number.isSafeInteger(votes)&&votes>0?votes:null;awards=typeof d.Awards==='string'&&d.Awards!=='N/A'?d.Awards:null;awardsStatus=awards?'available':'unavailable'}else partial=true}catch{partial=true}
   }
   data={connected:true,movie,rating,ratingVotes,awards,awardsStatus,oscars:oscarSummary(awards)};
  }
  if(cache.size>=100)cache.delete(cache.keys().next().value);cache.set(key,{data,until:Date.now()+(partial?60000:3600000)});
  return json(data);
 }catch{return json({error:kind==='person'?'Não foi possível carregar a pessoa. Tente novamente.':'Não foi possível carregar o filme. Tente novamente.'},502)}
}
