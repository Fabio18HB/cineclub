// A collection can omit prequels or spin-offs stored in a different TMDB collection.
export function orderedSagaFilms(parts){
 return [...new Map(parts.filter(m=>m.id&&m.title&&!m.adult).map(m=>[String(m.id),m])).values()].sort((a,b)=>(a.release_date||'9999').localeCompare(b.release_date||'9999')||Number(a.id)-Number(b.id));
}
export function mergeSagaFilms(upstream,saved){
 const savedById=new Map(saved.map(m=>[String(m.id),m]));
 const live=upstream.map(m=>({...savedById.get(String(m.id)),...m,...(savedById.get(String(m.id))?.sagaRole?{sagaRole:savedById.get(String(m.id)).sagaRole}:{})}));
 const liveIds=new Set(live.map(m=>String(m.id)));
 return orderedSagaFilms([...live,...saved.filter(m=>!liveIds.has(String(m.id)))]);
}
export function sagaReleaseState(film,now=new Date()){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(film.release_date||''))return 'planned';
 return film.release_date>now.toISOString().slice(0,10)?'upcoming':'released';
}
export function sagaFilmSummary(parts,now=new Date()){
 const films=orderedSagaFilms(parts),future=films.filter(m=>sagaReleaseState(m,now)!=='released').length,released=films.length-future;
 return released+(released===1?' filme lançado':' filmes lançados')+(future?' · '+future+' em breve':'');
}
export function mergeSagaCatalog(upstream,saved){
 const catalog=new Map(saved.map(s=>[String(s.id),s]));
 for(const saga of upstream){const known=catalog.get(String(saga.id));catalog.set(String(saga.id),{...known,...saga,parts:mergeSagaFilms(saga.parts||[],known?.parts||[])})}
 return [...catalog.values()];
}
