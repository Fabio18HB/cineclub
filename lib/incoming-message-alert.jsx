'use client';
import {useEffect,useRef,useState} from 'react';
import {MessageCircle,X,ArrowUpRight} from 'lucide-react';
import {createIncomingActivityTracker,activityNotice} from './incoming-activity';
export function IncomingMessageAlert({user,ready,records,people,enabled,activeRoom,onOpen}){
 const tracker=useRef(null),[notice,setNotice]=useState(null);
 if(!tracker.current)tracker.current=createIncomingActivityTracker();
 useEffect(()=>setNotice(null),[user?.id]);
 useEffect(()=>{
  const messages=tracker.current({accountId:user?.id||null,ready,records,enabled,activeRoom,visible:document.visibilityState==='visible'});
  if(messages.length)setNotice(activityNotice(messages.at(-1),records,people));
 },[user?.id,ready,records,people,enabled,activeRoom]);
 useEffect(()=>{if(notice&&String(activeRoom)===String(notice.room))setNotice(null)},[activeRoom,notice?.room]);
 useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(null),8000);return()=>clearTimeout(timer)},[notice?.id]);
 if(!notice||!user||!enabled)return null;
 return <aside className="incoming-message-alert" role="status" aria-live="polite" aria-atomic="true" aria-label="Nova mensagem recebida">
  <button type="button" className="incoming-message-open" onClick={()=>{setNotice(null);onOpen(notice.room)}} aria-label={'Abrir conversa: '+notice.title}>
   <span className="incoming-message-icon" aria-hidden="true"><MessageCircle size={24}/></span><span className="incoming-message-copy"><small>{notice.club?'NOVIDADE NO CLUBE':notice.kind==='poll'?'NOVA ENQUETE':notice.kind==='event'?'NOVO ENCONTRO':'NOVA MENSAGEM'}</small><strong>{notice.title}</strong><span>{notice.text}</span></span><ArrowUpRight size={17}/>
  </button><button type="button" className="icon incoming-message-dismiss" aria-label="Fechar aviso de mensagem" onClick={()=>setNotice(null)}><X size={18}/></button>
 </aside>;
}
