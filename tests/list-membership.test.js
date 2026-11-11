import test from 'node:test';import assert from 'node:assert/strict';
import {listMovieData,listHasMovie} from '../lib/list-membership.js';
import {compareCollectionUpdates,compareCollectionVisits} from '../lib/collection-recency.js';
import {restoreMovieLayerBack,restoreMovieDetails} from '../lib/movie-overlay-navigation.js';
const movie={id:10,title:'Test film'},list={id:'a',created:1,data:{name:'Nerd',public:false,movies:[]}};
test('select, deselect and reselect compare IDs without losing other films or privacy',()=>{
 const selected={...list,data:listMovieData(list,movie,true,100)};assert.equal(listHasMovie(selected,{id:'10'}),true);assert.equal(list.data.movies.length,0);
 const other={id:20,title:'Other'},withOther={...selected,data:{...selected.data,movies:[...selected.data.movies,other]}};
 const removed={...withOther,data:listMovieData(withOther,{id:'10'},false,200)};assert.deepEqual(removed.data.movies,[other]);assert.equal(removed.data.public,false);assert.equal(removed.data.lastAddedAt,100);
 const reselected={...removed,data:listMovieData(removed,movie,true,300)};assert.equal(reselected.data.movies.length,2);assert.equal(reselected.data.lastAddedAt,300);
 assert.equal(listMovieData(reselected,{id:'10'},true,400).movies.length,2);
});
test('the last destination moves first in both pickers and recent collections; removal does not bump it',()=>{
 const b={id:'b',created:200,data:{name:'Other',movies:[],lastAddedAt:500}},a={...list,data:listMovieData(list,movie,true,600)};
 assert.equal([b,a].sort(compareCollectionUpdates)[0].id,'a');assert.equal([b,a].sort((x,y)=>compareCollectionVisits(x,y,{b:550}))[0].id,'a');
 const removed={...a,data:listMovieData(a,movie,false,700)};assert.equal(removed.data.lastAddedAt,600);
 assert.equal([removed,{...b,data:{...b.data,lastAddedAt:650}}].sort(compareCollectionUpdates)[0].id,'b');
});
test('Back from an incomplete picker entry keeps the originating movie and page',()=>{
 const current={account:'qa',page:'catalog',section:'sagas',listTab:'custom',movie,modal:{type:'add-list'}};
 const next={account:'qa',page:'lists',movie:null,modal:null};const restored=restoreMovieLayerBack(current,next);
 assert.equal(restored.page,'catalog');assert.equal(restored.movie,movie);assert.equal(restored.modal,null);
 const normal={...next,page:'catalog',movie};assert.equal(restoreMovieLayerBack(current,normal),normal);
 assert.equal(restoreMovieLayerBack({...current,account:'other'},next),next);
 assert.equal(restoreMovieLayerBack({...current,modal:{type:'auth'}},next),next);
});

test("returning from an actor preserves the same film details without mixing different films",()=>{const loaded={id:10,synopsis:"Story",runtime:142,backdrop:"/back.jpg"},entry={id:10,title:"Movie"};assert.deepEqual(restoreMovieDetails(loaded,entry),{...loaded,...entry});assert.equal(restoreMovieDetails(loaded,null),null);const another={id:20,title:"Other"};assert.equal(restoreMovieDetails(loaded,another),another)});
