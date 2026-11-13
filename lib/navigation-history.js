'use client';
import {useEffect,useRef} from 'react';
const tabs=new Set(['explore','catalog','lists','club','friends','directors','profile','settings']);
function rememberedTab(){try{return window.sessionStorage?.getItem('cineclub-current-tab')}catch{return null}}
function rememberTab(page){if(tabs.has(page))try{window.sessionStorage?.setItem('cineclub-current-tab',page)}catch{}}
// Each surface owns a small part of the same browser history entry.
export function navigateBack(fallback){if((history.state?.cineclubIndex||0)>0)history.back();else fallback?.()}
export function useNavigationHistory(value,restore,scope='app',normalizeBack){
 const latest=useRef(restore);latest.current=restore;const current=useRef(value),normalizer=useRef(normalizeBack);current.current=value;normalizer.current=normalizeBack;
 const encoded=JSON.stringify(value);
 const identity=v=>JSON.stringify(scope==='app'?{...v,account:undefined,query:undefined,movie:v.movie?.id??null,modal:v.modal?.type??null}:v);
 const signature=identity(value),last=useRef(signature),ready=useRef(false),restoring=useRef(null);
 useEffect(()=>{
  const initial=JSON.parse(encoded);
  // Restore only the tab: account forms, conversations and drafts remain protected.
  const savedPage=scope==='app'?(tabs.has(history.state?.cineclub?.app?.page)?history.state.cineclub.app.page:rememberedTab()):null;
  if(tabs.has(savedPage)&&savedPage!==initial.page){const next={...initial,page:savedPage};restoring.current=identity(next);last.current=restoring.current;latest.current(next)}
  else history.replaceState({...history.state,cineclub:{...history.state?.cineclub,[scope]:initial}},'');
  ready.current=true;
  const pop=e=>{const target=e.state?.cineclub?.[scope]??initial;const next=normalizer.current?normalizer.current(current.current,target):target;if(next!==target)history.replaceState({...history.state,cineclub:{...history.state?.cineclub,[scope]:next}},'');last.current=identity(next);latest.current(next)};
  window.addEventListener('popstate',pop);
  return()=>{ready.current=false;window.removeEventListener('popstate',pop)};
 },[]);
 useEffect(()=>{if(!ready.current)return;if(restoring.current){if(restoring.current!==signature)return;restoring.current=null}if(scope==='app')rememberTab(value.page);if(last.current===signature){history.replaceState({...history.state,cineclub:{...history.state?.cineclub,[scope]:JSON.parse(encoded)}},'');return;}last.current=signature;history.pushState({...history.state,cineclubIndex:(history.state?.cineclubIndex||0)+1,cineclub:{...history.state?.cineclub,[scope]:JSON.parse(encoded)}},'')},[encoded]);
}
