import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkOrigin,statusResponse} from '../src/status.js';
const base='https://traffic.paradoxgraphicdesign.store';
const probe={host:'traffic.paradoxgraphicdesign.store',extension:'R067',pilot_id:'a'.repeat(32),backend_ready:true,isolated_pilot:true,production_enabled:false};
const status={base,ready:true,scope:'isolated_public_pilot',production_enabled:false};
const release={customer_revision:80,integration_revision:81,official_issuance_enabled:false};
const fake=(overrides={})=>async(url,opts)=>{assert.equal(new URL(url).origin,base);assert.equal(opts.redirect,'error');if(url.endsWith('/r043/?entry=agent'))return new Response('<form id="loginForm"><input id="username"><input id="password"></form>');if(url.endsWith('/api/login/options'))return Response.json({trusted:false});if(url.endsWith('/install.html'))return new Response('Congo Traffic /r043/manifests/directory.webmanifest');const v=url.includes('probe')?probe:url.includes('status')?status:url.includes('webmanifest')?{start_url:'/r043/install.html',scope:'/r043/',display:'standalone'}:release;return Response.json({...v,...overrides})};
test('verified isolated pilot',async()=>assert.equal((await checkOrigin(fake())).release,'R081'));
test('upstream failure',async()=>assert.equal((await checkOrigin(async()=>new Response('',{status:502}))).ready,false));
test('wrong identity host',async()=>assert.equal((await checkOrigin(fake({host:'other.example.org'}))).ready,false));
test('no official mode',async()=>assert.equal((await checkOrigin(fake({production_enabled:true}))).ready,false));
test('not verified',async()=>assert.equal((await checkOrigin(fake({ready:false}))).ready,false));
test('no secret marker returned',async()=>{const r=await statusResponse(new Request(base+'/api/status'),fake());assert.equal(r.status,200);assert.equal((await r.json()).pilot_id,undefined);assert.equal(r.headers.get('cache-control'),'no-store')});
test('no POST',async()=>assert.equal((await statusResponse(new Request(base+'/api/status',{method:'POST'}),fake())).status,405));

test('R082 and directory acceptance',async()=>assert.equal((await checkOrigin(fake({integration_revision:82}))).release,'R082'));
test('directory unavailable blocks sharing',async()=>assert.deepEqual(await checkOrigin(async(url,opts)=>url.endsWith('/install.html')?new Response('',{status:404}):fake()(url,opts)),{ready:false,mode:'isolated_public_pilot',reason:'directory_unavailable'}));
test('wrong manifest start URL blocks sharing',async()=>assert.equal((await checkOrigin(fake({start_url:'/wrong'}))).reason,'directory_unavailable'));
test('wrong release is not accepted',async()=>assert.equal((await checkOrigin(fake({integration_revision:999}))).reason,'release_mismatch'));
test('R083 registry release supported',async()=>assert.equal((await checkOrigin(fake({integration_revision:83}))).release,'R083'));

test('R084 consolidated pilot supported',async()=>assert.equal((await checkOrigin(fake({integration_revision:84}))).release,'R084'));
test('R085 consolidated automation release supported',async()=>assert.equal((await checkOrigin(fake({integration_revision:85}))).release,'R085'));

test('missing real login is not verified',async()=>assert.equal((await checkOrigin(async(url,opts)=>url.includes('entry=agent')?new Response('<html>Wrong site</html>'):fake()(url,opts))).reason,'login_unavailable'));

test('hosted pilot ID must match',async()=>{assert.equal((await checkOrigin(fake(),'b'.repeat(32))).reason,'identity_unverified');assert.equal((await checkOrigin(fake(),'a'.repeat(32))).ready,true)});

