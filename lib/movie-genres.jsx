import {movieGenreNames} from './movies';
export function MovieGenres({movie,onGenre}){const genres=movieGenreNames(movie);return genres.length?<div className="movie-genre-tags" aria-label="Gêneros do filme">{genres.map(name=>onGenre?<button key={name} type="button" onClick={()=>onGenre(name)} aria-label={'Ver filmes de '+name}>{name}</button>:<span key={name}>{name}</span>)}</div>:null}
