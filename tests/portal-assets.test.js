import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>fs.readFileSync(new URL('../public/'+p,import.meta.url),'utf8');
test('single HTML distribution contains both assets and only the public customer fallback card',()=>{
 const html=read('index.html');
 assert.equal(html.match(/<article class="app">/g).length,1);
 assert.equal(html.match(/<a class="action primary" aria-disabled="true"/g).length,1);
 for(const [tag,file] of [['style','style.css'],['script','app.js']]){
  const value=html.split('<'+tag+'>')[1].split('</'+tag+'>')[0];
  assert.equal(value,read(file));
  const hash="'sha256-"+createHash('sha256').update(value).digest('base64')+"'";
  assert(html.includes(hash));assert(read('_headers').includes(hash));
 }
 assert(!html.includes('src="/app.js"'));assert(!html.includes('href="/style.css"'));
});
