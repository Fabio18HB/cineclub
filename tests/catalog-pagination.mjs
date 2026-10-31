import assert from 'node:assert/strict';
import {createHandler} from '../supabase/functions/cineclub-api/backend.js';
import {mergeMovies} from '../lib/use-catalog.js';
let calls=[];
globalThis.fetch=async(input)=>{const url=new URL(input);calls.push(url);const page=Number(url.searchParams.get('page'));return Response.json({page,total_pages:3,total_results:42,results:[{id:page*10,title:'Página '+page,genre_ids:[18]}]})};
const handler=createHandler({TMDB_TOKEN:'test-token'});
async function call(query){const r=await handler(new Request('https://cine.test/api/catalog?'+query));return {status:r.status,body:await r.json()}}
const first=await call('page=1');const second=await call('page=2');assert.equal(second.body.page,2);assert.equal(calls.at(-1).searchParams.get('page'),'2');assert.notDeepEqual(first.body.results,second.body.results);
await call('page=3&q=Matrix&year=1999&genre=Drama&lang=en-US');const url=calls.at(-1);assert.equal(url.searchParams.get('page'),'3');assert.equal(url.searchParams.get('query'),'Matrix');assert.equal(url.searchParams.get('primary_release_year'),'1999');assert.equal(url.searchParams.get('language'),'en-US');
await call('page=2&genre=Drama&provider=Netflix');assert.equal(calls.at(-1).searchParams.get('with_genres'),'18');assert.equal(calls.at(-1).searchParams.get('with_watch_providers'),'8');assert.equal(calls.at(-1).searchParams.get('watch_region'),'BR');
const before=calls.length;for(const invalid of ['0','501','-1','1.5','abc'])assert.equal((await call('page='+invalid)).status,400);assert.equal(calls.length,before);
assert.deepEqual(mergeMovies([{id:1},{id:2}],[{id:2},{id:3},{id:3},{id:4}]).map(m=>m.id),[1,2,3,4]);
console.log('PASS: separate pages, retained search/year/language/genre/streaming filters, page bounds, duplicate removal.');
