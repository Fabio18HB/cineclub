import assert from 'node:assert/strict';
import {ratingExperiences,ratingFromKey,ratingFromPosition} from '../lib/rating-experience.js';
assert.equal(ratingExperiences.length,5);assert.equal(new Set(ratingExperiences.map(x=>x.title)).size,5);
for(let n=1;n<=5;n++){assert.equal(ratingFromKey(n,'Home'),1);assert.equal(ratingFromKey(n,'End'),5);assert.equal(ratingFromKey(ratingFromKey(n,'ArrowRight'),'ArrowLeft'),n)}
assert.equal(ratingFromKey(0,'ArrowRight'),1);assert.equal(ratingFromKey(1,'ArrowLeft'),5);assert.equal(ratingFromKey(5,'ArrowRight'),1);assert.equal(ratingFromKey(2,'Enter'),null);
console.log('PASS: five distinct rating experiences, keyboard navigation, wrapping, Home/End and native Enter handling.');

const bounds=[0,1,2,3,4].map(i=>({left:20+i*55,width:45}));
assert.equal(ratingFromPosition(-100,bounds),1);
assert.equal(ratingFromPosition(999,bounds),5);
for(let i=0;i<5;i++)assert.equal(ratingFromPosition(bounds[i].left+22,bounds),i+1);
assert.equal(ratingFromPosition(70,bounds),1);
assert.equal(ratingFromPosition(71,bounds),2);
assert.equal(ratingFromPosition(NaN,bounds),0);
assert.equal(ratingFromPosition(50,[]),0);
console.log('PASS: dragging chooses the closest star, including gaps, both edges and invalid input.');
