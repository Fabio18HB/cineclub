import assert from 'node:assert/strict';
import {prepareAppUpdate,waitForWorkerActivation} from '../lib/app-update.js';
class Worker extends EventTarget{state='installing';messages=[];transition(state){this.state=state;this.dispatchEvent(new Event('statechange'))}postMessage(data){this.messages.push(data)}}
const worker=new Worker();let finished=false;
const waiting=waitForWorkerActivation(worker,500).then(()=>finished=true);
worker.transition('installed');await Promise.resolve();assert.equal(finished,false);assert.equal(worker.messages[0].type,'CINECTRA_SKIP_WAITING');worker.transition('activating');await Promise.resolve();assert.equal(finished,false);worker.transition('activated');await waiting;assert.equal(finished,true);
const redundant=new Worker();const fail=waitForWorkerActivation(redundant,500);redundant.transition('redundant');await assert.rejects(fail,/preparar/);
await assert.rejects(waitForWorkerActivation(new Worker(),5),/ainda não terminou/);
const active=new Worker();active.state='activated';let checked=false;
await prepareAppUpdate({getRegistration:async()=>({active,update:async()=>{checked=true}})});assert(checked);
await assert.rejects(prepareAppUpdate({getRegistration:async()=>({update:async()=>{throw Error('Sem rede')}})}),/Sem rede/);
let registered=false;await prepareAppUpdate({getRegistration:async()=>undefined,register:async()=>{registered=true;return {active,update:async()=>{}}}});assert(registered);
await prepareAppUpdate(undefined);
console.log('PASS: waits for activation, requests waiting-worker activation, handles failures/timeouts, checks current workers and first registration.');
