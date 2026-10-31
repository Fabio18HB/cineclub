import assert from 'node:assert/strict';
import {directorsResponse,featuredDirectors} from '../lib/directors.js';
let calls=[];
globalThis.fetch=async input=>{const u=new URL(input);calls.push(u);assert.equal(u.searchParams.get('api_key'),'test');if(u.pathname.includes('search/person'))return Response.json({results:[{id:1,name:'Diretor',known_for_department:'Directing'},{id:2,name:'Ator',known_for_department:'Acting'}]});return Response.json({id:1,name:'Diretor',biography:u.searchParams.get('language')==='en-US'?'English biography':'',movie_credits:{crew:[{id:4,job:'Director',release_date:'2020-01-01'},{id:4,job:'Director',release_date:'2020-01-01'},{id:5,job:'Producer'},{id:6,job:'Director',release_date:'2024-01-01'}]}})};
const request=q=>new Request('https://cine.test/api/directors?'+q),env={TMDB_API_KEY:'test'};
const search=await (await directorsResponse(request('q=Diretor'),env)).json();assert.equal(search.results.length,1);
const d=await (await directorsResponse(request('id=1'),env)).json();assert.equal(d.person.biography,'English biography');assert.equal(d.person.biography_language,'en');assert.deepEqual(d.results.map(m=>m.id),[6,4]);assert.equal(d.person.movie_credits,undefined);assert(!JSON.stringify(d).includes('test'));
const before=calls.length;await directorsResponse(request('id=1'),env);assert.equal(calls.length,before);assert.equal((await directorsResponse(request('id=invalid'),env)).status,400);
for(const page of ['0','-1','1.5','501','oops'])assert.equal((await directorsResponse(request('page='+page),env)).status,400);
assert.equal(featuredDirectors.length,48);assert.equal(new Set(featuredDirectors).size,48);
globalThis.fetch=async input=>{const u=new URL(input),query=u.searchParams.get('query');calls.push(u);if(query==='Multi')return Response.json({total_pages:3,results:Number(u.searchParams.get('page'))===2?[]:[{id:42,name:'Diretor',known_for_department:'Directing'}]});return Response.json({results:[{id:featuredDirectors.indexOf(query)+100,name:query,known_for_department:query==='Greta Gerwig'?'Acting':'Directing'}]})};
let all=[];for(let page=1;page<=6;page++){const d=await (await directorsResponse(request('page='+page),env)).json();assert.equal(d.page,page);assert.equal(d.results.length,8);assert.equal(d.hasMore,page<6);all.push(...d.results)}
assert.equal(new Set(all.map(p=>p.id)).size,48);assert(all.some(p=>p.name==='Greta Gerwig'),'curated directors can have a different primary TMDB department');
const searched=await (await directorsResponse(request('q=Multi&page=2'),env)).json();assert.equal(searched.page,2);assert.equal(searched.hasMore,true);assert.equal(searched.results.length,0,'an empty filtered page can still have more pages');
assert(calls.some(u=>u.searchParams.get('query')==='Multi'&&u.searchParams.get('page')==='2'));
globalThis.fetch=async()=>{throw Error('Sem conexão')};assert.equal((await directorsResponse(request('id=99'),env)).status,502);
assert.equal((await (await directorsResponse(request('id=1'),{})).json()).connected,false);
console.log('PASS: directors only, biography fallback, ordered and deduplicated filmography, bounded ID, cache, 48 curated names, distinct pages, search pagination, page bounds and network errors.');
