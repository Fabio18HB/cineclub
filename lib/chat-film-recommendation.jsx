'use client';
import {Send,ArrowUpRight,Film,Quote} from 'lucide-react';
import {recommendationNote} from './chat-recommendation';

export function ChatFilmRecommendation({data,onMovie}){
 const movie=data.movie,note=recommendationNote(data);
 return <div className="chat-recommendation"><button type="button" className="chat-recommendation-film" aria-label={'Abrir filme recomendado: '+movie.title} onClick={()=>onMovie?.(movie)}><span className="chat-recommendation-poster">{movie.poster?<img src={'https://image.tmdb.org/t/p/w185'+movie.poster} alt={'Capa de '+movie.title} loading="lazy"/>:<Film size={28}/>}</span><span className="chat-recommendation-copy"><span className="chat-recommendation-kicker"><Send size={12}/>VALE O SEU PLAY</span><strong>{movie.title}</strong>{(movie.year||movie.genre)&&<small>{[movie.year,movie.genre].filter(Boolean).join(' · ')}</small>}<span className="chat-recommendation-open">Conhecer o filme<ArrowUpRight size={16}/></span></span></button>{note&&<div className="chat-recommendation-note"><Quote size={15} aria-hidden="true"/><p>{note}</p></div>}</div>;
}
