import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const base='https://traffic.paradoxgraphicdesign.store';
class Element{
 constructor(tag='div'){this.tag=tag;this.children=[];this.textContent='';this.value='';this.disabled=false;this.attributes={};}
 append(...items){this.children.push(...items)}
 replaceChildren(...items){this.children=[...items]}
 setAttribute(k,v){this.attributes[k]=v}
 removeAttribute(k){delete this.attributes[k];if(k==='href')delete this.href}
}
const script=fs.readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const html=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const tick=()=>new Promise(r=>setImmediate(r));
function setup(available){
 const ids={};for(const m of html.matchAll(/<([a-z0-9]+)[^>]* id="([^"]+)"/g)){ids[m[2]]=new Element(m[1]);ids[m[2]].hidden=m[0].includes("hidden")};
 ids['install-options'].hidden=true;let ready=available,clipboard='',shared='',prompted=0;const hooks={};
 const context=vm.createContext({document:{getElementById:k=>ids[k],createElement:t=>new Element(t),documentElement:{}},
 navigator:{clipboard:{writeText:async x=>{clipboard=x}},share:async x=>{shared=x.url}},
 window:{addEventListener:(name,fn)=>{hooks[name]=fn}},URLSearchParams,URL,AbortSignal,fetch:async url=>url==='/api/contact'?(ready?Response.json({email:'support@example.org',phone:'+243 800000001',address:'DEMO office',website:'https://example.org/',hours:'08:00–17:00'}):Response.json({},{status:503})):Response.json({ready,base,mode:'isolated_public_pilot',release:'R089'},{status:ready?200:503}),setInterval:()=>0});
 vm.runInContext(script,context);
 return {ids,clipboard:()=>clipboard,shared:()=>shared,setAvailable:v=>{ready=v},context,hooks};
}
test('public support settings, hidden installation controls and French',async()=>{const t=setup(true);await tick();assert(!t.ids.grid);assert(!t.ids.status);assert(!t.ids.retry);assert(t.ids['install-options'].hidden);assert.equal(t.ids['contact-email'].href,'mailto:support@example.org');assert.equal(t.ids['contact-address'].textContent,'DEMO office');assert.equal(t.ids['contact-website'].href,'https://example.org/');t.ids['install-main'].onclick();assert.equal(t.ids['install-options'].hidden,false);await t.ids['copy-site'].onclick();assert.equal(t.clipboard(),'https://congo-traffic.netlify.app/?service=road');await t.ids['share-site'].onclick();assert.equal(t.shared(),'https://congo-traffic.netlify.app/?service=road');t.ids.language.onclick();assert.equal(t.ids.title.textContent,'Bienvenue sur Congo Traffic');assert.equal(t.ids['support-title'].textContent,'Assistance client');});
test('no public staff signup, management, police, finance, or staff links in page',()=>{for(const forbidden of ['/r043/signup.html','entry=agent','entry=police','app=national','app=finance','staff-signup','opt-agent','opt-police','opt-province'])assert(!html.includes(forbidden),forbidden);assert(html.includes('name="workspace" value="customer"'));});
test('no backend connection locks login, hides diagnostics, shows truthful support defaults',async()=>{const t=setup(false);await tick();assert(t.ids['login-submit'].disabled);assert.equal(t.ids['contact-email'].textContent,'Not yet published');assert.equal(t.ids['contact-website'].href,'https://congo-traffic.netlify.app/');assert(t.ids['access-note'].textContent.includes('temporarily unavailable'));assert(!html.includes('Pilot identity not verified'));assert(!html.includes('id="retry"'));await t.ids['copy-site'].onclick();assert.equal(t.clipboard(),'https://congo-traffic.netlify.app/?service=road');t.setAvailable(true);t.hooks.focus();await tick();assert.equal(t.ids['login-submit'].disabled,false);assert.equal(t.ids['customer-signup'].href,base+'/r043/citizen.html?view=signup&service=road&lang=en');assert(html.includes('data:image/webp;base64,'));});
test('four customer transport services in order, selection persists into signup and direct login',async()=>{
 const t=setup(true);await tick();
 assert.deepEqual(t.ids['service-select'].children.map(x=>x.value),['road','water','railway','airport']);
 for(const [id,key] of [['water','water'],['rail','railway'],['air','airport'],['road','road']]){
  t.ids[id].onclick();assert.equal(t.ids['service-select'].value,key);assert.equal(t.ids[id].attributes['aria-pressed'],'true');
  assert(t.ids.signin.href.includes('service='+key));assert(t.ids['customer-signup'].href.includes('service='+key));
 }
 t.ids['service-select'].value='railway';t.ids['service-select'].onchange();assert.equal(t.ids.rail.attributes['aria-pressed'],'true');
 await t.ids['copy-site'].onclick();assert.equal(t.clipboard(),'https://congo-traffic.netlify.app/?service=railway');
});
test('Android and desktop installation actually call the install prompt; Apple gives Safari instructions even when backend unavailable',async()=>{
 const t=setup(false);await tick();let calls=0;
 for(const id of ['install-android','install-desktop']){
  t.hooks.beforeinstallprompt({preventDefault(){},prompt:async()=>{calls++},userChoice:Promise.resolve({outcome:'accepted'})});
  await t.ids[id].onclick();
 }
 assert.equal(calls,2);assert(t.ids['install-status'].textContent.includes('accepted'));
 await t.ids['install-apple'].onclick();assert(t.ids['install-status'].textContent.includes('Add to Home Screen'));
 assert(t.ids['login-submit'].disabled);
});

test('R091 create account opens an availability bridge offline and starts real signup when server is ready',async()=>{
 const t=setup(false);await tick();
 assert.equal(t.ids['customer-signup'].href,'#registration-access');let stopped=false;
 t.ids['customer-signup'].onclick({preventDefault(){stopped=true}});
 assert(stopped);assert.equal(t.ids['registration-access'].hidden,false);assert(t.ids['registration-state'].textContent.includes('not connected yet'));
 await t.ids['registration-continue'].onclick();assert(!t.ids['registration-continue'].disabled);
 t.ids['registration-close'].onclick();assert(t.ids['registration-access'].hidden);
 t.setAvailable(true);t.hooks.focus();await tick();
 assert(t.ids['customer-signup'].href.includes('/r043/citizen.html?view=signup'));
 assert(html.includes('drc-flag-bg'));
});
test('main install button opens browser prompt directly when available',async()=>{
 const t=setup(false);await tick();let calls=0;
 t.hooks.beforeinstallprompt({preventDefault(){},prompt:async()=>{calls++},userChoice:Promise.resolve({outcome:'accepted'})});
 await t.ids['install-main'].onclick();
 assert.equal(calls,1);assert(t.ids['install-status'].textContent.includes('accepted'));
});
