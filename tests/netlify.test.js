import {test} from 'node:test';
import assert from 'node:assert/strict';
import handler,{config} from '../netlify/functions/status.mjs';
test('Netlify status path denies POST and does not accept credentials',async()=>{
 assert.equal(config.path,'/api/status');
 const r=await handler(new Request('https://test.example/api/status',{method:'POST'}));
 assert.equal(r.status,405);
});
test('Netlify reports an unavailable origin, never a fake login',async()=>{
 const old=globalThis.fetch; const saved=process.env.CT_EXPECTED_PILOT_ID;
 try {
   process.env.CT_EXPECTED_PILOT_ID='a'.repeat(32);
   globalThis.fetch=async()=>new Response('Unavailable',{status:503});
   const r=await handler(new Request('https://test.example/api/status'));
   assert.equal(r.status,503);
   assert.equal((await r.json()).ready,false);
   assert.equal(r.headers.get('cache-control'),'no-store');
 } finally {globalThis.fetch=old; if(saved===undefined)delete process.env.CT_EXPECTED_PILOT_ID;else process.env.CT_EXPECTED_PILOT_ID=saved}
});

test('Netlify refuses to enable links before a hosted pilot ID is configured',async()=>{
 const saved=process.env.CT_EXPECTED_PILOT_ID;
 try{delete process.env.CT_EXPECTED_PILOT_ID;const r=await handler(new Request('https://test.example/api/status'));assert.equal(r.status,503);assert.equal((await r.json()).reason,'identity_unverified');}
 finally{if(saved!==undefined)process.env.CT_EXPECTED_PILOT_ID=saved;}
});
