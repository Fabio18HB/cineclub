import assert from 'node:assert/strict';
import {createMarkWriter,applyMarkOverlay,createMessageId} from '../lib/instant-actions.js';
assert.match(createMessageId({getRandomValues:bytes=>{bytes.fill(3);return bytes}}),/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
let records=[],overlay=new Map(),calls=[],resolve,error,version=0;
const movie={id:1,title:'Filme'};
const writer=createMarkWriter({getRecords:()=>records,publish:v=>overlay=v,onMutation:()=>version++,onError:e=>error=e,commit:(key,row)=>{records=records.filter(r=>r.data.movie.id+':'+r.data.type!==key);if(row)records.push(row)},request:(path,data)=>{calls.push({path,data});return new Promise(r=>resolve=r)}});
writer.toggle(movie,'favorite','u');assert.equal(applyMarkOverlay(records,overlay).length,1,'first tap must render before the network responds');
writer.toggle(movie,'watched','u');assert.equal(calls.length,2,'independent buttons must not wait for one another');assert.equal(applyMarkOverlay(records,overlay).length,2);
// A separate writer exercises rapid taps with one delayed request.
let actual=[],pending=new Map(),requests=[],complete;
const w=createMarkWriter({getRecords:()=>actual,publish:p=>pending=p,onMutation:()=>{},onError:e=>error=e,commit:(_,row)=>actual=row?[row]:[],request:(path,data)=>{requests.push({path,data});return new Promise(r=>complete=r)}});
w.toggle(movie,'favorite','u');w.toggle(movie,'favorite','u');assert.equal(applyMarkOverlay(actual,pending).length,0,'second tap immediately removes the visual mark');assert.equal(requests.length,1);complete({id:'saved'});await new Promise(r=>setImmediate(r));assert.equal(requests[1].path,'remove');complete({ok:true});await new Promise(r=>setImmediate(r));assert.equal(actual.length,0);assert.equal(pending.size,0);
w.toggle(movie,'watch','u');w.toggle(movie,'watch','u');w.toggle(movie,'watch','u');assert.equal(applyMarkOverlay(actual,pending).length,1);const before=requests.length;complete({id:'watch'});await new Promise(r=>setImmediate(r));assert.equal(requests.length,before,'intermediate taps coalesce');assert.equal(actual.length,1);
const bad=createMarkWriter({getRecords:()=>[],publish:p=>pending=p,onMutation:()=>{},commit:()=>{},onError:e=>error=e,request:async()=>{throw Error('Sem conexão')}});bad.toggle(movie,'favorite','u');assert.equal(applyMarkOverlay([],pending).length,1);await new Promise(r=>setImmediate(r));assert.equal(pending.size,0);assert.equal(error,'Sem conexão');bad.stop();w.stop();writer.stop();
console.log('PASS: immediate taps, independent buttons, rapid toggle ordering, coalescing and rollback on failure.');
