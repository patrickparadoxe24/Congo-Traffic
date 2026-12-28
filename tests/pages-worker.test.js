import {test} from 'node:test';
import assert from 'node:assert/strict';
import pages from '../public/_worker.js';
import workers from '../src/worker.js';
import fs from 'node:fs';
test('Pages and Workers return real JSON status, not static HTML, for the status endpoint',async()=>{
 const original=globalThis.fetch;
 globalThis.fetch=async()=>new Response('unavailable',{status:503});
 try{
  for(const handler of [pages,workers]){
   const env={ASSETS:{fetch:async()=>new Response('static welcome')}};
   const r=await handler.fetch(new Request('https://apps.paradoxgraphicdesign.store/api/status'),env);
   assert.equal(r.status,503);assert.equal((await r.json()).reason,'origin_unavailable');
   const welcome=await handler.fetch(new Request('https://apps.paradoxgraphicdesign.store/'),env);
   assert.equal(await welcome.text(),'static welcome');
  }
 }finally{globalThis.fetch=original}
 assert(fs.readFileSync(new URL('../public/.assetsignore',import.meta.url),'utf8').includes('_worker.js'));
});
