'use client';
import {useEffect,useRef,useState} from 'react';
import {movies as seed,fromTMDB} from './movies.js';
import {collectCatalogBatch} from './catalog-batch.js';
export {mergeMovies} from './catalog-batch.js';
export function useCatalog(filters){
 const {enabled=true,...queryFilters}=filters;
 const key=new URLSearchParams({...queryFilters,lang:({pt:'pt-BR',en:'en-US',es:'es-ES'})[filters.language]}).toString();
 const empty={items:[],pending:[],page:0,totalPages:0,totalResults:0};
 const [state,setState]=useState({key:'',...empty,connected:false,loading:true,loadingMore:false,error:''});
 const [refresh,setRefresh]=useState(0);
 const generation=useRef(0),inFlight=useRef(false),cache=useRef(new Map());
 const getPage=async(page,signal)=>{const cached=cache.current.get(key+'&page='+page);if(cached&&Date.now()-cached.at<120000)return cached.data;const r=await fetch('/api/catalog?'+key+'&page='+page,{signal});const d=await r.json();if(!r.ok)throw Error(d.error||'Não foi possível carregar os filmes.');if(cache.current.size>=20)cache.current.delete(cache.current.keys().next().value);cache.current.set(key+'&page='+page,{data:d,at:Date.now()});return d};
 useEffect(()=>{
  if(!enabled)return;
  const version=++generation.current,controller=new AbortController();inFlight.current=false;
  setState(previous=>({key,...empty,connected:previous.connected,loading:true,loadingMore:false,error:''}));
  const timer=setTimeout(async()=>{
   try{
    const batch=await collectCatalogBatch({getPage:p=>getPage(p,controller.signal),mapMovie:fromTMDB});
    if(generation.current===version)setState({key,...batch,items:batch.connected?batch.items:seed,loading:false,loadingMore:false});
   }catch(e){if(e.name!=='AbortError'&&generation.current===version)setState(s=>({...s,loading:false,error:e.message}))}
  },filters.q?300:0);
  return()=>{clearTimeout(timer);controller.abort()};
 },[key,refresh,enabled]);
 const loadMore=async()=>{
  if(state.key===key&&state.error&&state.page===0){setRefresh(n=>n+1);return;}
  if(state.key!==key||state.loading||inFlight.current||!state.connected||(!state.pending.length&&state.page>=state.totalPages))return;
  const version=generation.current;inFlight.current=true;setState(s=>({...s,loadingMore:true,error:''}));
  try{
   const batch=await collectCatalogBatch({...state,getPage:p=>getPage(p),mapMovie:fromTMDB});
   if(version===generation.current)setState(s=>s.key===key?{...s,...batch,loadingMore:false}:s);
  }catch(e){if(version===generation.current)setState(s=>({...s,loadingMore:false,error:e.message}))}
  finally{if(version===generation.current)inFlight.current=false}
 };
 const current=state.key===key?state:{...state,key,...empty,loading:true,loadingMore:false,error:''};
 return {...current,retry:()=>setRefresh(n=>n+1),hasMore:current.connected&&(current.pending.length>0||current.page<current.totalPages),loadMore};
}
