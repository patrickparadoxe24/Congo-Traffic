import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../public/'+p,import.meta.url));
test('public app manifest supports a standalone customer portal with correct icon dimensions',()=>{
 const m=JSON.parse(read('manifest.webmanifest'));assert.equal(m.start_url,'/');assert.equal(m.scope,'/');assert.equal(m.display,'standalone');
 for(const i of m.icons){const data=read(i.src.slice(1)),size=Number(i.sizes.split('x')[0]);assert.equal(data.readUInt32BE(16),size);assert.equal(data.readUInt32BE(20),size)}
 const html=read('index.html').toString();assert(html.includes('rel="manifest" href="/manifest.webmanifest"'));assert(html.includes('rel="apple-touch-icon" href="/icon-180.png"'));
});
test('service worker handles only public shell and icons, never status, credentials, or remote account traffic',async()=>{
 const events={},cacheWrites=[];const context={self:{location:{origin:'https://ct.example'},addEventListener:(k,fn)=>events[k]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}}},URL,Request,Response,fetch:async()=>{throw Error('offline')},caches:{open:async()=>({put:async(...a)=>cacheWrites.push(a)}),match:async()=>new Response('public offline shell'),keys:async()=>[]}};
 vm.runInNewContext(read('sw.js').toString(),context);
 for(const [method,url,mode] of [['POST','https://ct.example/', 'navigate'],['GET','https://ct.example/api/status','cors'],['GET','https://ct.example/api/contact','cors'],['GET','https://ct.example/api/citizen/account','cors'],['GET','https://other.example/','navigate']]){
  let intercepted=false;events.fetch({request:{method,url,mode},respondWith(){intercepted=true}});assert.equal(intercepted,false);
 }
 let response;events.fetch({request:{method:'GET',url:'https://ct.example/?service=water',mode:'navigate'},respondWith(p){response=p}});
 assert.equal(await (await response).text(),'public offline shell');assert.equal(cacheWrites.length,0);
});
