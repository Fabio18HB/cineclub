const timeoutMessage='A atualização ainda não terminou. Confira sua conexão e tente novamente.';
function bounded(promise,remaining){
 return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error(timeoutMessage)),remaining());Promise.resolve(promise).then(value=>{clearTimeout(timer);resolve(value)},error=>{clearTimeout(timer);reject(error)})});
}
export function waitForWorkerActivation(worker,timeoutMs=15000){
 return new Promise((resolve,reject)=>{
  let requested=false,timer;
  const finish=error=>{clearTimeout(timer);worker.removeEventListener('statechange',check);error?reject(error):resolve()};
  const check=()=>{if(worker.state==='activated')finish();else if(worker.state==='redundant')finish(Error('Não foi possível preparar a atualização. Tente novamente.'));else if(worker.state==='installed'&&!requested){requested=true;try{worker.postMessage({type:'CINECTRA_SKIP_WAITING'})}catch(error){finish(error)}}};
  timer=setTimeout(()=>finish(Error(timeoutMessage)),timeoutMs);worker.addEventListener('statechange',check);check();
 });
}
// Reload only after any new background worker has finished installing its assets.
// Home-screen icon changes remain under the browser/OS manifest update policy.
export async function prepareAppUpdate(serviceWorker,{timeoutMs=15000,onStage=()=>{}}={}){
 if(!serviceWorker)return;
 const deadline=Date.now()+timeoutMs,remaining=()=>Math.max(1,deadline-Date.now());
 onStage('Buscando a versão mais recente…');
 let registration=await bounded(serviceWorker.getRegistration('/'),remaining);
 if(!registration)registration=await bounded(serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}),remaining);
 await bounded(registration.update(),remaining);
 const worker=registration.installing||registration.waiting||registration.active;
 if(!worker)throw Error('Não foi possível preparar a atualização. Tente novamente.');
 onStage('Preparando os arquivos e as próximas notificações…');
 await waitForWorkerActivation(worker,remaining());
 onStage('Atualização preparada. Reabrindo o aplicativo…');
}
