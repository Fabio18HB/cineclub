import assert from 'node:assert/strict';
import {isUpcomingEvent,isUnreadActivity,visibleNotices} from '../lib/chat-activity.js';
const now=Date.parse('2026-11-04T20:00:00Z'),event=(id,date)=>({id,kind:'event',data:{date}});
const past=event('past','2026-11-04T19:59:59Z'),future=event('future','2026-11-04T20:00:01Z');
assert(!isUnreadActivity(past,now));assert(isUpcomingEvent(future,now));assert(!isUpcomingEvent(future,now+1000));assert(!isUpcomingEvent(event('bad','bad'),now));assert(isUnreadActivity({kind:'message'},now));assert(isUnreadActivity({kind:'poll'},now));
const notices=[past,future,{id:'a',kind:'notice',data:{event:'past'}},{id:'b',kind:'notice',data:{event:'future'}},{id:'c',kind:'notice',data:{movie:1}},{id:'d',kind:'notice',data:{expiresAt:'2026-11-04T19:00:00Z'}}];
assert.deepEqual(visibleNotices(notices,now).map(n=>n.id),['b','c']);assert.deepEqual(visibleNotices(notices,now+1000).map(n=>n.id),['c']);
console.log('PASS: expired events leave badges, unread activity and event notices at the exact date; movie notices remain.');
