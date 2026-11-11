// Keep a browser subscription bound to the signed-in account, without asking
// for permission outside a deliberate tap or undoing a device opt-out.
const syncing=new Map();
export const pushDisabledKey=id=>'cine-push-disabled:'+id;
export function pushOptedOut(id,storage){try{return storage?.getItem(pushDisabledKey(id))==='1'}catch{return false}}
export function setPushOptOut(id,disabled,storage){try{disabled?storage?.setItem(pushDisabledKey(id),'1'):storage?.removeItem(pushDisabledKey(id))}catch{}}
export function pushKeyBytes(value){return Uint8Array.from(atob(value.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))}
export function subscriptionNeedsRenewal(subscription,key,now=Date.now()){
 if(!subscription)return true;
 if(subscription.expirationTime&&subscription.expirationTime<=now)return true;
 const current=subscription.options?.applicationServerKey;
 return current?Array.from(new Uint8Array(current)).join(',')!==Array.from(pushKeyBytes(key)).join(','):false;
}
export async function connectPushDevice({accountId,api,serviceWorker,storage,permission}){
 if(permission!=='granted')return {state:permission==='denied'?'blocked':'permission'};
 if(pushOptedOut(accountId,storage))return {state:'disabled'};
 if(syncing.has(accountId))return syncing.get(accountId);
 const task=(async()=>{
  const {publicKey}=await api('push-key');
  let timer;const registration=await Promise.race([serviceWorker.ready,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('O aplicativo ainda está preparando as notificações. Tente novamente.')),12000)})]).finally(()=>clearTimeout(timer));
  let subscription=await registration.pushManager.getSubscription();
  if(subscriptionNeedsRenewal(subscription,publicKey)){if(subscription)await subscription.unsubscribe();subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pushKeyBytes(publicKey)})}
  await api('push-subscribe',{subscription:subscription.toJSON()});
  return {state:'ready'};
 })();syncing.set(accountId,task);try{return await task}finally{syncing.delete(accountId)}
}
