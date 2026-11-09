import test from 'node:test';
import assert from 'node:assert/strict';
import {collectCatalogBatch,mergeMovies} from '../lib/catalog-batch.js';
const films=(start,n)=>Array.from({length:n},(_,i)=>({id:start+i}));
const response=(results,total_pages=5)=>({connected:true,results,total_pages,total_results:100});
const mapMovie=m=>m;
test('fills overlapping pages with 20 unique new films and retains the surplus',async()=>{
 const calls=[];
 const result=await collectCatalogBatch({items:films(1,20),page:1,totalPages:5,mapMovie,getPage:async p=>{calls.push(p);return response(p===2?films(19,20):films(39,20))}});
 assert.equal(result.items.length,40);assert.equal(result.pending.length,18);assert.deepEqual(calls,[2,3]);
 assert.equal(new Set(result.items.map(m=>m.id)).size,40);assert.equal(result.items.at(-1).id,40);
 const next=await collectCatalogBatch({...result,mapMovie,getPage:async p=>response(films(59,20))});
 assert.equal(next.items.length,60);assert.equal(next.items.at(-1).id,60);assert.equal(next.pending.length,18);
});
test('a short first page is supplemented before display',async()=>{
 const result=await collectCatalogBatch({mapMovie,getPage:async p=>response(p===1?films(1,18):films(19,20))});
 assert.equal(result.items.length,20);assert.equal(result.pending.length,18);
});
test('buffered films remain available even after the final API page',async()=>{
 const result=await collectCatalogBatch({items:films(1,20),pending:films(21,18),page:2,totalPages:2,mapMovie,getPage:()=>{throw Error('must not fetch')}});
 assert.equal(result.items.length,38);assert.equal(result.pending.length,0);
});
test('a failure keeps partial rows buffered and resumes after the last successful page',async()=>{
 const result=await collectCatalogBatch({items:films(1,20),page:1,totalPages:5,mapMovie,getPage:async p=>{if(p===3)throw Error('offline');return response(films(21,18))}});
 assert.equal(result.items.length,36);assert.equal(result.pending.length,2);assert.equal(result.page,2);assert.equal(result.error,'offline');
 const retried=await collectCatalogBatch({...result,mapMovie,getPage:async p=>{assert.equal(p,3);return response(films(39,20))}});
 assert.equal(retried.items.length,56);assert.equal(retried.error,'');assert.equal(retried.pending.length,2);
});
test('duplicate-only pages are bounded and retain cursor progress',async()=>{
 let calls=0;
 const result=await collectCatalogBatch({items:films(1,20),page:1,totalPages:100,mapMovie,getPage:async()=>{calls++;return response(films(1,20),100)}});
 assert.equal(calls,10);assert.equal(result.page,11);assert.equal(result.items.length,20);
});
test('numeric and string IDs are the same movie',()=>assert.equal(mergeMovies([{id:1}],[{id:'1'},{id:2}]).length,2));
test('abort interrupts the entire batch',async()=>{
 await assert.rejects(collectCatalogBatch({mapMovie,getPage:async()=>{throw new DOMException('Aborted','AbortError')}}),{name:'AbortError'});
});
