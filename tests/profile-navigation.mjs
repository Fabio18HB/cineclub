import assert from 'node:assert/strict';
import {profileLocation,returnFromProfile} from '../lib/profile-navigation.js';
let moved=null,fallback=0;const nav={state:{cineclubIndex:4},go:delta=>moved=delta},person=profileLocation({id:'friend',name:'Friend'},nav);
assert.equal(person.returnIndex,4);assert.equal(person.id,'friend');nav.state.cineclubIndex=5;returnFromProfile(person,()=>fallback++,nav);assert.equal(moved,-1);
nav.state.cineclubIndex=8;returnFromProfile(person,()=>fallback++,nav);assert.equal(moved,-4);assert.equal(fallback,0);
nav.state.cineclubIndex=4;returnFromProfile(person,()=>fallback++,nav);assert.equal(fallback,1);
for(const target of [-1,99,NaN,undefined])returnFromProfile({returnIndex:target},()=>fallback++,nav);
assert.equal(fallback,5);assert.equal(profileLocation({id:'friend'},{state:null}).returnIndex,0);
console.log('PASS: profile return preserves the originating screen, skips nested detail history and uses a safe fallback.');
