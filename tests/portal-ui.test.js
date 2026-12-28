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
 window:{},AbortSignal,fetch:async()=>Response.json({ready,base,mode:'isolated_public_pilot',release:'R087'},{status:ready?200:503}),setInterval:()=>0});
 vm.runInContext(script,context);
 return {ids,clipboard:()=>clipboard,shared:()=>shared,setAvailable:v=>{ready=v},context};
}
test('25 verified app links, copy, share and French search',async()=>{
 const t=setup(true);await tick();
 assert.equal(t.ids.grid.children.length,25);
 for(const c of t.ids.grid.children){assert(c.children[1].children[0].href.startsWith(base+'/r043/'));assert.equal(c.children[1].children[1].disabled,false);}
 const buttons=t.ids.grid.children[0].children[1].children;
 await buttons[1].onclick();assert.equal(t.clipboard(),base+'/r043/install.html');
 await buttons[2].onclick();assert.equal(t.shared(),base+'/r043/install.html');
 t.ids.language.onclick();assert.equal(t.ids.title.textContent,'Bienvenue sur Congo Traffic');
 t.ids.search.value='immatriculation';t.ids.search.oninput();assert.equal(t.ids.grid.children.length,1);
 assert.equal(t.ids.grid.children[0].children[1].children[0].href,base+'/r043/?app=road&panel=vehicles');
});
test('unavailable origin locks links and refresh can recover',async()=>{
 const t=setup(false);await tick();
 assert(t.ids.grid.children[0].children[1].children[0].attributes['aria-disabled']==='true');
 assert.equal(t.ids.grid.children[0].children[1].children[1].disabled,true);
 t.setAvailable(true);t.ids.retry.onclick();await tick();assert.equal(t.ids.grid.children[0].children[1].children[0].href,base+'/r043/install.html');
});

test('welcome account chooser opens real login and signup only when verified',async()=>{const t=setup(true);await tick();assert.equal(t.ids.signin.href,base+'/r043/?entry=agent');t.ids.workspace.value='police';t.ids.workspace.onchange();assert.equal(t.ids.signin.href,base+'/r043/?entry=police');t.ids.workspace.value='customer';t.ids.workspace.onchange();assert.equal(t.ids.signin.href,base+'/r043/citizen.html');assert.equal(t.ids['staff-signup'].href,base+'/r043/signup.html');t.setAvailable(false);t.ids.retry.onclick();await tick();assert.equal(t.ids.signin.href,undefined);assert.equal(t.ids.signin.attributes['aria-disabled'],'true');assert.equal(t.ids['staff-signup'].href,undefined)});

test('branded native login and public sharing remain safe',async()=>{const t=setup(false);await tick();assert(html.includes('data:image/webp;base64,'));assert(html.includes('action="https://traffic.paradoxgraphicdesign.store/r043/welcome-signin"'));assert(t.ids['login-submit'].disabled);await t.ids['copy-site'].onclick();assert.equal(t.clipboard(),'https://congo-traffic.netlify.app/');t.setAvailable(true);t.ids.retry.onclick();await tick();assert.equal(t.ids['login-submit'].disabled,false);assert.equal(t.ids['customer-signup'].href,base+'/r043/citizen.html?view=signup');});
