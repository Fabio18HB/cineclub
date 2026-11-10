import test from 'node:test';
import assert from 'node:assert/strict';
import {fallbackSagas} from '../lib/saga-catalog.js';
import {sagaFranchises} from '../lib/saga-franchises.js';

test('all 24 collections keep every film exactly once when grouped',()=>{
 for(const saga of fallbackSagas){
  const groups=sagaFranchises(saga),ids=groups.flatMap(g=>g.parts.map(f=>String(f.id)));
  assert.equal(new Set(ids).size,ids.length,saga.title+' has duplicate films');
  assert.deepEqual(ids.sort(),saga.parts.map(f=>String(f.id)).sort(),saga.title+' lost films');
  assert.ok(groups.every(g=>g.parts.length&&g.title&&g.description));
  assert.ok(!groups.some(g=>g.id==='other'),saga.title+' has unclassified known films');
 }
});
test('Potter and Fantastic Beasts remain separate despite interleaved or localized metadata',()=>{
 const saga=fallbackSagas.find(s=>s.id===1241);
 const groups=sagaFranchises({...saga,parts:[...saga.parts].reverse().map(f=>({...f,id:String(f.id),title:'Localized title'}))});
 assert.deepEqual(groups.map(g=>[g.title,g.parts.length]),[['Harry Potter',8],['Animais Fantásticos',3]]);
 assert.ok(groups[1].parts.every(f=>Number(f.release_date.slice(0,4))>=2016));
});
test('fresh upstream films are retained separately, not silently treated as sequels',()=>{
 const saga=fallbackSagas.find(s=>s.id===1241);
 const groups=sagaFranchises({...saga,parts:[...saga.parts,{id:99999999,title:'New adventure',release_date:'2030-01-01'}]});
 assert.equal(groups.at(-1).title,'Outros filmes do universo');
 assert.equal(groups.at(-1).parts[0].id,99999999);
 assert.equal(groups[0].parts.length,8);
});
test('empty editorial groups are omitted without losing the remaining collection',()=>{
 const saga=fallbackSagas.find(s=>s.id===1241);
 const groups=sagaFranchises({...saga,parts:saga.parts.filter(f=>f.id===259316)});
 assert.equal(groups.length,1);
 assert.equal(groups[0].title,'Animais Fantásticos');
});
