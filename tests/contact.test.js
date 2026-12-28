import {test} from 'node:test';
import assert from 'node:assert/strict';
import {contactResponse} from '../netlify/functions/contact.mjs';
const pin='a'.repeat(32),probe={pilot_id:pin,host:'traffic.paradoxgraphicdesign.store',extension:'R067',backend_ready:true,isolated_pilot:true,production_enabled:false};
const data={email:'support@example.org',phone:'',address:'DEMO address',website:'https://example.org/',hours:'',actor:'never public'};
const req=new Request('https://congo-traffic.netlify.app/api/contact');
const fetcher=async x=>Response.json(x.endsWith('/distribution-probe.json')?probe:data);
test('contact function exposes only published fields from pinned backend; no cache',async()=>{const res=await contactResponse(req,fetcher,pin);assert.equal(res.status,200);assert.equal(res.headers.get('cache-control'),'no-store');assert.deepEqual(await res.json(),{email:data.email,phone:'',address:data.address,website:data.website,hours:''})});
test('contact function rejects unpinned origin, wrong identity, writes and invalid values',async()=>{assert.equal((await contactResponse(req,fetcher,'')).status,503);assert.equal((await contactResponse(req,fetcher,'b'.repeat(32))).status,503);assert.equal((await contactResponse(new Request(req,{method:'POST'}),fetcher,pin)).status,405);assert.equal((await contactResponse(req,async x=>Response.json(x.endsWith('/distribution-probe.json')?probe:{...data,address:'x'.repeat(501)}),pin)).status,503)});
