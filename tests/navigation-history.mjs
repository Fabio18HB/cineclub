import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
let refs=[],effects=[],cursor=0,effectCursor=0,pending=[],cleanup=[],restored,entries=[{}],position=0,listeners=[];
globalThis.history={get state(){return entries[position]},replaceState(v){entries[position]=v},pushState(v){entries=entries.slice(0,position+1);entries.push(v);position++},back(){if(position){position--;listeners.forEach(fn=>fn({state:entries[position]}))}}};
globalThis.window={addEventListener(_,fn){listeners.push(fn)},removeEventListener(_,fn){listeners=listeners.filter(f=>f!==fn)}};
globalThis.__historyHarness={useRef(value){const i=cursor++;return refs[i]??(refs[i]={current:value})},useEffect(fn,deps){const i=effectCursor++,prev=effects[i];if(!prev||deps.some((d,j)=>d!==prev[j])){effects[i]=deps;pending.push(()=>{cleanup[i]?.();cleanup[i]=fn()})}}};
const source=readFileSync('lib/navigation-history.js','utf8').replace("import {useEffect,useRef} from 'react';","const {useEffect,useRef}=globalThis.__historyHarness;");
const {useNavigationHistory,navigateBack}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
function render(v,normalizer){cursor=0;effectCursor=0;useNavigationHistory(v,s=>restored=s,'app',normalizer);const queue=pending;pending=[];queue.forEach(fn=>fn())}
const home={page:'explore',movie:null,modal:null,query:''};render(home);assert.equal(entries.length,1);
const catalog={...home,page:'catalog'};render(catalog);assert.equal(entries.length,2);render({...catalog,query:'Matrix'});assert.equal(entries.length,2);
const movie={...catalog,query:'Matrix',movie:{id:603,title:'Carregando'}};render(movie);assert.equal(entries.length,3);render({...movie,movie:{id:603,title:'Matrix'}});assert.equal(entries.length,3,'movie metadata must not create phantom Back steps');
history.back();assert.equal(restored.page,'catalog');assert.equal(restored.movie,null);assert.equal(restored.query,'Matrix');render(restored);assert.equal(entries.length,3,'popstate must not push a new entry');navigateBack();assert.equal(restored.page,'explore');render(restored);
let fallback=false;navigateBack(()=>fallback=true);assert.equal(fallback,true);
// Closing the actor must consume its entry, not push another copy of the film.
render(catalog);render(movie);render({...movie,actor:{id:42,name:'Actor'}});
navigateBack();assert.equal(restored.actor,undefined);assert.equal(restored.movie.id,603);render(restored);
navigateBack();assert.equal(restored.movie,null);assert.equal(restored.page,'catalog');render(restored);
// Native Back from the actor follows the identical film -> catalog path.
render(movie);render({...movie,actor:{id:42,name:'Actor'}});
history.back();render(restored);assert.equal(restored.movie.id,603);
history.back();render(restored);assert.equal(restored.movie,null);
// Simulate reloading: React state resets, browser history retains the current tab.
render({...home,page:'directors'});const count=entries.length;
cleanup.forEach(fn=>fn?.());refs=[];effects=[];cleanup=[];pending=[];
render(home);assert.equal(restored.page,'directors');assert.equal(entries.length,count);render(restored);assert.equal(entries.length,count,'restoring a tab must replace the entry, not create a phantom Home');
// Installed app restart with lost history state falls back to tab-scoped storage.
window.sessionStorage={getItem(){return 'settings'},setItem(){}};
cleanup.forEach(fn=>fn?.());refs=[];effects=[];cleanup=[];pending=[];entries=[{}];position=0;
render(home);assert.equal(restored.page,'settings');render(restored);assert.equal(entries.length,1);
// Unavailable storage must never prevent navigation.
Object.defineProperty(window,'sessionStorage',{get(){throw Error('Storage blocked')},configurable:true});
render({...home,page:'catalog'});assert.equal(entries.at(-1).cineclub.app.page,'catalog');
console.log('PASS: previous page, modal/movie return, browser Back, preserved search, no duplicate history on metadata or popstate, root fallback, refresh restoration without extra history, session recovery and unavailable storage.');

const {restoreConversationBack,CONVERSATION_INDEX}=await import('../lib/conversation-navigation.js');
render({...home,page:'club',room:'private',account:'me'},restoreConversationBack);const beforeBack=entries.length;history.back();assert.equal(restored.page,'club');assert.equal(restored.room,CONVERSATION_INDEX);render(restored,restoreConversationBack);assert.equal(entries.length,beforeBack,'normalizing Back replaces its target without adding a new conversation step');assert.equal(history.state.cineclub.app.room,CONVERSATION_INDEX);
