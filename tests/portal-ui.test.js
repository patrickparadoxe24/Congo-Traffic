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
 const ids={};for(const m of html.matchAll(/<([a-z0-9]+)[^>]* id="([^"]+)"/g))ids[m[2]]=new Element(m[1]);
 let ready=available,clipboard='',shared='',prompted=0;const hooks={};
 const context=vm.createContext({document:{getElementById:k=>ids[k],createElement:t=>new Element(t),documentElement:{}},
 navigator:{clipboard:{writeText:async x=>{clipboard=x}},share:async x=>{shared=x.url}},
 window:{addEventListener:(name,fn)=>{hooks[name]=fn}},URLSearchParams,URL,AbortSignal,fetch:async()=>Response.json({ready,base,mode:'isolated_public_pilot',release:'R089'},{status:ready?200:503}),setInterval:()=>0});
 vm.runInContext(script,context);
 return {ids,clipboard:()=>clipboard,shared:()=>shared,setAvailable:v=>{ready=v},context,hooks};
}
test('only one customer link is public, with copy/share and French',async()=>{const t=setup(true);await tick();assert.equal(t.ids.grid.children.length,1);const row=t.ids.grid.children[0].children[1].children;assert.equal(row[0].href,base+'/r043/citizen.html?view=login&service=road&lang=en');await row[1].onclick();assert.equal(t.clipboard(),'https://congo-traffic.netlify.app/?service=road');await row[2].onclick();assert.equal(t.shared(),'https://congo-traffic.netlify.app/?service=road');t.ids.language.onclick();assert.equal(t.ids.title.textContent,'Bienvenue sur Congo Traffic');assert.equal(t.ids.grid.children[0].children[0].textContent,'Congo Traffic Client');});
test('no public staff signup, management, police, finance, or staff links in page',()=>{for(const forbidden of ['/r043/signup.html','entry=agent','entry=police','app=national','app=finance','staff-signup','opt-agent','opt-police','opt-province'])assert(!html.includes(forbidden),forbidden);assert(html.includes('name="workspace" value="customer"'));});
test('no backend connection locks direct login; public welcome can still be shared',async()=>{const t=setup(false);await tick();assert(t.ids['login-submit'].disabled);const row=t.ids.grid.children[0].children[1].children;assert.equal(row[0].href,'https://congo-traffic.netlify.app/?service=road#welcome');await row[1].onclick();assert.equal(t.clipboard(),'https://congo-traffic.netlify.app/?service=road');await row[2].onclick();assert.equal(t.shared(),'https://congo-traffic.netlify.app/?service=road');t.setAvailable(true);t.ids.retry.onclick();await tick();assert.equal(t.ids['login-submit'].disabled,false);assert.equal(t.ids['customer-signup'].href,base+'/r043/citizen.html?view=signup&service=road&lang=en');assert(html.includes('data:image/webp;base64,'));});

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
