import test from 'node:test';
import assert from 'node:assert/strict';
import {discoveryResponse,sortRatedMovies,sagaFilms,acclaimedMovieIds,sagaDefinitions} from '../lib/home-discovery.js';
test('IMDb ratings determine ordering; missing ratings are excluded',()=>{
 assert.deepEqual(sortRatedMovies([{id:1,imdbRating:8,imdbVotes:100,vote_average:10},{id:2,imdbRating:9,imdbVotes:50},{id:3,imdbRating:9,imdbVotes:200},{id:4,imdbRating:'N/A'}]).map(m=>m.id),[3,2,1]);
});
test('saga includes each film once in release order, undated films last',()=>{
 assert.deepEqual(sagaFilms([{id:2,title:'Second',release_date:'2002-01-01'},{id:1,title:'First',release_date:'2001-01-01'},{id:2,title:'Second',release_date:'2002-01-01'},{id:3,title:'Upcoming',release_date:''}]).map(m=>m.id),[1,2,3]);
});
test('missing IMDb integration never falls back to a TMDB score',async()=>{
 const r=await discoveryResponse(new Request('https://test/api/home-discovery?kind=rated'),{TMDB_API_KEY:'test'});
 assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.status,503);assert.match((await r.json()).error,/IMDb/);
});
test('only supported selections can be queried',async()=>assert.equal((await discoveryResponse(new Request('https://test/api/home-discovery?kind=other'),{})).status,400));
test('rating endpoint joins IMDb data to movies, excludes unavailable ratings and caches public data',async()=>{
 const original=globalThis.fetch;let calls=0;
 globalThis.fetch=async input=>{
  calls++;const url=new URL(input);
  if(url.hostname==='api.themoviedb.org'){
   const id=Number(url.pathname.split('/').at(-1));return Response.json({id,title:'Film '+id,imdb_id:'tt'+id,vote_average:1});
  }
  const id=Number(url.searchParams.get('i').slice(2));return Response.json({Response:'True',imdbRating:id===278?'9.3':id===238?'9.2':'N/A',imdbVotes:'1,000'});
 };
 try{
  const req=new Request('https://test/api/home-discovery?kind=rated&lang=en-US');
  const r=await discoveryResponse(req,{TMDB_API_KEY:'test',OMDB_KEY:'private-key'}),d=await r.json();
  assert.equal(r.status,200);assert.equal(d.source,'IMDb');assert.deepEqual(d.results.map(m=>m.id),[278,238]);assert.equal(d.results[0].imdbRating,9.3);assert.equal(d.partial,true);
  assert.equal(JSON.stringify(d).includes('private-key'),false);const before=calls;await discoveryResponse(req,{TMDB_API_KEY:'test',OMDB_KEY:'private-key'});assert.equal(calls,before);assert.equal(calls,acclaimedMovieIds.length*2);
 }finally{globalThis.fetch=original}
});
test('saga endpoint returns every collection film, including more than one page of titles',async()=>{
 const original=globalThis.fetch;globalThis.fetch=async()=>Response.json({parts:Array.from({length:25},(_,i)=>({id:i+1,title:'Film '+i,release_date:'2001-01-01'}))});
 try{const r=await discoveryResponse(new Request('https://test/api/home-discovery?kind=sagas&lang=en-US'),{TMDB_API_KEY:'test'});const d=await r.json();assert.equal(d.results.length,sagaDefinitions.length);assert.ok(d.results[0].parts.length>=25);for(let id=1;id<=25;id++)assert.ok(d.results[0].parts.some(m=>m.id===id))}finally{globalThis.fetch=original}
});
test('saved sagas are immediately available without an upstream connection',async()=>{
 const r=await discoveryResponse(new Request('https://test/api/home-discovery?kind=sagas'),{});const d=await r.json();
 assert.equal(r.status,200);assert.equal(d.stale,true);assert.equal(d.results.length,sagaDefinitions.length);assert.ok(d.results.find(s=>s.id===1241).parts.length>=8);
});
test('collection failures preserve every saved saga and all eight Harry Potter movies',async()=>{
 const original=globalThis.fetch;globalThis.fetch=async()=>{throw Error('offline')};
 try{const r=await discoveryResponse(new Request('https://test/api/home-discovery?kind=sagas&lang=es-ES'),{TMDB_API_KEY:'test'});const d=await r.json();assert.equal(r.status,200);assert.equal(d.stale,true);assert.equal(d.results.length,sagaDefinitions.length);assert.ok(d.results.find(s=>s.id===1241).parts.length>=8)}finally{globalThis.fetch=original}
});
test('all curated sagas have a complete non-empty saved collection and unique identities',async()=>{
 const {fallbackSagas}=await import('../lib/saga-catalog.js');
 assert.equal(fallbackSagas.length,32);
 assert.deepEqual(fallbackSagas.map(s=>s.id),sagaDefinitions.map(s=>s.id));
 assert.equal(new Set(fallbackSagas.map(s=>s.id)).size,32);
 for(const saga of fallbackSagas){assert.ok(saga.parts.length>1,saga.title);assert.equal(new Set(saga.parts.map(m=>m.id)).size,saga.parts.length,saga.title)}
 assert.equal(fallbackSagas.find(s=>s.id===2344).parts.length,5);
});

test('cold IMDb selection starts all movie requests together instead of three serial batches',async()=>{
 const original=globalThis.fetch;let started=0,release;
 const gate=new Promise(resolve=>release=resolve);
 globalThis.fetch=async input=>{const url=new URL(input);if(url.hostname==='api.themoviedb.org'){started++;await gate;const id=Number(url.pathname.split('/').at(-1));return Response.json({id,title:'Film '+id,imdb_id:'tt'+id})}return Response.json({Response:'True',imdbRating:'8.5'})};
 try{const result=discoveryResponse(new Request('https://test/api/home-discovery?kind=rated&lang=es-ES'),{TMDB_API_KEY:'test',OMDB_KEY:'test'});assert.equal(started,acclaimedMovieIds.length,'a cold response must fit within a single metadata request time budget');release();assert.equal((await result).status,200)}finally{release();globalThis.fetch=original}
});
