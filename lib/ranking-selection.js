export function rankingMovie(movie){return {id:Number(movie.id),title:movie.title,original:movie.original||movie.title,poster:movie.poster||'',year:movie.year||0,genre:movie.genre||''}}
export function toggleRankingSelection(movies,movie){
 const id=Number(movie.id);
 if(movies.some(m=>Number(m.id)===id))return {movies:movies.filter(m=>Number(m.id)!==id),error:''};
 if(movies.length>=10)return {movies,error:'Seu top 10 está completo. Remova um filme da seleção para escolher outro.'};
 if(!Number.isSafeInteger(id)||id<=0||!movie.title)return {movies,error:'Este filme não pôde ser selecionado. Tente outro título.'};
 return {movies:[...movies,rankingMovie(movie)],error:''};
}
