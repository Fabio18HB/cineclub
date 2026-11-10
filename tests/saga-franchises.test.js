import test from 'node:test';
import assert from 'node:assert/strict';
import {fallbackSagas} from '../lib/saga-catalog.js';
import {buildSagaLibrary,sagaStructure} from '../lib/saga-franchises.js';
import {mergeSagaCatalog} from '../lib/saga-films.js';
const library=()=>buildSagaLibrary(fallbackSagas);
const find=id=>library().find(s=>s.id===id);

test('24 source selections consolidate to 22 cards without duplicate franchises or lost eligible films',()=>{
 const roots=library();assert.equal(roots.length,22);
 const excluded=new Set(sagaStructure.flatMap(s=>s.excludedIds||[]).map(String));
 const expected=new Set(fallbackSagas.flatMap(s=>s.parts.map(f=>String(f.id))).filter(id=>!excluded.has(id)));
 const actual=roots.flatMap(s=>s.parts.map(f=>String(f.id)));
 assert.deepEqual(new Set(actual),expected);assert.equal(actual.length,expected.size);
 const franchises=roots.flatMap(s=>s.franchises.map(f=>f.id));assert.equal(new Set(franchises).size,franchises.length);
 for(const root of roots){
  assert.ok(root.kind==='universe'||root.kind==='franchise');
  assert.ok(root.franchises.length>0);if(root.kind==='franchise')assert.equal(root.franchises.length,1,root.title);
  const ids=root.franchises.flatMap(f=>f.collections.flatMap(c=>c.parts.map(p=>String(p.id))));
  assert.deepEqual(ids.sort(),root.parts.map(p=>String(p.id)).sort());
  assert.equal(ids.length,new Set(ids).size,root.title);
 }
});
test('Mundo Bruxo contains exactly the two connected franchises and no duplicate Fantastic Beasts card',()=>{
 const world=find(1241);assert.equal(world.kind,'universe');assert.equal(world.title,'Mundo Bruxo');
 assert.deepEqual(world.franchises.map(f=>[f.title,f.parts.length]),[['Harry Potter',8],['Animais Fantásticos',3]]);
 assert.equal(library().some(s=>s.id===435259),false);
});
test('Star Wars is one franchise with Skywalker trilogies nested inside a single collection',()=>{
 const starWars=find(10);assert.equal(starWars.kind,'franchise');assert.equal(starWars.franchises.length,1);
 const collections=starWars.franchises[0].collections,skywalker=collections.find(c=>c.id==='skywalker');
 assert.equal(skywalker.parts.length,9);assert.deepEqual(skywalker.sections.map(s=>s.parts.length),[3,3,3]);
 assert.deepEqual(new Set(skywalker.sections.flatMap(s=>s.parts.map(f=>f.id))),new Set(skywalker.parts.map(f=>f.id)));
 assert.ok(collections.find(c=>c.id==='spin-offs').parts.some(f=>f.id===330459));
 assert.ok(collections.find(c=>c.id==='spin-offs').parts.some(f=>f.id===348350));
 assert.ok(collections.find(c=>c.id==='animation').parts.some(f=>f.id===12180));
});
test('Hunger Games prequels stay inside the same franchise and all six titles survive',()=>{
 const games=find(131635);assert.equal(games.franchises.length,1);assert.equal(games.parts.length,6);
 assert.deepEqual(games.franchises[0].collections.find(c=>c.id==='prequels').parts.map(f=>f.id),[695721,1300968]);
});
test('only officially connected brands become universes; crossovers and adaptations stay internal',()=>{
 assert.deepEqual(library().filter(s=>s.kind==='universe').map(s=>s.id),[1241,119,2150,86066,313086]);
 assert.equal(find(8091).kind,'franchise');assert.equal(find(8650).kind,'franchise');assert.equal(find(89137).kind,'franchise');
 assert.equal(find(313086).parts.length,9);assert.equal(find(313086).parts.some(f=>f.id===480414),false);
 assert.equal(find(328).parts.length,7);
 const withUnrelated=buildSagaLibrary([...fallbackSagas,{id:999999,title:'Star Trek',parts:[{id:13475,title:'Star Trek'}]}]);
 assert.equal(withUnrelated.find(s=>s.id===10).parts.some(f=>f.id===13475),false);
 assert.equal(withUnrelated.length,22);
});
test('metadata translation, string IDs and incomplete cached responses do not change the hierarchy',()=>{
 const old=[{...fallbackSagas.find(s=>s.id===131635),parts:fallbackSagas.find(s=>s.id===131635).parts.slice(0,4)}];
 const recovered=mergeSagaCatalog(old,fallbackSagas).map(s=>({...s,id:String(s.id),parts:s.parts.map(f=>({...f,id:String(f.id),title:'Translated movie'}))}));
 const rebuilt=buildSagaLibrary(recovered);assert.equal(rebuilt.length,22);
 assert.equal(rebuilt.find(s=>s.id===131635).parts.length,6);
 assert.deepEqual(rebuilt.find(s=>s.id===1241).franchises.map(f=>f.parts.length),[8,3]);
});
test('new upstream titles stay in the source franchise, never become a fabricated franchise',()=>{
 const changed=fallbackSagas.map(s=>s.id===131635?{...s,parts:[...s.parts,{id:99999999,title:'A new Panem film',release_date:'2030-01-01'}]}:s);
 const root=buildSagaLibrary(changed).find(s=>s.id===131635);
 assert.equal(root.franchises.length,1);assert.equal(root.parts.length,7);
 assert.equal(root.franchises[0].collections.at(-1).id,'other');
});
test('Batman has its principal live-action versions and major animated derivatives; Nolan remains one trilogy',()=>{
 const batman=find(263);assert.equal(batman.kind,'franchise');assert.equal(batman.franchises.length,1);
 assert.equal(batman.franchises[0].collections.find(c=>c.id==='nolan').parts.length,3);
 for(const id of [2661,268,364,414,415,272,155,49026,414906,209112,141052,791373,298618,14919,15805,40662,123025,142061,324849])assert.ok(batman.parts.some(f=>f.id===id),String(id));
 assert.equal(batman.parts.length,25);
});
