import assert from 'node:assert/strict';
import {createTabTrail} from '../lib/tab-trail.js';
const tabs=createTabTrail();
tabs.visit('catalog');tabs.visit('friends');
// Filters and nested panels remain in the same tab.
tabs.visit('friends');tabs.visit('friends');
assert.equal(tabs.back('friends'),'catalog');tabs.visit('catalog');
assert.equal(tabs.back('catalog'),'explore');
assert.equal(createTabTrail().back('club'),'explore');
tabs.visit('profile');tabs.visit('friends');tabs.visit('club');
assert.equal(tabs.back('club'),'friends');tabs.visit('friends');
assert.equal(tabs.back('friends'),'profile');
console.log('PASS: tab exit, repeated filters, chat return, direct entry fallback and consecutive exits.');
