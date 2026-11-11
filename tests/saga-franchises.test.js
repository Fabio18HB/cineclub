import test from 'node:test';
import assert from 'node:assert/strict';
import {fallbackSagas} from '../lib/saga-catalog.js';
import {buildSagaLibrary,sagaStructure} from '../lib/saga-franchises.js';
import {mergeSagaCatalog} from '../lib/saga-films.js';
const library=()=>buildSagaLibrary(fallbackSagas);
const find=id=>library().find(s=>s.id===id);

test('32 source selections consolidate to 30 cards without duplicate franchises or lost eligible films',()=>{
 const roots=library();assert.equal(roots.length,30);
 const actual=roots.flatMap(s=>s.parts.map(f=>String(f.id)));
 assert.equal(actual.length,new Set(actual).size);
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
 assert.equal(collections.some(c=>c.id==='animation'||c.id==='legends'),false);
});
test('Hunger Games prequels stay inside the same franchise and all six titles survive',()=>{
 const games=find(131635);assert.equal(games.franchises.length,1);assert.equal(games.parts.length,6);
 assert.deepEqual(games.franchises[0].collections.find(c=>c.id==='prequels').parts.map(f=>f.id),[695721,1300968]);
});
test('only officially connected brands become universes; crossovers and adaptations stay internal',()=>{
 assert.deepEqual(library().filter(s=>s.kind==='universe').map(s=>s.id),[1241,119,2150,86066,313086,1575]);
 assert.equal(find(8091).kind,'franchise');assert.equal(find(8650).kind,'franchise');assert.equal(find(89137).kind,'franchise');
 assert.equal(find(313086).parts.length,9);assert.equal(find(313086).parts.some(f=>f.id===480414),false);
 assert.equal(find(328).parts.length,7);
 const withUnrelated=buildSagaLibrary([...fallbackSagas,{id:999999,title:'Star Trek',parts:[{id:13475,title:'Star Trek'}]}]);
 assert.equal(withUnrelated.find(s=>s.id===10).parts.some(f=>f.id===13475),false);
 assert.equal(withUnrelated.length,30);
});
test('metadata translation, string IDs and incomplete cached responses do not change the hierarchy',()=>{
 const old=[{...fallbackSagas.find(s=>s.id===131635),parts:fallbackSagas.find(s=>s.id===131635).parts.slice(0,4)}];
 const recovered=mergeSagaCatalog(old,fallbackSagas).map(s=>({...s,id:String(s.id),parts:s.parts.map(f=>({...f,id:String(f.id),title:'Translated movie'}))}));
 const rebuilt=buildSagaLibrary(recovered);assert.equal(rebuilt.length,30);
 assert.equal(rebuilt.find(s=>s.id===131635).parts.length,6);
 assert.deepEqual(rebuilt.find(s=>s.id===1241).franchises.map(f=>f.parts.length),[8,3]);
});
test('unreviewed upstream extras cannot repopulate the curated selection',()=>{
 const changed=fallbackSagas.map(s=>s.id===131635?{...s,parts:[...s.parts,{id:99999999,title:'A new Panem film',release_date:'2030-01-01'}]}:s);
 const root=buildSagaLibrary(changed).find(s=>s.id===131635);
 assert.equal(root.franchises.length,1);assert.equal(root.parts.length,6);
 assert.equal(root.franchises[0].collections.some(c=>c.id==='other'),false);
});
test('Batman keeps the main cinema continuities without peripheral animations or duplicate cuts',()=>{
 const batman=find(263);assert.equal(batman.kind,'franchise');assert.equal(batman.franchises.length,1);
 assert.equal(batman.franchises[0].collections.find(c=>c.id==='nolan').parts.length,3);
 for(const id of [268,364,414,415,272,155,49026,414906,209112,791373])assert.ok(batman.parts.some(f=>f.id===id),String(id));
 assert.equal(batman.parts.length,10);
});

test('editorial cuts remove peripheral titles while preserving principal stories and meaningful prequels',()=>{
 const omitted={119:[123,1361,1362,839033],10:[1884,10372,12180],10194:[16187,718789],2344:[55931],8091:[395,440],404609:[541671],9485:[384018],8650:[1857,372508,268092],8354:[774825],263:[14919,15805,16234,13851,40662,69735,123025,142061,324849,736073,736074,382322,2661,141052,298618]};
 for(const [rootId,ids] of Object.entries(omitted))for(const id of ids)assert.equal(find(Number(rootId)).parts.some(f=>f.id===id),false,`${rootId}: ${id}`);
 const retained={119:[120,121,122,49051,57158,122917,1090869],10:[330459,348350],131635:[695721,1300968],8091:[70981,126889,945961],8650:[424783,667538,698687],2150:[417859,315162],89137:[10191,82702,166428,1087192,1458319]};
 for(const [rootId,ids] of Object.entries(retained))for(const id of ids)assert.ok(find(Number(rootId)).parts.some(f=>f.id===id),`${rootId}: ${id}`);
});

test('eight new famous franchises complete thirty cards with their principal films',()=>{
 const expected={87096:5,645:25,1575:9,173710:10,77816:4,14740:3,33514:5,656:9};
 assert.equal(library().length,30);
 for(const [id,count]of Object.entries(expected)){const root=find(Number(id));assert.ok(root);assert.equal(root.parts.length,count);assert.ok(root.parts.every(f=>f.title&&f.poster_path))}
 assert.deepEqual(find(1575).franchises.map(f=>[f.title,f.parts.length]),[['Rocky',6],['Creed',3]]);
 assert.equal(find(173710).parts.find(f=>f.id===61791).original_title,'Rise of the Planet of the Apes');
});
