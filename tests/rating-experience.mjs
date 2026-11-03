import assert from 'node:assert/strict';
import {ratingExperiences,ratingFromKey} from '../lib/rating-experience.js';
assert.equal(ratingExperiences.length,5);assert.equal(new Set(ratingExperiences.map(x=>x.title)).size,5);
for(let n=1;n<=5;n++){assert.equal(ratingFromKey(n,'Home'),1);assert.equal(ratingFromKey(n,'End'),5);assert.equal(ratingFromKey(ratingFromKey(n,'ArrowRight'),'ArrowLeft'),n)}
assert.equal(ratingFromKey(0,'ArrowRight'),1);assert.equal(ratingFromKey(1,'ArrowLeft'),5);assert.equal(ratingFromKey(5,'ArrowRight'),1);assert.equal(ratingFromKey(2,'Enter'),null);
console.log('PASS: five distinct rating experiences, keyboard navigation, wrapping, Home/End and native Enter handling.');
