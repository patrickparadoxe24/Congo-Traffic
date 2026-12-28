import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>fs.readFileSync(new URL('../public/'+p,import.meta.url),'utf8');
test('single HTML distribution contains both assets and no public application directory',()=>{
 const html=read('index.html');
 assert(!html.includes('<article class="app">'));
 assert(!html.includes('id="installation"'));assert(html.includes('id="support"'));
 for(const [tag,file] of [['style','style.css'],['script','app.js']]){
  const value=html.split('<'+tag+'>')[1].split('</'+tag+'>')[0];
  assert.equal(value,read(file));
  const hash="'sha256-"+createHash('sha256').update(value).digest('base64')+"'";
  assert(html.includes(hash));assert(read('_headers').includes(hash));
 }
 assert(!html.includes('src="/app.js"'));assert(!html.includes('href="/style.css"'));
});
