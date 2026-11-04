'use client';
import {useEffect,useRef,useState} from 'react';
export function createMessageId(source=crypto){if(typeof source.randomUUID==='function')return source.randomUUID();const bytes=source.getRandomValues(new Uint8Array(16));bytes[6]=(bytes[6]&15)|64;bytes[8]=(bytes[8]&63)|128;const hex=[...bytes].map(n=>n.toString(16).padStart(2,'0')).join('');return hex.slice(0,8)+'-'+hex.slice(8,12)+'-'+hex.slice(12,16)+'-'+hex.slice(16,20)+'-'+hex.slice(20)}
const keyOf=(movie,type)=>movie.id+':'+type;
const isMark=(r,key)=>r.kind==='mark'&&keyOf(r.data.movie,r.data.type)===key;
// One independent writer per movie/action. Fast repeated taps update the desired
// state immediately; the writer serializes requests and coalesces intermediate taps.
export function createMarkWriter({getRecords,commit,publish,request,onError,onMutation}){
 const slots=new Map();let stopped=false;
 const emit=()=>{if(!stopped)publish(new Map([...slots].map(([key,s])=>[key,{...s}])))};
 async function drain(key,s){s.running=true;
  try{while(!stopped&&s.wanted!==Boolean(s.saved)){
   const target=s.wanted;onMutation();
   if(target){const response=await request('record',{kind:'mark',data:{movie:s.movie,type:s.type}});s.saved={id:response.id,kind:'mark',owner:s.owner,room:'',data:{movie:s.movie,type:s.type},created:Date.now()};}
   else{await request('remove',{id:s.saved.id});s.saved=null;}
   onMutation();if(stopped)return;commit(key,s.saved);emit();
  }}catch(error){onMutation();if(!stopped){s.wanted=Boolean(s.saved);onError(error.message);}}
  finally{if(!stopped){s.running=false;slots.delete(key);emit();}}
 }
 return {toggle(movie,type,owner){const key=keyOf(movie,type);let slot=slots.get(key);if(!slot){slot={movie,type,owner,saved:getRecords().find(r=>isMark(r,key))||null,wanted:false,running:false};slot.wanted=Boolean(slot.saved);slots.set(key,slot);}slot.wanted=!slot.wanted;onMutation();emit();if(!slot.running)void drain(key,slot);},stop(){stopped=true;slots.clear()}};
}
export function applyMarkOverlay(records,overlay){let result=records;for(const[key,s]of overlay){result=result.filter(r=>!isMark(r,key));if(s.wanted)result.push(s.saved||{id:'pending-'+key,kind:'mark',owner:s.owner,room:'',data:{movie:s.movie,type:s.type},created:Date.now()})}return result;}
export function useInstantActions({records,setRecords,user,api,guard,notify,mutationVersion}){
 const [overlay,setOverlay]=useState(new Map()),[outbox,setOutbox]=useState([]);
 const refs=useRef({});refs.current={records,setRecords,user,api,guard,notify};
 const writer=useRef(null),account=useRef(user?.id),outboxRef=useRef([]),attempts=useRef(new Set());account.current=user?.id;
 useEffect(()=>{setOverlay(new Map());setOutbox([]);outboxRef.current=[];attempts.current=new Set();const owner=user?.id;const w=createMarkWriter({getRecords:()=>refs.current.records,request:(...args)=>refs.current.api(...args),publish:setOverlay,onMutation:()=>mutationVersion.current++,onError:message=>refs.current.notify(message),commit:(key,row)=>{if(account.current!==owner)return;refs.current.setRecords(previous=>{const next=previous.filter(r=>!isMark(r,key));return row?[...next,row]:next})}});writer.current=w;return()=>w.stop()},[user?.id]);
 const updateOutbox=fn=>{const next=fn(outboxRef.current);outboxRef.current=next;setOutbox(next)};
 const submit=async entry=>{const owner=account.current;if(!owner||attempts.current.has(entry.id))return;attempts.current.add(entry.id);updateOutbox(items=>items.map(r=>r.id===entry.id?{...r,_delivery:'sending'}:r));mutationVersion.current++;
  try{const response=await refs.current.api('record',{kind:'message',room:entry.room,data:entry.data,clientId:entry.id});if(owner!==account.current)return;const confirmed=response.record||{...entry,id:response.id,_delivery:undefined};mutationVersion.current++;refs.current.setRecords(previous=>previous.some(r=>r.id===confirmed.id)?previous:[...previous,confirmed]);updateOutbox(items=>items.filter(r=>r.id!==entry.id));}
  catch(error){if(owner===account.current){mutationVersion.current++;updateOutbox(items=>items.map(r=>r.id===entry.id?{...r,_delivery:'failed',_error:error.message}:r));}}
  finally{attempts.current.delete(entry.id)}
 };
 const sendMessage=(text,room,reply)=>{if(!refs.current.guard())return;const entry={id:createMessageId(),kind:'message',owner:account.current,room,data:{text,...(reply?{reply}: {})},created:Date.now(),_delivery:'sending'};updateOutbox(items=>[...items,entry]);void submit(entry)};
 const retryMessage=id=>{const entry=outboxRef.current.find(r=>r.id===id);if(entry)void submit(entry)};
 const effective=applyMarkOverlay(records,overlay);const ids=new Set(effective.map(r=>r.id));
 return {records:[...effective,...outbox.filter(r=>!ids.has(r.id))].sort((a,b)=>a.created-b.created),mark:(movie,type)=>{if(refs.current.guard())writer.current?.toggle(movie,type,account.current)},sendMessage,retryMessage};
}
