import assert from 'node:assert/strict';
import {eventDateParts} from '../lib/event-date.js';
process.env.TZ='America/Sao_Paulo';
assert.equal(eventDateParts('2026-11-05T19:10:42Z').time,'16:10');
assert(eventDateParts('2026-11-05T19:10:42Z').date.includes('2026'));
assert.equal(eventDateParts('invalid').time,'');
console.log('PASS: event time uses hours and minutes only, preserves local timezone and handles invalid dates.');
