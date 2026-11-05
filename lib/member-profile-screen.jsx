'use client';
import {useEffect,useRef} from 'react';
import {ArrowLeft} from 'lucide-react';
import {UserProfile} from './user-profile';
export function MemberProfileScreen({person,user,records,api,load,onBack,onChat,onMovie,inert,embedded=false}){
 const back=useRef(null);
 useEffect(()=>{const previous=document.activeElement;back.current?.focus({preventScroll:true});return()=>{requestAnimationFrame(()=>{if(previous?.isConnected&&previous!==document.body)previous.focus({preventScroll:true})})}},[person.id]);
 return <section className={'member-profile-screen'+(embedded?' member-profile-embedded':'')} aria-label={'Perfil de '+person.name} inert={inert?true:undefined}>{!embedded&&<header className="member-profile-screen-header"><div><button ref={back} type="button" className="icon" aria-label="Voltar à tela anterior" onClick={onBack}><ArrowLeft size={22}/></button><span>Perfil</span></div></header>}<main ref={embedded?back:undefined} id="member-profile-content" tabIndex={-1}><UserProfile key={person.id} person={person} user={user} records={records} api={api} load={load} onChat={onChat} onMovie={onMovie}/></main></section>
}
