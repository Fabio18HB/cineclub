'use client';
import {useEffect,useState} from 'react';
import {uniqueWatchedMovies,viewingSummary,validRuntime} from './viewing-progress';
const runtimeCache=new Map();let loaded=false;
function loadCache(){if(loaded)return;loaded=true;try{const stored=JSON.parse(localStorage.getItem('cinectra-movie-durations-v1')||'{}');for(const [id,value] of Object.entries(stored)){if(Number.isSafeInteger(Number(id))&&value?.until>Date.now()&&(value.runtime===null||validRuntime(value.runtime)))runtimeCache.set(Number(id),value)}}catch{}}
function persist(){try{localStorage.setItem('cinectra-movie-durations-v1',JSON.stringify(Object.fromEntries([...runtimeCache.entries()].slice(-4000))))}catch{}}
export function useViewingTime(movies=[]){
 const unique=uniqueWatchedMovies(movies),key=unique.map(m=>m.id+':'+(validRuntime(m.runtime)||0)).sort().join(','),[state,setState]=useState(null),[attempt,setAttempt]=useState(0);
 useEffect(()=>{loadCache();let active=true;const controller=new AbortController(),durations={},pending=[];for(const movie of unique){const cached=runtimeCache.get(movie.id);if(validRuntime(movie.runtime)){durations[movie.id]=movie.runtime;continue}if(cached&&cached.until>Date.now()&&(!attempt||cached.runtime!==null))durations[movie.id]=cached.runtime;else pending.push(movie.id)}
  const publish=(loading,error='')=>{if(active)setState({key,...viewingSummary(unique,durations),loading,error})};publish(pending.length>0);
  (async()=>{let issue='';for(let i=0;i<pending.length&&active;i+=18){try{const response=await fetch('/api/runtimes?ids='+pending.slice(i,i+18).join(','),{signal:controller.signal});if(!response.ok)throw Error('Não foi possível consultar todas as durações.');const data=await response.json();if(!active)return;for(const [id,value] of Object.entries(data.runtimes||{})){const runtime=validRuntime(value);durations[id]=runtime;runtimeCache.set(Number(id),{runtime,until:Date.now()+(runtime?30*86400000:1800000)})}if(data.failed?.length)issue='Algumas durações estão indisponíveis.';publish(i+18<pending.length,issue)}catch(e){if(e.name==='AbortError')return;issue='Algumas durações estão indisponíveis. Tente novamente.';break}}
   if(active){persist();publish(false,issue)}})();return()=>{active=false;controller.abort()};
 },[key,attempt]);
 return {...(state?.key===key?state:{...viewingSummary(unique),loading:unique.some(m=>!validRuntime(m.runtime)),error:''}),retry:()=>setAttempt(n=>n+1)};
}
