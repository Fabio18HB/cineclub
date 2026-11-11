// List membership compares stable IDs and never mutates the received record.
export function listHasMovie(list,movie){return (list.data.movies||[]).some(film=>String(film.id)===String(movie.id))}
export function listMovieData(list,movie,include,now=Date.now()){
 const movies=list.data.movies||[],present=listHasMovie(list,movie);
 if(include)return {...list.data,movies:present?movies:[...movies,movie],...(!present?{lastAddedAt:Math.max(now,Number(list.data.lastAddedAt||0)+1)}:{})};
 return {...list.data,movies:movies.filter(film=>String(film.id)!==String(movie.id))};
}
