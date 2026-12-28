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
}
const script=fs.readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
const html=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const tick=()=>new Promise(r=>setImmediate(r));
function setup(available){
 const ids={};for(const m of html.matchAll(/<([a-z0-9]+)[^>]* id="([^"]+)"/g))ids[m[2]]=new Element(m[1]);
 let ready=available,clipboard='',shared='';
 const context=vm.createContext({document:{getElementById:k=>ids[k],createElement:t=>new Element(t),documentElement:{}},
 navigator:{clipboard:{writeText:async x=>{clipboard=x}},share:async x=>{shared=x.url}},
 window:{},AbortSignal,fetch:async()=>Response.json({ready,base,mode:'isolated_public_pilot'},{status:ready?200:503}),setInterval:()=>0});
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
 t.ids.language.onclick();assert.equal(t.ids.title.textContent,'Vos services de transport, connectés.');
 t.ids.search.value='immatriculation';t.ids.search.oninput();assert.equal(t.ids.grid.children.length,1);
 assert.equal(t.ids.grid.children[0].children[1].children[0].href,base+'/r043/?app=road&panel=vehicles');
});
test('unavailable origin locks links and refresh can recover',async()=>{
 const t=setup(false);await tick();
 assert(t.ids.grid.children[0].children[1].children[0].attributes['aria-disabled']==='true');
 assert.equal(t.ids.grid.children[0].children[1].children[1].disabled,true);
 t.setAvailable(true);t.ids.retry.onclick();await tick();assert.equal(t.ids.grid.children[0].children[1].children[0].href,base+'/r043/install.html');
});
