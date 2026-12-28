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
 let ready=available,clipboard='',shared='';
 const context=vm.createContext({document:{getElementById:k=>ids[k],createElement:t=>new Element(t),documentElement:{}},
 navigator:{clipboard:{writeText:async x=>{clipboard=x}},share:async x=>{shared=x.url}},
 window:{},AbortSignal,fetch:async()=>Response.json({ready,base,mode:'isolated_public_pilot',release:'R088'},{status:ready?200:503}),setInterval:()=>0});
 vm.runInContext(script,context);
 return {ids,clipboard:()=>clipboard,shared:()=>shared,setAvailable:v=>{ready=v},context};
}
test('only one customer link is public, with copy/share and French',async()=>{const t=setup(true);await tick();assert.equal(t.ids.grid.children.length,1);const row=t.ids.grid.children[0].children[1].children;assert.equal(row[0].href,base+'/r043/citizen.html');await row[1].onclick();assert.equal(t.clipboard(),base+'/r043/citizen.html');await row[2].onclick();assert.equal(t.shared(),base+'/r043/citizen.html');t.ids.language.onclick();assert.equal(t.ids.title.textContent,'Bienvenue sur Congo Traffic');assert.equal(t.ids.grid.children[0].children[0].textContent,'Congo Traffic Client');});
test('no public staff signup, management, police, finance, or staff links in page',()=>{for(const forbidden of ['/r043/signup.html','entry=agent','entry=police','app=national','app=finance','staff-signup','opt-agent','opt-police','opt-province'])assert(!html.includes(forbidden),forbidden);assert(html.includes('name="workspace" value="customer"'));});
test('no backend connection locks direct login; public welcome can still be shared',async()=>{const t=setup(false);await tick();assert(t.ids['login-submit'].disabled);const row=t.ids.grid.children[0].children[1].children;assert.equal(row[0].href,undefined);await row[1].onclick();assert.equal(t.clipboard(),'https://congo-traffic.netlify.app/');await row[2].onclick();assert.equal(t.shared(),'https://congo-traffic.netlify.app/');t.setAvailable(true);t.ids.retry.onclick();await tick();assert.equal(t.ids['login-submit'].disabled,false);assert.equal(t.ids['customer-signup'].href,base+'/r043/citizen.html?view=signup');assert(html.includes('data:image/webp;base64,'));});
