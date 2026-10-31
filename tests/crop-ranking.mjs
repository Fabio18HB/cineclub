import assert from 'node:assert/strict';
import {cropRectangle} from '../lib/image-crop.js';
import {personalRanking} from '../lib/personal-ranking.js';
assert.deepEqual(cropRectangle(1000,500,1),{sx:250,sy:0,width:500,height:500,mx:250,my:0});
assert.equal(cropRectangle(1000,500,1,1,-1).sx,0);assert.equal(cropRectangle(1000,500,1,1,1).sx,500);
for(const width of [320,1000,2500])for(const height of [200,1000,3000])for(const ratio of [1,3])for(const zoom of [1,1.4,3])for(const position of [-2,-1,0,1,2]){const r=cropRectangle(width,height,ratio,zoom,position,position);assert(r.sx>=-1e-9&&r.sy>=-1e-9);assert(r.sx+r.width<=width+1e-9&&r.sy+r.height<=height+1e-9);assert(Math.abs(r.width/r.height-ratio)<1e-9)}
const movie=id=>({id,title:'Filme '+id});const legacy=[{id:'old',kind:'monthly-ranking',owner:'a',created:1,data:{movies:[movie(1),movie(2)]}},{id:'latest',kind:'monthly-ranking',owner:'a',created:2,data:{movies:[movie(2),movie(3)]}}];
const imported=personalRanking(legacy,'a');assert.equal(imported.id,undefined);assert.deepEqual(imported.movies.map(m=>m.id),[2,3,1]);
const all=[...legacy,{id:'personal',kind:'my-ranking',owner:'a',data:{movies:[movie(4)]}},{id:'other',kind:'my-ranking',owner:'b',data:{movies:[movie(5)]}}];assert.deepEqual(personalRanking(all,'a'),{id:'personal',movies:[movie(4)]});
assert.equal(personalRanking([{kind:'monthly-ranking',data:{movies:Array.from({length:15},(_,i)=>movie(i))}}]).movies.length,10);
console.log('PASS: crop aspect ratios, pan/zoom bounds, undated ranking, preserved legacy order, duplicates, owner isolation and top 10.');
