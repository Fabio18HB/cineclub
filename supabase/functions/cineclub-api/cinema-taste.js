import {movieGenreNames} from './movie-genres.js';
import {socialMovie} from './social-feed.js';
const validId=value=>Number.isSafeInteger(Number(value))&&Number(value)>0?Number(value):null;
const newest=(a,b)=>(Number(b.data.updatedAt)||Number(b.created)||0)-(Number(a.data.updatedAt)||Number(a.created)||0)||String(b.id).localeCompare(String(a.id));
function tastes(records,owner,{activity=true,reviews=true}={}){
 const owned=records.filter(r=>r.owner===owner&&!r.room),movies=new Map(),favorite=new Set(),watched=new Set(),ratings=new Map();
 const remember=m=>{const id=validId(m?.id);if(!id)return;const before=movies.get(id);if(!before||movieGenreNames(m).length>movieGenreNames(before).length)movies.set(id,{...before,...m,id})};
 if(activity)for(const r of owned.filter(r=>r.kind==='mark').sort(newest)){const id=validId(r.data.movie?.id);if(!id||!['favorite','watched'].includes(r.data.type))continue;remember(r.data.movie);(r.data.type==='favorite'?favorite:watched).add(id)}
 if(reviews)for(const r of owned.filter(r=>r.kind==='review').sort(newest)){const id=validId(r.data.movie),rating=Number(r.data.rating);if(!id||ratings.has(id)||!Number.isFinite(rating)||rating<1||rating>5)continue;ratings.set(id,rating);remember(r.data.movieInfo||{id,title:'Filme avaliado'})}
 const genres=new Map();for(const [id,movie] of movies){const names=movieGenreNames(movie);for(const name of names)genres.set(name,(genres.get(name)||0)+(favorite.has(id)?2:1)/Math.max(1,names.length))}
 const sum=[...genres.values()].reduce((s,n)=>s+n,0);return {movies,favorite,watched,ratings,genres:new Map([...genres].map(([g,n])=>[g,n/sum]))};
}
const overlap=(a,b)=>[...a].filter(id=>b.has(id));
const dice=(a,b)=>2*overlap(a,b).length/(a.size+b.size);
export function cinemaCompatibility({mine,peer,owner,friend,visibility={activity:true,reviews:true}}){
 const a=tastes(mine,owner),b=tastes(peer,friend,visibility),sharedFavorites=overlap(a.favorite,b.favorite),sharedWatched=overlap(a.watched,b.watched),sharedRatings=overlap(new Set(a.ratings.keys()),new Set(b.ratings.keys())),genres=[...new Set([...a.genres.keys(),...b.genres.keys()])];
 const components=[{id:'favorites',label:'Favoritos',weight:40,available:visibility.activity&&a.favorite.size>0&&b.favorite.size>0,value:dice(a.favorite,b.favorite),common:sharedFavorites.length},{id:'ratings',label:'Avaliações',weight:30,available:visibility.reviews&&sharedRatings.length>0,value:sharedRatings.length?1-sharedRatings.reduce((sum,id)=>sum+Math.abs(a.ratings.get(id)-b.ratings.get(id))/4,0)/sharedRatings.length:0,common:sharedRatings.length},{id:'genres',label:'Gêneros',weight:20,available:a.genres.size>0&&b.genres.size>0,value:genres.reduce((sum,g)=>sum+Math.min(a.genres.get(g)||0,b.genres.get(g)||0),0)},{id:'watched',label:'Assistidos',weight:10,available:visibility.activity&&a.watched.size>0&&b.watched.size>0,value:dice(a.watched,b.watched),common:sharedWatched.length}];
 const active=components.filter(c=>c.available),weight=active.reduce((s,c)=>s+c.weight,0),enough=a.movies.size>=5&&b.movies.size>=5&&active.length>=2;
 const movie=id=>socialMovie(a.movies.get(id)?.title&&a.movies.get(id).title!=='Filme avaliado'?a.movies.get(id):b.movies.get(id))||socialMovie({id,title:'Filme avaliado'});
 const ratingItems=sharedRatings.map(id=>({movie:movie(id),mine:a.ratings.get(id),theirs:b.ratings.get(id),difference:Math.abs(a.ratings.get(id)-b.ratings.get(id))}));
 const commonGenres=genres.filter(g=>a.genres.has(g)&&b.genres.has(g)).map(name=>({name,mine:Math.round(a.genres.get(name)*100),theirs:Math.round(b.genres.get(name)*100),overlap:Math.min(a.genres.get(name),b.genres.get(name))})).sort((x,y)=>y.overlap-x.overlap||x.name.localeCompare(y.name,'pt-BR')).slice(0,4).map(({overlap,...g})=>g);
 const differentGenres=genres.map(name=>({name,mine:Math.round((a.genres.get(name)||0)*100),theirs:Math.round((b.genres.get(name)||0)*100)})).filter(g=>Math.abs(g.mine-g.theirs)>=10).sort((x,y)=>Math.abs(y.mine-y.theirs)-Math.abs(x.mine-x.theirs)||x.name.localeCompare(y.name,'pt-BR')).slice(0,3);
 return {version:1,percent:enough?Math.round(active.reduce((s,c)=>s+c.value*c.weight,0)/weight*100):null,sample:{mine:a.movies.size,theirs:b.movies.size,sharedWatched:sharedWatched.length,sharedRatings:sharedRatings.length},visibility,components:components.map(({value,...c})=>({...c,score:c.available?Math.round(value*100):null,effectiveWeight:c.available?Math.round(c.weight/weight*100):0})),commonFavorites:sharedFavorites.sort((x,y)=>x-y).slice(0,8).map(movie),agreements:ratingItems.filter(r=>r.difference<=1).sort((x,y)=>x.difference-y.difference||y.mine+y.theirs-x.mine-x.theirs||x.movie.id-y.movie.id).slice(0,4),differences:ratingItems.filter(r=>r.difference>=2).sort((x,y)=>y.difference-x.difference||x.movie.id-y.movie.id).slice(0,4),commonGenres,differentGenres};
}
export function passportStatistics(movies=[],currentYear=new Date().getFullYear()){
 const unique=new Map();for(const movie of movies){const id=validId(movie?.id);if(!id)continue;const old=unique.get(id);if(!old||movieGenreNames(movie).length>movieGenreNames(old).length)unique.set(id,movie)}
 const genres=new Map(),decades=new Map();let knownGenres=0,knownYears=0;
 for(const movie of unique.values()){const names=movieGenreNames(movie);if(names.length)knownGenres++;for(const name of new Set(names))genres.set(name,(genres.get(name)||0)+1);const year=Number(movie.year);if(Number.isInteger(year)&&year>=1870&&year<=currentYear){knownYears++;const decade=Math.floor(year/10)*10;decades.set(decade,(decades.get(decade)||0)+1)}}
 const sorted=map=>[...map].map(([name,count])=>({name:String(name),count})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'pt-BR'));
 return {total:unique.size,knownGenres,knownYears,genres:sorted(genres),decades:sorted(decades)};
}