test('R087 access release is required by Netlify',async()=>{const request=new Request(base+'/api/status');assert.equal((await statusResponse(request,fake({integration_revision:85}),probe.pilot_id,'R087')).status,503);const r=await statusResponse(request,fake({integration_revision:85,access_revision:87}),probe.pilot_id,'R087');assert.equal(r.status,200);assert.equal((await r.json()).release,'R087')});

test('R088 gate checks customer only, not internal directory',async()=>{const urls=[];const f=async(url,opts)=>{urls.push(url);if(url.endsWith('/citizen.html'))return new Response('<form id="citizen-signin"></form><form id="citizen-create"></form>');if(url.endsWith('/customer.webmanifest'))return Response.json({start_url:'/r043/citizen.html',scope:'/r043/',display:'standalone'});return fake({integration_revision:85,access_revision:88})(url,opts)};const r=await statusResponse(new Request(base+'/api/status'),f,probe.pilot_id,'R088');assert.equal(r.status,200);assert.equal((await r.json()).release,'R088');assert(!urls.some(url=>url.includes('entry=agent')||url.includes('install.html')))});

test('R089 verifies actual service-aware customer portal before enabling sign in',async()=>{
 const f=async(url,opts)=>{if(url.endsWith('/citizen.html'))return new Response('<form id="citizen-signin"></form><form id="citizen-create"></form><select id="transport-service"></select>');if(url.endsWith('/customer.webmanifest'))return Response.json({start_url:'/r043/citizen.html',scope:'/r043/',display:'standalone'});return fake({integration_revision:85,access_revision:89})(url,opts)};
 assert.equal((await checkOrigin(f,probe.pilot_id)).release,'R089');
 const old=async(url,opts)=>url.endsWith('/citizen.html')?new Response('<form id="citizen-signin"></form><form id="citizen-create"></form>'):f(url,opts);
 assert.equal((await checkOrigin(old,probe.pilot_id)).reason,'login_unavailable');
});

test('R091 gate verifies personal profile support and remains compatible with R089',async()=>{
 const good='<form id="citizen-signin"></form><form id="citizen-create"></form><select id="transport-service"></select><input id="new-photo-file"><script>profile-details</script>';
 const f=async(url,opts)=>url.endsWith('/citizen.html')?new Response(good):url.endsWith('/customer.webmanifest')?Response.json({start_url:'/r043/citizen.html',scope:'/r043/',display:'standalone'}):fake({integration_revision:85,access_revision:89,customer_profile_revision:91})(url,opts);
 const r=await statusResponse(new Request(base+'/api/status'),f,probe.pilot_id,['R089','R091']);assert.equal(r.status,200);assert.equal((await r.json()).release,'R091');
 const missing=async(url,opts)=>url.endsWith('/citizen.html')?new Response(good.replace('new-photo-file','missing')):f(url,opts);
 assert.equal((await checkOrigin(missing,probe.pilot_id)).reason,'login_unavailable');
});
test('R093 hosted dashboard and mobile revision verified, read-only CORS without credentials',async()=>{
 const good='<form id="citizen-signin"></form><form id="citizen-create"></form><select id="transport-service"></select><input id="new-photo-file"><script>profile-details</script>';
 const f=async(url,opts)=>url.endsWith('/citizen.html')?new Response(good):url.endsWith('/customer.webmanifest')?Response.json({start_url:'/r043/citizen.html',scope:'/r043/',display:'standalone'}):fake({integration_revision:85,access_revision:89,customer_profile_revision:91,staff_access_revision:92,dashboard_revision:93,website_distribution_revision:93})(url,opts);
 const response=await statusResponse(new Request(base+'/api/status'),f,probe.pilot_id,['R093']);
 assert.equal(response.status,200);assert.equal(response.headers.get('Access-Control-Allow-Origin'),'*');assert.equal(response.headers.get('Access-Control-Allow-Credentials'),null);assert.equal((await response.json()).release,'R093');
 assert.equal((await statusResponse(new Request(base+'/api/status'),f,'b'.repeat(32),['R093'])).status,503);
});
