'use client';
import {useEffect,useState} from 'react';
const cache=new Map();let loaded=false;
function read(){if(loaded)return;loaded=true;try{for(const [id,value] of Object.entries(JSON.parse(localStorage.getItem('cinectra-film-credits-v1')||'{}')))if(value.until>Date.now()&&Number(value.data?.id)===Number(id))cache.set(Number(id),value)}catch{}}
export function useFilmInsights(movies,enabled=false){
 const ids=[...new Set(movies.map(m=>Number(m.id)).filter(id=>Number.isSafeInteger(id)&&id>0))].sort((a,b)=>a-b),key=ids.join(','),[state,setState]=useState({}),[retry,setRetry]=useState(0);
 useEffect(()=>{if(!enabled)return;read();let active=true;const controller=new AbortController(),data={},pending=[];for(const id of ids){const hit=cache.get(id);if(hit?.until>Date.now())data[id]=hit.data;else pending.push(id)}
 const publish=(loading,error='')=>{if(active)setState({key,data:{...data},loading,error,total:ids.length,known:Object.keys(data).length})};publish(!!pending.length);
 (async()=>{let error='';for(let i=0;i<pending.length&&active;i+=12){try{const r=await fetch('/api/film-insights?ids='+pending.slice(i,i+12).join(','),{signal:controller.signal});if(!r.ok)throw Error('Créditos indisponíveis');const result=await r.json();if(!active)return;for(const [id,m] of Object.entries(result.movies||{})){data[id]=m;cache.set(Number(id),{data:m,until:Date.now()+30*86400000})}if(result.failed?.length)error='Alguns créditos estão indisponíveis. Os resultados abaixo são parciais.';publish(i+12<pending.length,error)}catch(e){if(e.name==='AbortError')return;error='Não foi possível consultar todos os créditos. Seus dados continuam preservados.';break}}if(active){while(cache.size>600)cache.delete(cache.keys().next().value);try{localStorage.setItem('cinectra-film-credits-v1',JSON.stringify(Object.fromEntries(cache)))}catch{}publish(false,error)}})();return()=>{active=false;controller.abort()};
 },[enabled,key,retry]);
 return {...(state.key===key?state:{data:{},loading:enabled,known:0,total:ids.length,error:''}),retry:()=>setRetry(n=>n+1)};
}
