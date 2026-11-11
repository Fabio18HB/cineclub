import {orderedSagaFilms,mergeSagaFilms} from './saga-films.js';
import {fallbackSagas} from './saga-catalog.js';
import {metadataResponse} from './movie-metadata.js';
export const sagaDefinitions=[
 {id:1241,title:'Harry Potter',tag:'Uma carta. Um novo mundo.',accent:'gold'},
 {id:119,title:'O Senhor dos Anéis',tag:'Uma jornada pela Terra-média.',accent:'green'},
 {id:10,title:'Star Wars',tag:'Uma galáxia de histórias.',accent:'blue'},
 {id:295,title:'Piratas do Caribe',tag:'O horizonte é só o começo.',accent:'teal'},
 {id:10194,title:'Toy Story',tag:'Amizades que atravessam gerações.',accent:'blue'},
 {id:263,title:'Batman',tag:'O Cavaleiro das Trevas, em suas diferentes versões.',accent:'slate'},
 {"id": 121938, "title": "O Hobbit", "tag": "De um pequeno lar a uma grande aventura.", "accent": "green"},
 {"id": 328, "title": "Jurassic Park", "tag": "Quando o passado ganha vida.", "accent": "green"},
 {"id": 84, "title": "Indiana Jones", "tag": "Relíquias, mistérios e grandes aventuras.", "accent": "gold"},
 {"id": 264, "title": "De Volta para o Futuro", "tag": "O futuro começa em outra época.", "accent": "blue"},
 {"id": 2344, "title": "Matrix", "tag": "Escolha até onde vai a realidade.", "accent": "green"},
 {"id": 528, "title": "O Exterminador do Futuro", "tag": "O amanhã está em disputa.", "accent": "slate"},
 {"id": 8091, "title": "Alien", "tag": "No espaço, o medo não tem fim.", "accent": "slate"},
 {"id": 404609, "title": "John Wick", "tag": "Um nome. Muitas consequências.", "accent": "blue"},
 {"id": 87359, "title": "Missão: Impossível", "tag": "Cada missão muda as regras.", "accent": "slate"},
 {"id": 9485, "title": "Velozes e Furiosos", "tag": "A estrada também é sobre família.", "accent": "teal"},
 {"id": 2150, "title": "Shrek", "tag": "Era uma vez, de outro jeito.", "accent": "green"},
 {"id": 131635, "title": "Jogos Vorazes", "tag": "Uma faísca pode mudar tudo.", "accent": "gold"},
 {"id": 89137, "title": "Como Treinar o Seu Dragão", "tag": "Uma amizade que aprende a voar.", "accent": "teal"},
 {"id": 8650, "title": "Transformers", "tag": "Muito além do que os olhos podem ver.", "accent": "blue"},
 {"id": 86066, "title": "Meu Malvado Favorito", "tag": "Grandes planos. Pequenos parceiros.", "accent": "gold"},
 {"id": 8354, "title": "A Era do Gelo", "tag": "Uma família fora de sua época.", "accent": "blue"},
 {"id": 313086, "title": "Invocação do Mal", "tag": "Casos que desafiam a explicação.", "accent": "slate"},
 {"id": 435259, "title": "Animais Fantásticos", "tag": "A magia vai além de Hogwarts.", "accent": "gold"},

 {"id": 87096, "title": "Avatar", "tag": "Pandora chama por novas histórias.", "accent": "blue"},
 {"id": 645, "title": "007 — James Bond", "tag": "Missões, segredos e licença para emocionar.", "accent": "gold"},
 {"id": 1575, "title": "Rocky e Creed", "tag": "Do primeiro round ao legado.", "accent": "gold"},
 {"id": 173710, "title": "Planeta dos Macacos", "tag": "As origens e o futuro de um mundo em disputa.", "accent": "green"},
 {"id": 77816, "title": "Kung Fu Panda", "tag": "Uma jornada para encontrar seu próprio caminho.", "accent": "teal"},
 {"id": 14740, "title": "Madagascar", "tag": "Uma turma longe de casa.", "accent": "green"},
 {"id": 33514, "title": "Crepúsculo", "tag": "Um amor entre dois mundos.", "accent": "blue"},
 {"id": 656, "title": "Jogos Mortais", "tag": "Cada escolha tem consequências.", "accent": "slate"},
];
// Editorial selection; order is determined exclusively by the returned IMDb ratings.
export const acclaimedMovieIds=[278,238,155,240,389,424,122,680,550,13,27205,157336];
const cache=new Map(),inFlight=new Map();
export function sortRatedMovies(films){return films.filter(m=>Number.isFinite(Number(m.imdbRating))&&Number(m.imdbRating)>0).sort((a,b)=>Number(b.imdbRating)-Number(a.imdbRating)||(b.imdbVotes||0)-(a.imdbVotes||0))}
export const sagaFilms=orderedSagaFilms;
async function mapLimit(values,fn,limit=4){const result=Array(values.length);let next=0;await Promise.all(Array.from({length:Math.min(limit,values.length)},async()=>{for(;;){const i=next++;if(i>=values.length)return;try{result[i]=await fn(values[i])}catch{result[i]=null}}}));return result.filter(Boolean)}
export async function discoveryResponse(req,env){
 const url=new URL(req.url),kind=url.searchParams.get('kind')||'rated';
 const language=['pt-BR','en-US','es-ES'].includes(url.searchParams.get('lang'))?url.searchParams.get('lang'):'pt-BR';
 const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':status===200?'public, max-age=300':'no-store'}});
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
   },acclaimedMovieIds.length);
   partial=results.length<acclaimedMovieIds.length;
   data={results:sortRatedMovies(results),updatedAt:new Date().toISOString(),partial,source:'IMDb',selection:true};
  }else{
   const results=await mapLimit(sagaDefinitions,async saga=>{
    try{const remote=new URL('https://api.themoviedb.org/3/collection/'+saga.id);remote.searchParams.set('language',language);
    if(env.TMDB_API_KEY)remote.searchParams.set('api_key',env.TMDB_API_KEY);
    const response=await fetch(remote,{headers:env.TMDB_API_KEY?{}:{Authorization:'Bearer '+env.TMDB_TOKEN},signal:AbortSignal.timeout(6000)});
    if(!response.ok)throw Error('Collection unavailable');
    const d=await response.json(),parts=mergeSagaFilms(d.parts||[],fallbackSagas.find(s=>s.id===saga.id)?.parts||[]);if(!parts.length)throw Error('Empty collection');
    return {...saga,overview:saga.id===1241?fallbackSagas.find(s=>s.id===1241).overview:d.overview||'',poster:d.poster_path,backdrop:d.backdrop_path||parts.find(m=>m.backdrop_path)?.backdrop_path,parts};
    }catch{const saved=fallbackSagas.find(s=>s.id===saga.id);return saved?{...saved,stale:true}:null}
   },6);
   partial=results.length<sagaDefinitions.length||results.some(s=>s.stale);data={results,partial,stale:partial};
  }
  if(!data.results.length)throw Error(kind==='rated'?'Não foi possível carregar as notas IMDb.':'Não foi possível carregar as sagas.');
  cache.set(key,{data,until:Date.now()+(partial?60000:21600000)});return data;
 })();inFlight.set(key,task);task.finally(()=>inFlight.delete(key)).catch(()=>{});}
 try{return json(await task)}catch(e){return json({error:e.message||'Seleção temporariamente indisponível.'},502)}
}
