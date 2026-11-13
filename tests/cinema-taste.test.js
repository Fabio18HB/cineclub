import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {cinemaCompatibility,passportStatistics} from '../supabase/functions/cineclub-api/cinema-taste.js';
import {createHandler} from '../supabase/functions/cineclub-api/backend.js';
const movie=(id,genres=['Drama'],year=2001)=>({id,title:'Filme '+id,genre:genres[0],genres,year,poster:'/poster.jpg'});
const mark=(owner,id,type='watched',genres)=>({id:owner+type+id,owner,kind:'mark',room:'',created:1,data:{type,movie:movie(id,genres)}});
const review=(owner,id,rating,created=1)=>({id:owner+'review'+id+created,owner,kind:'review',room:'',created,data:{movie:id,movieInfo:movie(id),rating}});
const marks=(owner,start=1)=>Array.from({length:5},(_,i)=>mark(owner,start+i));
const calculate=(mine,peer,visibility)=>cinemaCompatibility({mine,peer,owner:'a',friend:'b',visibility});
test('identical tastes reach 100; unique films and latest reviews count once',()=>{
 const mine=[...marks('a'),mark('a',1,'favorite'),review('a',1,1),review('a',1,5,2)];const peer=[...marks('b'),mark('b',1,'favorite'),review('b',1,5)];const r=calculate(mine,peer);assert.equal(r.percent,100);assert.equal(r.sample.mine,5);assert.equal(r.sample.sharedRatings,1);assert.equal(r.agreements[0].mine,5);assert.equal(calculate([...mine,mine[0]],peer).percent,100);
});
test('rating differences are real and reversing participants preserves the score',()=>{
 const a=[...marks('a'),mark('a',1,'favorite'),review('a',1,1)],b=[...marks('b'),mark('b',1,'favorite'),review('b',1,5)];const r=calculate(a,b);assert.equal(r.differences[0].difference,4);assert(r.percent<100);assert.equal(r.percent,cinemaCompatibility({mine:b,peer:a,owner:'b',friend:'a'}).percent);
});
test('sparse evidence produces no headline percentage; disjoint films and genres produce zero',()=>{
 assert.equal(calculate([mark('a',1)],[mark('b',1)]).percent,null);const a=marks('a').map(r=>({...r,data:{...r.data,movie:movie(r.data.movie.id,['Drama'])}})),b=marks('b',10).map(r=>({...r,data:{...r.data,movie:movie(r.data.movie.id,['Terror'])}}));assert.equal(calculate(a,b).percent,0);
});
test('private categories, rooms, watchlists, invalid IDs and review text never enter results',()=>{
 const a=marks('a'),b=[...marks('b'),{...mark('b',1,'favorite'),room:'private-room'},mark('b',99,'watch'),review('b',1,5),{...mark('b',0),data:{type:'favorite',movie:{id:-1,title:'SECRET'}}}];b.find(r=>r.kind==='review').data.text='SECRET TEXT';const r=calculate(a,b,{activity:false,reviews:false});assert.equal(r.percent,null);assert.equal(r.sample.theirs,0);assert(!JSON.stringify(r).includes('SECRET'));assert.deepEqual(r.commonFavorites,[]);
});
test('unavailable ratings redistribute weights rather than pretending disagreement',()=>{
 const r=calculate([...marks('a'),mark('a',1,'favorite')],[...marks('b'),mark('b',1,'favorite')],{activity:true,reviews:false});assert.equal(r.percent,100);assert.equal(r.components.find(c=>c.id==='ratings').available,false);assert.equal(r.components.find(c=>c.id==='ratings').effectiveWeight,0);
});
test('passport counts unique watched films, every genre and valid decades without inventing metadata',()=>{
 const r=passportStatistics([movie(1,['Drama','Ficção científica'],1999),movie(1,['Drama'],1999),movie(2,['Drama'],2000),{id:3,genre:'Cinema',year:0},movie(4,['Terror'],2099),{id:-1,genre:'SECRET'}],2026);assert.equal(r.total,4);assert.equal(r.knownGenres,3);assert.equal(r.knownYears,2);assert.equal(r.genres.find(g=>g.name==='Drama').count,2);assert.deepEqual(r.decades.map(d=>d.name),['1990','2000']);assert(!JSON.stringify(r).includes('SECRET'));assert.equal(passportStatistics([]).total,0);
});
test('API reads only allowed friend categories and rejects strangers, pending friends, blocks and caller spoofing',async()=>{
 const sql=new DatabaseSync(':memory:');sql.exec(readFileSync('drizzle/0000_amused_quentin_quire.sql','utf8'));for(const id of ['a','b','c']){sql.prepare('INSERT INTO users(id,email,name,hash,salt,bio,created) VALUES(?,?,?,?,?,?,?)').run(id,id+'@test.invalid',id,'test','test','',1);sql.prepare('INSERT INTO sessions(id,user,expires) VALUES(?,?,?)').run(id,id,Date.now()+100000)}
 const queries=[];const DB={prepare(q){let p=[];return {bind(...args){p=args;return this},async first(){return sql.prepare(q).get(...p)},async all(){queries.push([q,p]);return {results:sql.prepare(q).all(...p)}},async run(){return sql.prepare(q).run(...p)}}}};const handler=createHandler({DB});const get=async(path='friend-compatibility?id=b',actor='a',method='GET')=>{const r=await handler(new Request('https://cine.test/api/'+path,{method,headers:{...(actor?{cookie:'cine_session='+actor}:{}),origin:'https://cine.test'}}));return {status:r.status,data:await r.json()}};const insert=r=>sql.prepare('INSERT INTO records(id,kind,owner,room,data,created) VALUES(?,?,?,?,?,?)').run(r.id,r.kind,r.owner,r.room||'',JSON.stringify(r.data),r.created||1);
 assert.equal((await get(undefined,null)).status,401);assert.equal((await get()).status,403);insert({id:'friendship',owner:'a',kind:'friend',data:{to:'b',accepted:false}});assert.equal((await get()).status,403);sql.prepare('UPDATE records SET data=? WHERE id=?').run('{"to":"b","accepted":true}','friendship');for(const r of [...marks('a'),...marks('b'),review('a',1,5),review('b',1,1)])insert(r);
 let r=await get();assert.equal(r.status,200);assert.equal(r.data.percent,100);assert.equal(r.data.sample.sharedRatings,0);assert(!queries.some(([,p])=>p[0]==='b'&&p[1]==='review'),'unshared reviews must not even be fetched');
 insert({id:'sharing',owner:'b',kind:'social-preferences',data:{activity:true,reviews:true}});r=await get('friend-compatibility?id=b&owner=c');assert.equal(r.data.sample.sharedRatings,1);assert.equal(r.data.differences[0].mine,5);assert.equal(r.data.differences[0].theirs,1);
 insert({id:'block',owner:'b',kind:'block',data:{to:'a'}});assert.equal((await get()).status,403);assert.equal((await get('friend-compatibility?id=a')).status,400);assert.equal((await get(undefined,'a','POST')).status,405);sql.close();
});
