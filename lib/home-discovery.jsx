'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowUpRight,ChevronLeft,ChevronRight,Clapperboard,Star} from 'lucide-react';
import {fallbackSagas} from './saga-catalog.js';
import {fromTMDB} from './movies.js';
import {FilledMovieGrid} from './filled-movie-grid';
function useDiscovery(kind,language){
 const initial=()=>({loading:kind!=='sagas',results:kind==='sagas'?fallbackSagas:[],error:'',stale:false});
 const [retry,setRetry]=useState(0),[state,setState]=useState(initial);
 useEffect(()=>{
  const controller=new AbortController();let active=true,timedOut=false;
  setState(initial());
  const timer=setTimeout(()=>{timedOut=true;controller.abort()},kind==='sagas'?8000:30000);
  fetch('/api/home-discovery?'+new URLSearchParams({kind,lang:({pt:'pt-BR',en:'en-US',es:'es-ES'})[language]||'pt-BR'}),{signal:controller.signal}).then(async response=>{const d=await response.json();if(!response.ok)throw Error(d.error||'Não foi possível carregar esta seleção.');if(!Array.isArray(d.results)||!d.results.length)throw Error('Esta seleção está temporariamente indisponível.');return d}).then(d=>{if(active)setState({...d,loading:false,error:''})}).catch(e=>{
   if(!active)return;
   if(kind==='sagas')setState({loading:false,results:fallbackSagas,error:'',stale:true});
   else setState({loading:false,results:[],error:timedOut?'A consulta demorou mais que o esperado. Tente novamente.':e.message});
  }).finally(()=>clearTimeout(timer));
  return()=>{active=false;clearTimeout(timer);controller.abort()};
 },[kind,language,retry]);
 return {...state,retry:()=>setRetry(n=>n+1)};
}
function SelectionStatus({state,label}){if(state.loading)return <p className="discovery-status" role="status"><span className="loading-spinner"/>{label}</p>;if(state.error)return <div className="discovery-status" role="alert"><p>{state.error}</p><button className="secondary" onClick={state.retry}>Tentar novamente</button></div>;return null}
export function AcclaimedCarousel({language,movieCard}){
 const state=useDiscovery('rated',language),rail=useRef(null),[edges,setEdges]=useState({start:true,end:false});
 const sync=()=>{const el=rail.current;if(el)setEdges({start:el.scrollLeft<4,end:el.scrollLeft+el.clientWidth>=el.scrollWidth-4})};
 useEffect(()=>{sync();const el=rail.current;if(!el)return;const observer=new ResizeObserver(sync);observer.observe(el);return()=>observer.disconnect()},[state.results]);
 const move=direction=>{const el=rail.current;if(el)el.scrollBy({left:direction*el.clientWidth*.85,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
 return <section className="discovery-section acclaimed-section" aria-labelledby="acclaimed-title"><div className="section-heading"><div><div className="eyebrow">APLAUSOS QUE ATRAVESSAM O TEMPO</div><h2 id="acclaimed-title">Entre os mais bem avaliados</h2><p className="small-note">Uma seleção do Cinéctra, em ordem de nota no IMDb.</p></div><div className="discovery-arrows" aria-label="Navegar pelos filmes"><button className="icon" onClick={()=>move(-1)} disabled={edges.start||state.loading||!state.results.length} aria-label="Filmes bem avaliados anteriores"><ChevronLeft size={21}/></button><button className="icon" onClick={()=>move(1)} disabled={edges.end||state.loading||!state.results.length} aria-label="Próximos filmes bem avaliados"><ChevronRight size={21}/></button></div></div><SelectionStatus state={state} label="Consultando as notas IMDb…"/>{!state.loading&&!state.error&&<><div className="acclaimed-rail" ref={rail} onScroll={sync} tabIndex={0} aria-label="Carrossel de filmes com notas IMDb">{state.results.map((film,i)=><div className="acclaimed-item" key={film.id}>{movieCard(fromTMDB(film),i)}<a className="acclaimed-rating" href={'https://www.imdb.com/title/'+film.imdb_id+'/'} target="_blank" rel="noopener noreferrer" aria-label={'Ver nota de '+film.title+' no IMDb: '+Number(film.imdbRating).toFixed(1)+' de 10'}><span className="imdb-wordmark">IMDb</span><Star size={15} fill="currentColor"/><strong>{Number(film.imdbRating).toFixed(1).replace('.',',')}</strong><span>/10</span><ArrowUpRight size={15}/></a></div>)}</div><p className="discovery-source">Notas IMDb consultadas em {new Date(state.updatedAt).toLocaleDateString('pt-BR')}.{state.partial?' Algumas notas estão temporariamente indisponíveis.':''}</p></>}</section>;
}
export function SagaShelf({language,movieCard,posterSize}){
 const state=useDiscovery('sagas',language),[selected,setSelected]=useState(null),section=useRef(null),heading=useRef(null);
 const saga=state.results.find(s=>s.id===selected);
 const choose=id=>{setSelected(id);requestAnimationFrame(()=>{heading.current?.focus({preventScroll:true});section.current?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})})};
 return <section className="discovery-section saga-section" ref={section} aria-labelledby="saga-title"><div className="section-heading"><div><div className="eyebrow">HISTÓRIAS GRANDES DEMAIS PARA UM FILME</div><h2 id="saga-title" ref={heading} tabIndex={-1}>{saga?saga.title:'Sagas para maratonar'}</h2><p className="small-note">{saga?saga.parts.length+' filmes · em ordem de lançamento':'Escolha um universo e descubra cada capítulo.'}</p></div>{saga?<button className="secondary saga-back" onClick={()=>choose(null)}><ArrowLeft size={17}/>Todas as sagas</button>:<Clapperboard className="saga-heading-icon" size={28}/>}</div><SelectionStatus state={state} label="Preparando as sagas…"/>{state.stale&&<p className="saga-refresh-note">Exibindo as coleções salvas. <button className="text-button" onClick={state.retry}>Atualizar sagas</button></p>}{!state.loading&&!state.error&&(saga?<><div className="saga-detail-banner">{saga.backdrop&&<img src={'https://image.tmdb.org/t/p/w1280'+saga.backdrop} alt=""/>}<div><span className="saga-kicker">A MARATONA COMEÇA AQUI</span><h3>{saga.tag}</h3><p>{saga.overview||'Dos primeiros encontros aos grandes desfechos. Escolha um filme para conhecer a história.'}</p></div></div><FilledMovieGrid maxColumns={4} items={saga.parts.map(fromTMDB)} movieCard={movieCard} posterSize={posterSize}/></>:<div className="saga-shelf">{state.results.map((item,i)=><button className={'saga-card saga-'+item.accent} key={item.id} onClick={()=>choose(item.id)} aria-label={'Ver todos os filmes de '+item.title}>{item.backdrop&&<img className="saga-backdrop" src={'https://image.tmdb.org/t/p/w780'+item.backdrop} loading="lazy" alt=""/>}<span className="saga-shade"/><span className="saga-number">UNIVERSO {String(i+1).padStart(2,'0')}</span><span className="saga-spines" aria-hidden="true">{item.parts.slice(0,3).map(m=><img key={m.id} src={'https://image.tmdb.org/t/p/w185'+m.poster_path} loading="lazy" alt=""/>)}</span><span className="saga-card-copy"><small>{item.parts.length} filmes para descobrir</small><strong>{item.title}</strong><span>{item.tag}</span></span><span className="saga-open"><ArrowUpRight size={21}/></span></button>)}</div>)}</section>;
}
