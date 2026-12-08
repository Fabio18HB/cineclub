'use client';
import {Film,Star} from 'lucide-react';

export function RecentReviews({reviews=[],onMovie,title='Últimos filmes avaliados'}){
 const items=[...reviews].filter(r=>r?.movie?.id||r?.data?.movieInfo?.id).sort((a,b)=>(Number(b.updatedAt)||Number(b.created)||Number(b.data?.updatedAt)||0)-(Number(a.updatedAt)||Number(a.created)||Number(a.data?.updatedAt)||0)).slice(0,5).map(r=>({
  id:r.id,
  movie:r.movie||r.data.movieInfo,
  rating:Number(r.rating??r.data?.rating)||0,
  text:String(r.text??r.data?.text??'').trim(),
  created:Number(r.created)||Number(r.data?.updatedAt)||0
 }));
 return <section className="recent-reviews" aria-label={title}><header><div><span className="eyebrow">SEU OLHAR SOBRE O CINEMA</span><h2>{title}</h2><p>As impressões que você deixou nas últimas sessões.</p></div></header>{items.length?<div className="recent-review-list">{items.map(r=><article key={r.id}><button type="button" className="recent-review-poster" onClick={()=>onMovie?.(r.movie)} aria-label={'Abrir '+r.movie.title}>{r.movie.poster?<img src={'https://image.tmdb.org/t/p/w185'+r.movie.poster} alt={'Pôster de '+r.movie.title} loading="lazy"/>:<Film size={24}/>}</button><div className="recent-review-content"><button type="button" className="recent-review-title" onClick={()=>onMovie?.(r.movie)}>{r.movie.title}</button><span className="recent-review-stars" aria-label={r.rating+' de 5 estrelas'}>{[1,2,3,4,5].map(n=><Star key={n} size={14} fill={n<=r.rating?'currentColor':'none'}/>)}</span>{r.text&&<p>{r.text}</p>}{r.created>0&&<time dateTime={new Date(r.created).toISOString()}>{new Date(r.created).toLocaleDateString('pt-BR')}</time>}</div></article>)}</div>:<p className="recent-reviews-empty">Suas avaliações aparecerão aqui depois que você avaliar um filme.</p>}</section>;
}
