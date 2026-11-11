'use client';
import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowUpRight,ChevronLeft,ChevronRight,Clapperboard,Plus,Star} from 'lucide-react';
import {sagaFilmSummary,sagaReleaseState,mergeSagaCatalog} from './saga-films.js';
import {useNavigationHistory} from './navigation-history';
import {buildSagaLibrary} from './saga-franchises.js';
import {fallbackSagas} from './saga-catalog.js';
import {fromTMDB} from './movies.js';
import {FilledMovieGrid} from './filled-movie-grid';
export function useHomeDiscovery(kind,language){
 const initial=()=>({loading:kind!=='sagas',results:kind==='sagas'?fallbackSagas:[],error:'',stale:false});
 const [retry,setRetry]=useState(0),[state,setState]=useState(initial);
 useEffect(()=>{
  const controller=new AbortController();let active=true,timedOut=false;
  setState(initial());
  const timer=setTimeout(()=>{timedOut=true;controller.abort()},kind==='sagas'?8000:30000);
  fetch('/api/home-discovery?'+new URLSearchParams({kind,lang:({pt:'pt-BR',en:'en-US',es:'es-ES'})[language]||'pt-BR'}),{signal:controller.signal,cache:'no-store'}).then(async response=>{const d=await response.json();if(!response.ok)throw Error(d.error||'Não foi possível carregar esta seleção.');if(!Array.isArray(d.results)||!d.results.length)throw Error('Esta seleção está temporariamente indisponível.');if(kind==='sagas')d.results=mergeSagaCatalog(d.results,fallbackSagas);return d}).then(d=>{if(active)setState({...d,loading:false,error:''})}).catch(e=>{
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
 const state=useHomeDiscovery('rated',language),rail=useRef(null),[edges,setEdges]=useState({start:true,end:false});
 const sync=()=>{const el=rail.current;if(el)setEdges({start:el.scrollLeft<4,end:el.scrollLeft+el.clientWidth>=el.scrollWidth-4})};
 useEffect(()=>{sync();const el=rail.current;if(!el)return;const observer=new ResizeObserver(sync);observer.observe(el);return()=>observer.disconnect()},[state.results]);
 const move=direction=>{const el=rail.current;if(el)el.scrollBy({left:direction*el.clientWidth*.85,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
 return <section className="discovery-section acclaimed-section" aria-labelledby="acclaimed-title"><div className="section-heading"><div><div className="eyebrow">APLAUSOS QUE ATRAVESSAM O TEMPO</div><h2 id="acclaimed-title">Entre os mais bem avaliados</h2><p className="small-note">Uma seleção do Cinéctra, em ordem de nota no IMDb.</p></div><div className="discovery-arrows" aria-label="Navegar pelos filmes"><button className="icon" onClick={()=>move(-1)} disabled={edges.start||state.loading||!state.results.length} aria-label="Filmes bem avaliados anteriores"><ChevronLeft size={21}/></button><button className="icon" onClick={()=>move(1)} disabled={edges.end||state.loading||!state.results.length} aria-label="Próximos filmes bem avaliados"><ChevronRight size={21}/></button></div></div><SelectionStatus state={state} label="Consultando as notas IMDb…"/>{!state.loading&&!state.error&&<><div className="acclaimed-rail" ref={rail} onScroll={sync} tabIndex={0} aria-label="Carrossel de filmes com notas IMDb">{state.results.map((film,i)=><div className="acclaimed-item" key={film.id}>{movieCard(fromTMDB(film),i)}<a className="acclaimed-rating" href={'https://www.imdb.com/title/'+film.imdb_id+'/'} target="_blank" rel="noopener noreferrer" aria-label={'Ver nota de '+film.title+' no IMDb: '+Number(film.imdbRating).toFixed(1)+' de 10'}><span className="imdb-wordmark">IMDb</span><Star size={15} fill="currentColor"/><strong>{Number(film.imdbRating).toFixed(1).replace('.',',')}</strong><span>/10</span><ArrowUpRight size={15}/></a></div>)}</div><p className="discovery-source">Notas IMDb consultadas em {new Date(state.updatedAt).toLocaleDateString('pt-BR')}.{state.partial?' Algumas notas estão temporariamente indisponíveis.':''}</p></>}</section>;
}
function SagaMovieGrid({films,movieCard,posterSize}){
 return <FilledMovieGrid maxColumns={4} items={films} movieCard={(film,i)=><div className="saga-film-entry" key={film.id}>
  {movieCard({...fromTMDB(film),year:film.release_date?Number(film.release_date.slice(0,4)):'A anunciar'},i)}
  {(film.sagaRole||sagaReleaseState(film)!=='released')&&<div className="saga-film-labels">
   {film.sagaRole&&<span>{film.sagaRole}</span>}
   {sagaReleaseState(film)!=='released'&&<span className="saga-upcoming">{film.release_date?'Em breve':'Anunciado · sem data'}</span>}
  </div>}
 </div>} posterSize={posterSize}/>;
}
function SagaCollection({collection,prefix,nested,showHeading,movieCard,posterSize}){
 const Heading=nested?'h4':'h3',Subheading=nested?'h5':'h4';
 return <section className="saga-collection" aria-label={collection.title}>
  {showHeading&&<div className="saga-franchise-heading saga-collection-heading"><div><Heading>{collection.title}</Heading><p>{collection.description}</p></div><span className="saga-franchise-count">{sagaFilmSummary(collection.parts)}</span></div>}
  {collection.sections?.length?<div className="saga-subcollections">{collection.sections.map(part=><section key={part.id} aria-labelledby={prefix+'-'+part.id}>
   <div className="saga-subcollection-heading"><Subheading id={prefix+'-'+part.id}>{part.title}</Subheading><p className="small-note">{part.description}</p></div>
   <SagaMovieGrid films={part.parts} movieCard={movieCard} posterSize={posterSize}/>
  </section>)}</div>:<SagaMovieGrid films={collection.parts} movieCard={movieCard} posterSize={posterSize}/>}
 </section>;
}
export function SagaShelf({language,movieCard,posterSize}){
 const state=useHomeDiscovery('sagas',language),[selection,setSelection]=useState({selected:null,returnIndex:null}),[visibleCount,setVisibleCount]=useState(6),section=useRef(null),heading=useRef(null),pendingScroll=useRef(false),sagaCards=useRef(new Map()),lastOpenedSaga=useRef(null);
 const selected=selection.selected,library=buildSagaLibrary(state.results),saga=library.find(s=>String(s.id)===String(selected));
 useNavigationHistory(selection,next=>{
  if(next.selected!==selected)pendingScroll.current=true;
  if(next.selected!=null)lastOpenedSaga.current=next.selected;
  setSelection({selected:next.selected??null,returnIndex:Number.isInteger(next.returnIndex)?next.returnIndex:null});
 },'sagas');
 useEffect(()=>{
  if(!pendingScroll.current)return;
  pendingScroll.current=false;
  const frame=requestAnimationFrame(()=>{const card=selected===null?sagaCards.current.get(String(lastOpenedSaga.current)):null;if(card){card.focus({preventScroll:true});card.scrollIntoView({block:'center',behavior:'instant'});return;}heading.current?.focus({preventScroll:true});section.current?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});
  return()=>cancelAnimationFrame(frame);
 },[selected]);
 const choose=id=>{if(id!=null)lastOpenedSaga.current=id;pendingScroll.current=true;setSelection({selected:id,returnIndex:id===null?null:Number(history.state?.cineclubIndex)||0})};
 const leaveSaga=()=>{
  const current=Number(history.state?.cineclubIndex)||0,target=selection.returnIndex;
  // Return to the shelf entry, including after film modals added nested history steps.
  if(Number.isInteger(target)&&target>=0&&target<current)history.go(target-current);
  else choose(null);
 };
 return <section className="discovery-section saga-section" ref={section} aria-labelledby="saga-title">
  <div className="section-heading"><div><div className="eyebrow">{saga?(saga.kind==='universe'?'UNIVERSO COMPARTILHADO':'FRANQUIA'):'HISTÓRIAS GRANDES DEMAIS PARA UM FILME'}</div>
   <h2 id="saga-title" ref={heading} tabIndex={-1}>{saga?saga.title:'Sagas para maratonar'}</h2>
   <p className="small-note">{saga?sagaFilmSummary(saga.parts)+(saga.kind==='universe'?' · '+saga.franchises.length+' franquias':' · coleções internas'):'Escolha um universo ou uma franquia e descubra cada capítulo.'}</p>
  </div>{saga?<button className="secondary saga-back" onClick={leaveSaga}><ArrowLeft size={17}/>Todas as sagas</button>:<Clapperboard className="saga-heading-icon" size={28}/>}</div>
  <p className="saga-scope-note small-note">Uma seleção das histórias principais e dos derivados mais relevantes. As contagens separam filmes lançados dos que estão em breve.</p>
  <SelectionStatus state={state} label="Preparando as sagas…"/>
  {state.stale&&<p className="saga-refresh-note">Exibindo as coleções salvas. <button className="text-button" onClick={state.retry}>Atualizar sagas</button></p>}
  {!state.loading&&!state.error&&(saga?<>
   <div className="saga-detail-banner">{saga.backdrop&&<img src={'https://image.tmdb.org/t/p/w1280'+saga.backdrop} alt=""/>}<div><span className="saga-kicker">A MARATONA COMEÇA AQUI</span><h3>{saga.tag}</h3><p>{saga.overview||'Da saga principal aos derivados. Explore as coleções desta franquia.'}</p></div></div>
   <div className="saga-franchises">{saga.franchises.map(franchise=><section className="saga-franchise" key={franchise.id} aria-label={franchise.title}>
    {saga.kind==='universe'&&<div className="saga-franchise-heading"><div><h3>{franchise.title}</h3><p>{franchise.description}</p></div><span className="saga-franchise-count">{sagaFilmSummary(franchise.parts)}</span></div>}
    <div className="saga-collections">{franchise.collections.map(collection=><SagaCollection key={collection.id} collection={collection} prefix={'collection-'+saga.id+'-'+franchise.id+'-'+collection.id} nested={saga.kind==='universe'} showHeading={franchise.collections.length>1||!!collection.sections?.length} movieCard={movieCard} posterSize={posterSize}/>)}</div>
   </section>)}</div>
  </>:<>
   <div className="saga-shelf" id="saga-cards">{library.slice(0,visibleCount).map(item=><button className={'saga-card saga-'+item.accent} key={item.id} ref={node=>{if(node)sagaCards.current.set(String(item.id),node);else sagaCards.current.delete(String(item.id))}} onClick={()=>choose(item.id)} aria-label={'Ver todos os filmes de '+item.title}>
    {item.backdrop&&<img className="saga-backdrop" src={'https://image.tmdb.org/t/p/w780'+item.backdrop} loading="lazy" alt=""/>}<span className="saga-shade"/>
    <span className="saga-spines" aria-hidden="true">{item.parts.slice(0,3).map(m=><img key={m.id} src={'https://image.tmdb.org/t/p/w185'+m.poster_path} loading="lazy" alt=""/>)}</span>
    <span className="saga-card-copy"><small>{item.kind==='universe'?'Universo':'Franquia'} · {sagaFilmSummary(item.parts)}</small><strong>{item.title}</strong><span>{item.tag}</span></span>
   </button>)}</div>
   <div className="saga-pagination"><p className="small-note" aria-live="polite">{Math.min(visibleCount,library.length)} de {library.length} seleções</p>{visibleCount<library.length&&<button className="primary" aria-controls="saga-cards" onClick={()=>setVisibleCount(n=>n+6)}><Plus size={18}/>Ver mais sagas</button>}</div>
  </>)}
 </section>;
}
