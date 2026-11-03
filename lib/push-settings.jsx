'use client';
import {useState,useEffect} from 'react';
function keyBytes(value){return Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))}
export function PushSettings({user,api,notify}){
 const [supported,setSupported]=useState(false),[enabled,setEnabled]=useState(false),[busy,setBusy]=useState(false),[blocked,setBlocked]=useState(false),[ios,setIos]=useState(false),[standalone,setStandalone]=useState(false);
 useEffect(()=>{setSupported('Notification'in window&&'serviceWorker'in navigator&&'PushManager'in window);setBlocked('Notification'in window&&Notification.permission==='denied');setIos(/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1));setStandalone(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true);if('serviceWorker'in navigator)navigator.serviceWorker.getRegistration('/').then(r=>r?.pushManager.getSubscription()).then(s=>setEnabled(Boolean(s))).catch(()=>{})},[user?.id]);
 async function activate(){if(!user){notify('Entre na conta para ativar as notificações.');return;}if(!supported){notify('Este navegador não oferece notificações Web Push. Tente o Chrome ou Edge.');return;}setBusy(true);try{const permission=await Notification.requestPermission();if(permission!=='granted'){setBlocked(permission==='denied');notify('As notificações não foram permitidas. Você pode mudar isso nas configurações do navegador.');return;}const {publicKey}=await api('push-key');const registration=await navigator.serviceWorker.ready;let subscription=await registration.pushManager.getSubscription();if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:keyBytes(publicKey)});await api('push-subscribe',{subscription:subscription.toJSON()});setEnabled(true);notify('Notificações ativadas neste aparelho.');}catch{notify('Não foi possível ativar. Verifique as permissões do navegador e tente novamente.')}finally{setBusy(false)}}
 async function deactivate(){setBusy(true);try{const registration=await navigator.serviceWorker.ready;const subscription=await registration.pushManager.getSubscription();if(subscription){await api('push-unsubscribe',{endpoint:subscription.endpoint});await subscription.unsubscribe()}setEnabled(false);notify('Notificações desativadas neste aparelho.')}catch(e){notify(e.message)}finally{setBusy(false)}}
 return <section className="push-settings"><h3>Notificações neste aparelho</h3><p className="small-note">Receba mensagens, votações, encontros e novidades de filmes mesmo com o Cinéctra fechado.</p>{ios&&!standalone?<p className="notice">No iPhone ou iPad, primeiro instale o Cinéctra na tela inicial pelo Safari e abra pelo ícone. As notificações exigem iOS/iPadOS 16.4 ou posterior.</p>:!supported?<p className="small-note">Use um navegador com suporte a notificações, como Chrome ou Edge.</p>:blocked?<p className="notice">Notificações bloqueadas. Libere a permissão do Cinéctra nas configurações do navegador ou do aparelho.</p>:<button className={enabled?'secondary':'primary'} type="button" disabled={busy||!user} onClick={enabled?deactivate:activate}>{busy?'Aguarde…':enabled?'Desativar neste aparelho':'Ativar notificações'}</button>}{enabled&&user&&<button className="text-button" type="button" disabled={busy} onClick={async()=>{setBusy(true);try{await api('push-test',{});notify('Teste enviado. Verifique as notificações do aparelho.')}catch(e){notify(e.message)}finally{setBusy(false)}}}>Enviar notificação de teste</button>}{!user&&<p className="small-note">Entre na sua conta para ativar.</p>}<p className="small-note">Você escolhe as categorias abaixo. O sistema precisa estar conectado e permitir notificações; modos de foco podem silenciá-las.</p></section>
}
export function PushAccountSync({user,api}){useEffect(()=>{if(!user||!('serviceWorker'in navigator)||!('Notification'in window)||Notification.permission!=='granted')return;let active=true;navigator.serviceWorker.ready.then(r=>r.pushManager.getSubscription()).then(s=>{if(s&&active)return api('push-subscribe',{subscription:s.toJSON()})}).catch(()=>{});return()=>{active=false}},[user?.id]);return null}

export function PushPermissionPrompt({user,api}){
 const [visible,setVisible]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const storageKey=user?'cine-push-prompt:'+user.id:'';
 useEffect(()=>{
  setVisible(false);setError('');if(!user||!('Notification'in window)||!('serviceWorker'in navigator)||!('PushManager'in window)||Notification.permission==='denied')return;
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(ios&&!window.matchMedia('(display-mode: standalone)').matches&&!navigator.standalone)return;
  try{if(localStorage.getItem(storageKey))return}catch{}
  let active=true;navigator.serviceWorker.getRegistration('/').then(r=>r?.pushManager.getSubscription()).then(s=>{if(active&&!s)setVisible(true)}).catch(()=>{if(active)setVisible(true)});
  return()=>{active=false};
 },[user?.id]);
 function dismiss(){try{localStorage.setItem(storageKey,'dismissed')}catch{}setVisible(false)}
 async function activate(){setBusy(true);setError('');try{
  const permission=await Notification.requestPermission();
  if(permission!=='granted'){dismiss();return}
  const {publicKey}=await api('push-key');
  const registration=await navigator.serviceWorker.ready;
  let subscription=await registration.pushManager.getSubscription();
  if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:keyBytes(publicKey)});
  await api('push-subscribe',{subscription:subscription.toJSON()});
  dismiss();
 }catch{setError('Não foi possível ativar. Tente novamente ou acesse Configurações → Notificações neste aparelho.')}finally{setBusy(false)}}
 if(!visible||!user)return null;
 return <aside className="push-permission-prompt" aria-label="Ativar notificações do aparelho"><div><strong>Quer receber mensagens e novidades de filmes?</strong><p>Permita as notificações para acompanhar sua turma mesmo com o Cinéctra fechado.</p></div><div className="push-permission-actions"><button className="primary" onClick={activate} disabled={busy}>{busy?'Ativando…':'Ativar notificações'}</button><button className="secondary" onClick={dismiss} disabled={busy}>Agora não</button></div>{error&&<p className="push-permission-error" role="alert">{error}</p>}</aside>
}
