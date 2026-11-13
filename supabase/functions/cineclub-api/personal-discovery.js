import {movieGenreNames,genreIdFor} from './movie-genres.js';
export function recommendationProfile(records,owner){
 const rows=records.filter(r=>r.owner===owner&&!r.room),excluded=new Set(),movies=new Map(),favorites=new Set(),ratings=new Map();
 for(const r of rows){if(r.kind==='mark'&&['watched','favorite'].includes(r.data.type)&&Number(r.data.movie?.id)>0){const m=r.data.movie;movies.set(Number(m.id),m);excluded.add(Number(m.id));if(r.data.type==='favorite')favorites.add(Number(m.id))}}
 for(const r of rows.filter(r=>r.kind==='review').sort((a,b)=>(Number(b.data.updatedAt)||b.created)-(Number(a.data.updatedAt)||a.created))){const id=Number(r.data.movie),rating=Number(r.data.rating);if(id>0&&rating>=1&&rating<=5&&!ratings.has(id)){ratings.set(id,rating);if(r.data.movieInfo&&!movies.has(id))movies.set(id,r.data.movieInfo);if(rating<=2)excluded.add(id)}}
 const genres=new Map();for(const [id,m] of movies){const rating=ratings.get(id),weight=rating&&rating<=2?-2:(favorites.has(id)?3:1)+(rating?rating-3:0),names=movieGenreNames(m);for(const g of names)if(genreIdFor(g))genres.set(g,(genres.get(g)||0)+weight/Math.max(1,names.length))}
 const preferred=[...genres].filter(([,score])=>score>0).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'pt-BR'));
 const seeds=[...movies].filter(([id])=>(favorites.has(id)&&(!ratings.has(id)||ratings.get(id)>2))||(ratings.get(id)||0)>=4).sort((a,b)=>(favorites.has(b[0])?1:0)-(favorites.has(a[0])?1:0)||(ratings.get(b[0])||0)-(ratings.get(a[0])||0)||a[0]-b[0]).slice(0,3).map(([id,movie])=>({id,movie,reason:(favorites.has(id)?'Porque você favoritou ':'Porque você avaliou bem ')+String(movie.title||'este filme').slice(0,150)}));
 return {excluded,preferred,seeds,hasHistory:movies.size>0};
}
export function selectRecommendations(candidates,profile,limit=8){
 const unique=new Map();for(const {movie,reason} of candidates){if(!Number.isSafeInteger(movie?.id)||movie.id<=0||movie.adult||profile.excluded.has(movie.id)||!movie.title)continue;const existing=unique.get(movie.id),match=movieGenreNames(movie).filter(g=>profile.preferred.some(([p])=>p===g)),affinity=profile.preferred.reduce((s,[g,w])=>s+(match.includes(g)?w:0),0)/Math.max(1,profile.preferred.reduce((s,[,w])=>s+w,0)),confidence=Math.min(1,(Number(movie.vote_count)||0)/500),quality=Math.max(0,Math.min(10,Number(movie.vote_average)||0))/10,score=affinity*5+(reason?2:0)+quality*confidence;
  const next={movie,reason:reason||(match.length?'Pelo seu interesse em '+match.slice(0,2).join(' e '):profile.hasHistory?'Uma descoberta para ampliar seu repertório':'Uma sugestão para começar seu repertório'),score};if(!existing||score>existing.score)unique.set(movie.id,next)}
 const ranked=[...unique.values()].sort((a,b)=>b.score-a.score||a.movie.id-b.movie.id),result=[],genreCount=new Map();
 while(ranked.length&&result.length<limit){let i=ranked.findIndex(r=>(genreCount.get(movieGenreNames(r.movie)[0])||0)<3);if(i<0)i=0;const [item]=ranked.splice(i,1),g=movieGenreNames(item.movie)[0];genreCount.set(g,(genreCount.get(g)||0)+1);result.push({movie:item.movie,reason:item.reason})}return result;
}
