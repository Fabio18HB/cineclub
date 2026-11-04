export const movieGenreLabels={28:'Ação',12:'Aventura',16:'Animação',35:'Comédia',80:'Crime',99:'Documentário',18:'Drama',10751:'Família',14:'Fantasia',37:'Faroeste',878:'Ficção científica',10752:'Guerra',36:'História',9648:'Mistério',10402:'Música',10749:'Romance',53:'Suspense',10770:'Cinema TV',27:'Terror'};
export const genreNames=Object.values(movieGenreLabels).sort((a,b)=>a.localeCompare(b,'pt-BR'));
export function genreIdFor(name){return Number(Object.keys(movieGenreLabels).find(id=>movieGenreLabels[id]===name))||null}
export function movieGenreIds(movie){const ids=movie.genreIds||movie.genre_ids||movie.genres?.filter(g=>typeof g==='object').map(g=>g.id)||[];return [...new Set(ids.map(Number).filter(id=>id>0))]}
export function movieGenreNames(movie){
 const ids=movieGenreIds(movie),names=ids.map(id=>movieGenreLabels[id]).filter(Boolean);
 for(const genre of movie.genres||[]){const name=typeof genre==='string'?genre:movieGenreLabels[genre.id]||genre.name;if(name&&!names.includes(name))names.push(name)}
 if(!names.length&&movie.genre&&movie.genre!=='Cinema')names.push(movie.genre);
 return [...new Set(names)];
}
export function matchesGenre(movie,name){return !name||movieGenreIds(movie).includes(genreIdFor(name))||movieGenreNames(movie).includes(name)}
