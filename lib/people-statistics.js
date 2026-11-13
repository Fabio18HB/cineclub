export function personalFilmStats(films,records,owner){
 const ids=new Set(films.map(m=>Number(m.id))),watched=new Set(records.filter(r=>r.owner===owner&&!r.room&&r.kind==='mark'&&r.data.type==='watched'&&ids.has(Number(r.data.movie?.id))).map(r=>Number(r.data.movie.id))),favorites=new Set(records.filter(r=>r.owner===owner&&!r.room&&r.kind==='mark'&&r.data.type==='favorite'&&ids.has(Number(r.data.movie?.id))).map(r=>Number(r.data.movie.id))),ratings=new Map();
 for(const r of records.filter(r=>r.owner===owner&&!r.room&&r.kind==='review').sort((a,b)=>(Number(b.data.updatedAt)||b.created)-(Number(a.data.updatedAt)||a.created))){const id=Number(r.data.movie),rating=Number(r.data.rating);if(watched.has(id)&&rating>=1&&rating<=5&&!ratings.has(id))ratings.set(id,rating)}
 return {watched:watched.size,favorites:favorites.size,rated:ratings.size,average:ratings.size?[...ratings.values()].reduce((s,n)=>s+n,0)/ratings.size:null};
}
export function creditStatistics(movies,credits,records,owner){
 const unique=[...new Map(movies.map(m=>[Number(m.id),m])).values()],directors=new Map(),cast=new Map();
 for(const movie of unique){const info=credits[movie.id];if(!info)continue;for(const [kind,map] of [['directors',directors],['cast',cast]])for(const p of info[kind]||[]){const entry=map.get(p.id)||{person:p,films:new Map()};entry.films.set(Number(movie.id),movie);map.set(p.id,entry)}}
 const rows=map=>[...map.values()].map(r=>({...personalFilmStats([...r.films.values()],records,owner),person:r.person,count:r.films.size}));
 return {directors:rows(directors).sort((a,b)=>b.favorites-a.favorites||b.count-a.count||(b.average||0)-(a.average||0)||a.person.name.localeCompare(b.person.name)),cast:rows(cast).sort((a,b)=>b.count-a.count||b.favorites-a.favorites||a.person.name.localeCompare(b.person.name))};
}
