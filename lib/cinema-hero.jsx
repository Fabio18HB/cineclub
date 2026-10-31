'use client';
import {useState,useEffect,useRef} from 'react';
import {ArrowUpRight,ChevronLeft,ChevronRight,Plus,Check,Pause,Play} from 'lucide-react';
import {RankingBadge} from './ranking-badge';
import {carouselSwipe} from './carousel-gesture';
import {useCatalog} from './use-catalog';
export function CinemaHero({language,openMovie,has,mark}){
 const [paused,setPaused]=useState(false),[visible,setVisible]=useState(true),[touching,setTouching]=useState(false);
 const gesture=useRef(null);
 const cancelGesture=()=>{gesture.current=null;setTouching(false)};
 useEffect(()=>{const sync=()=>setVisible(document.visibilityState==='visible');sync();document.addEventListener('visibilitychange',sync);return()=>document.removeEventListener('visibilitychange',sync)},[]);
 const [slide,setSlide]=useState({index:0,previous:null,direction:'next'});const index=slide.index;const {items,connected,loading,error,retry}=useCatalog({section:'now',language});
 const films=items.filter(m=>m.backdrop||m.poster).slice(0,5),current=films[index%Math.max(1,films.length)];
 useEffect(()=>{if(paused||touching||!visible||loading||error||!connected||films.length<2)return;const timer=setInterval(()=>{if(!gesture.current&&!document.querySelector('.modal-overlay'))setSlide(s=>({index:(s.index+1)%films.length,previous:s.index,direction:'next'}))},5000);return()=>clearInterval(timer)},[paused,touching,visible,loading,error,connected,films.length,index]);
 if(loading)return <section className="hero cinema-hero-placeholder" aria-label="Filmes em cartaz"><div className="hero-copy"><span className="hero-tag">AGORA NOS CINEMAS</span><h2>As histórias que estão nas telonas.</h2><p role="status">Carregando filmes em cartaz…</p></div></section>;
 if(error||!connected||!current)return <section className="hero cinema-hero-placeholder"><div className="hero-copy"><span className="hero-tag">AGORA NOS CINEMAS</span><h2>Encontre sua próxima sessão.</h2><p>{error||'Os filmes em cartaz não estão disponíveis neste momento.'}</p><button className="secondary" onClick={retry}>Tentar novamente</button></div></section>;
 const change=(next,direction)=>{const target=(next+films.length)%films.length;if(target===index)return;setSlide({index:target,previous:index,direction:direction||(target>index?'next':'previous')})};
 const startGesture=e=>{
  if(e.pointerType!=='touch'&&e.pointerType!=='pen')return;
  if(!e.isPrimary){cancelGesture();return;}
  if(films.length<2||e.target.closest('button,a,input,select,textarea'))return;
  gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,index,width:e.currentTarget.clientWidth,vertical:false};
  setTouching(true);e.currentTarget.setPointerCapture(e.pointerId);
 };
 const moveGesture=e=>{const g=gesture.current;if(!g||g.id!==e.pointerId)return;const dx=Math.abs(e.clientX-g.x),dy=Math.abs(e.clientY-g.y);if(dy>12&&dy>dx*1.4)g.vertical=true;};
 const endGesture=e=>{const g=gesture.current;if(!g||g.id!==e.pointerId)return;const step=g.vertical?0:carouselSwipe(g,{x:e.clientX,y:e.clientY},g.width);cancelGesture();if(step)change(g.index+step,step>0?'next':'previous');};
 return <section className={'hero cinema-hero '+(slide.previous!==null?'has-slide-motion':'')} aria-label="Filmes em cartaz no Brasil" data-direction={slide.direction}><div className="cinema-slides" onPointerDown={startGesture} onPointerMove={moveGesture} onPointerUp={endGesture} onPointerCancel={cancelGesture} onLostPointerCapture={cancelGesture}>{films.map((film,i)=>{const active=i===index,leaving=i===slide.previous,title=language==='pt'?film.title:film.original||film.title;return <div key={film.id} className={'cinema-slide '+(active?'is-current':leaving?'is-leaving':'')} aria-hidden={!active} inert={!active?true:undefined}><img className="cinema-hero-image" src={'https://image.tmdb.org/t/p/w1280'+(film.backdrop||film.poster)} alt="" decoding="async"/><div className="cinema-hero-shade" aria-hidden="true"/><div className="hero-copy"><span className="hero-tag"><span/>AGORA NOS CINEMAS</span><div className="cinema-hero-text"><div className="hero-kicker">EM CARTAZ NO BRASIL · TMDB</div><h2>{title}</h2><RankingBadge movieId={film.id} inline/><div className="hero-info"><span>{film.year}</span><span>{film.genre}</span></div><p>{film.overview||'Conheça o filme e descubra sua próxima sessão.'}</p></div><div className="hero-actions"><button className="primary" onClick={()=>openMovie(film)}>Conhecer o filme <ArrowUpRight size={18}/></button><button className={'glass '+(has(film,'watch')?'saved':'')} aria-pressed={has(film,'watch')} onClick={()=>mark(film,'watch')}>{has(film,'watch')?<Check size={18}/>:<Plus size={18}/>}Quero assistir</button></div></div></div>})}</div><div className="hero-footer"><div className="slide-dots">{films.map((m,i)=><button key={m.id} aria-label={'Ver destaque '+m.title} aria-pressed={index%films.length===i} className={index%films.length===i?'selected':''} onClick={()=>change(i)}/>)}</div><span>{String(index%films.length+1).padStart(2,'0')} <span>/ {String(films.length).padStart(2,'0')}</span></span><div className="slide-arrows"><button className="icon" aria-label={paused?'Ativar troca automática':'Pausar troca automática'} aria-pressed={paused} onClick={()=>setPaused(p=>!p)}>{paused?<Play size={17}/>:<Pause size={17}/>}</button><button className="icon" aria-label="Filme em cartaz anterior" onClick={()=>change(index-1,'previous')}><ChevronLeft size={18}/></button><button className="icon" aria-label="Próximo filme em cartaz" onClick={()=>change(index+1,'next')}><ChevronRight size={18}/></button></div></div></section>;
}
