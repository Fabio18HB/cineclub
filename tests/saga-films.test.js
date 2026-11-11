import test from 'node:test';
import assert from 'node:assert/strict';
import {fallbackSagas} from '../lib/saga-catalog.js';
import {mergeSagaFilms,mergeSagaCatalog,sagaReleaseState,sagaFilmSummary} from '../lib/saga-films.js';
const saga=id=>fallbackSagas.find(s=>s.id===id);
test('Hunger Games keeps both prequels when the provider returns only the original four',()=>{
 const saved=saga(131635).parts,main=saved.filter(m=>[70160,101299,131631,131634].includes(m.id)),merged=mergeSagaFilms(main,saved);
 assert.equal(main.length,4);assert.equal(merged.length,6);assert.ok(merged.some(m=>m.id===695721));assert.ok(merged.some(m=>m.id===1300968));assert.equal(merged.find(m=>m.id===695721).sagaRole,'Prelúdio');
});
test('an older cached response cannot remove curated additions or other sagas',()=>{
 const catalog=mergeSagaCatalog([{...saga(131635),parts:saga(131635).parts.slice(0,4)}],fallbackSagas);
 assert.equal(catalog.length,24);assert.equal(catalog.find(s=>s.id===131635).parts.length,6);
});
test('provider updates retain fresh metadata, curated roles, and one record per ID',()=>{
 const result=mergeSagaFilms([{id:'695721',title:'Título atualizado',release_date:'2023-11-15'}],saga(131635).parts);
 assert.equal(result.length,6);assert.equal(result.find(m=>String(m.id)==='695721').title,'Título atualizado');assert.equal(result.find(m=>String(m.id)==='695721').sagaRole,'Prelúdio');
});
test('announced films are distinguished from releases using the actual date',()=>{
 const date=new Date('2026-11-10T12:00:00Z');
 assert.equal(sagaReleaseState(saga(131635).parts.find(m=>m.id===695721),date),'released');assert.equal(sagaReleaseState(saga(131635).parts.find(m=>m.id===1300968),date),'upcoming');assert.equal(sagaReleaseState({release_date:''},date),'planned');assert.equal(sagaFilmSummary(saga(131635).parts,date),'5 filmes lançados · 1 em breve');
});
test('audited supplements remain in the saved catalog including the complete Batman selection',()=>{
 const required={10:[330459,348350,12180,1228710,1417668],8091:[70981,126889,945961,395,440],8650:[424783,667538,698687,1857,268092],86066:[211672,438148,1315772],313086:[250546,396422,521029,439079,968051],2150:[417859,315162],404609:[541671]};
 for(const [id,ids] of Object.entries(required))for(const movieId of ids)assert.ok(saga(Number(id)).parts.some(m=>m.id===movieId),`${id}: ${movieId}`);assert.ok(saga(263).parts.length>=25);
});

test('collection counters use the singular form for a single film',()=>assert.equal(sagaFilmSummary([{id:1,title:'Film',release_date:'2000-01-01'}],new Date('2026-11-10T12:00:00Z')),'1 filme lançado'));

test('upcoming titles are never counted as released, including duplicate IDs and unknown dates',()=>{
 const date=new Date('2026-11-11T12:00:00Z');
 const parts=[{id:1,title:'Released',release_date:'2000-01-01'},{id:'1',title:'Released',release_date:'2000-01-01'},{id:2,title:'Future',release_date:'2030-01-01'},{id:3,title:'Announced',release_date:''}];
 assert.equal(sagaFilmSummary(parts,date),'1 filme lançado · 2 em breve');
 assert.equal(sagaFilmSummary(parts,new Date('2030-01-02T12:00:00Z')),'2 filmes lançados · 1 em breve');
});
