export function profileFilmActivity(records,owner,filter='recent'){
 const films=new Map();
 for(const r of records){if(r.owner!==owner)continue;const watched=r.kind==='mark'&&r.data.type==='watched',review=r.kind==='review';if(!watched&&!review)continue;const movie=watched?r.data.movie:r.data.movieInfo,id=String(watched?movie?.id:r.data.movie);if(!id||id==='undefined')continue;const entry=films.get(id)||{id,movie:null,watchedAt:0,reviewedAt:0};if(movie?.id)entry.movie={...entry.movie,...movie};if(watched)entry.watchedAt=Math.max(entry.watchedAt,Number(r.created)||0);else entry.reviewedAt=Math.max(entry.reviewedAt,Number(r.data.updatedAt)||Number(r.created)||0);films.set(id,entry)}
 return [...films.values()].filter(e=>e.movie&&(filter==='watched'?e.watchedAt>0:filter==='reviewed'?e.reviewedAt>0:true)).map(e=>({...e,at:filter==='watched'?e.watchedAt:filter==='reviewed'?e.reviewedAt:Math.max(e.watchedAt,e.reviewedAt)})).sort((a,b)=>b.at-a.at||a.id.localeCompare(b.id));
}
