import assert from 'node:assert/strict';
import {createHandler} from '../supabase/functions/cineclub-api/backend.js';
let called=0,result={ok:true};
const handler=createHandler({DB:{prepare(sql){return {bind(){return this},async first(){return sql.includes('sessions')?{user:'verified-user'}:{id:'verified-user'}}}},async rpc(name,p){called++;assert.equal(name,'cineclub_leave_group');assert.equal(p.actor_id,'verified-user');assert.equal(p.room_id,'group');return result}}});
const request=(method='POST',cookie=true,origin='https://test.example')=>handler(new Request('https://test.example/api/leave-group',{method,headers:{...(cookie?{cookie:'cine_session=test'}:{}),origin,...(method==='POST'?{'content-type':'application/json'}:{})},...(method==='POST'?{body:JSON.stringify({room:'group',actor_id:'spoofed-user'})}:{})}));
assert.equal((await request('POST',false)).status,401);assert.equal((await request('GET')).status,405);assert.equal((await request('POST',true,'https://other.example')).status,403);assert.equal(called,0);
assert.equal((await request()).status,200);assert.equal(called,1);result={error:'not_member'};assert.equal((await request()).status,403);
console.log('PASS: leave endpoint requires session, correct origin and POST; user identity comes from the verified session, and RPC denial is enforced.');
