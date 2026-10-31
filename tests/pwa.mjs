import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const manifest=JSON.parse(readFileSync('public/manifest.webmanifest','utf8'));
assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'/');assert.equal(manifest.scope,'/');
for(const icon of manifest.icons){const png=readFileSync('public'+icon.src);assert.equal(png.readUInt32BE(16),Number(icon.sizes.split('x')[0]));assert.equal(png.readUInt32BE(20),Number(icon.sizes.split('x')[1]));}
const handlers={},cached=new Map(),deleted=[];let network=async()=>new Response('network');let claimed=false;
vm.runInNewContext(readFileSync('public/sw.js','utf8'),{URL,Response,self:{location:{origin:'https://cine.test'},addEventListener:(name,fn)=>handlers[name]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{claimed=true}}},fetch:(...a)=>network(...a),caches:{open:async()=>({put:async(k,v)=>cached.set(k,v)}),keys:async()=>['cineclub-public-old','other-app'],delete:async k=>deleted.push(k),match:async k=>cached.get(k)}});
let work;network=async path=>new Response(path,{headers:{'Content-Type':path.endsWith('.html')?'text/html':'image/png'}});handlers.install({waitUntil:p=>work=p});await work;assert.equal(cached.size,4);assert(!cached.has('/'));handlers.activate({waitUntil:p=>work=p});await work;assert(claimed);assert.deepEqual(deleted,['cineclub-public-old']);
function request(path,mode='cors',method='GET'){let result;handlers.fetch({request:{url:'https://cine.test'+path,method,mode},respondWith:p=>result=p});return result}
assert.equal(request('/api/state'),undefined);assert.equal(request('/api/login','cors','POST'),undefined);
network=async()=>new Response('private page');assert.equal(await(await request('/','navigate')).text(),'private page');assert(!cached.has('/'));
network=async()=>{throw Error('offline')};assert.equal(await(await request('/','navigate')).text(),'/offline.html');
console.log('PASS: standalone manifest, icon dimensions, offline cache, activation, network navigation, offline fallback, private pages/API excluded from cache.');
