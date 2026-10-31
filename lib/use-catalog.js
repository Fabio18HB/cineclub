'use client';
import {useEffect,useRef,useState} from 'react';
import {movies as seed,fromTMDB} from './movies.js';
export function mergeMovies(previous,next){const seen=new Set(previous.map(m=>m.id));return [...previous,...next.filter(m=>{if(seen.has(m.id))return false;seen.add(m.id);return true})]}
export function useCatalog(filters){
 const {enabled=true,...queryFilters}=filters;
 const key=new URLSearchParams({...queryFilters,lang:({pt:'pt-BR',en:'en-US',es:'es-ES'})[filters.language]}).toString();
 const [state,setState]=useState({key:'',items:[],page:0,totalPages:0,totalResults:0,connected:false,loading:true,loadingMore:false,error:''});
 const [refresh,setRefresh]=useState(0);
 const generation=useRef(0),inFlight=useRef(false),cache=useRef(new Map());
 const getPage=async(page,signal)=>{const cached=cache.current.get(key+'&page='+page);if(cached&&Date.now()-cached.at<120000)return cached.data;const r=await fetch('/api/catalog?'+key+'&page='+page,{signal});const d=await r.json();if(!r.ok)throw Error(d.error||'Não foi possível carregar os filmes.');if(cache.current.size>=20)cache.current.delete(cache.current.keys().next().value);cache.current.set(key+'&page='+page,{data:d,at:Date.now()});return d};
 const metadata=d=>({connected:!!d.connected,page:d.page||1,totalPages:d.connected?Math.min(Number(d.total_pages)||0,500):1,totalResults:Number(d.total_results)||0});
 useEffect(()=>{
  if(!enabled)return;
  const version=++generation.current,controller=new AbortController();inFlight.current=false;
  setState(previous=>({key,items:[],page:0,totalPages:0,totalResults:0,connected:previous.connected,loading:true,loadingMore:false,error:''}));
  const timer=setTimeout(()=>getPage(1,controller.signal).then(d=>{if(generation.current===version)setState({key,items:d.connected?mergeMovies([], (d.results||[]).map(fromTMDB)):seed,...metadata(d),loading:false,loadingMore:false,error:''})}).catch(e=>{if(e.name!=='AbortError'&&generation.current===version)setState(s=>({...s,loading:false,error:e.message}))}),filters.q?300:0);
  return()=>{clearTimeout(timer);controller.abort()};
 },[key,refresh,enabled]);
 const loadMore=async()=>{
  if(state.key===key&&state.error&&state.page===0){setRefresh(n=>n+1);return;}
  if(state.key!==key||state.loading||inFlight.current||!state.connected||state.page>=state.totalPages)return;
  const version=generation.current;inFlight.current=true;setState(s=>({...s,loadingMore:true,error:''}));
  try{const d=await getPage(state.page+1);if(version===generation.current)setState(s=>s.key===key?{...s,items:mergeMovies(s.items,(d.results||[]).map(fromTMDB)),...metadata(d),loadingMore:false}:s)}
  catch(e){if(version===generation.current)setState(s=>({...s,loadingMore:false,error:e.message}))}
  finally{if(version===generation.current)inFlight.current=false}
 };
 const current=state.key===key?state:{...state,key,items:[],page:0,totalPages:0,totalResults:0,loading:true,loadingMore:false,error:''};
 return {...current,retry:()=>setRefresh(n=>n+1),hasMore:current.connected&&current.page<current.totalPages,loadMore};
}
