import assert from 'node:assert/strict';
import {listNameKey,cleanListName,duplicateListName} from '../lib/list-names.js';
assert.equal(listNameKey('  Noite\t de\n CINEMA  '),'noite de cinema');
assert.equal(listNameKey('Ｃｉｎｅｍａ'),'cinema');
assert.equal(listNameKey('Cafe\u0301'),listNameKey('Café'));
assert.equal(cleanListName('  Minha\t lista '),'Minha lista');
const lists=[{id:'a',data:{name:'Meus favoritos'}}];assert(duplicateListName(lists,' MEUS  FAVORITOS '));assert(!duplicateListName(lists,'Meus favoritos','a'));assert(!duplicateListName(lists,'Outro nome'));
console.log('PASS: normalized names, case/space/full-width/Unicode duplicates, rename self-exclusion and distinct names.');
