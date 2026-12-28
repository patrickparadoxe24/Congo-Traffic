import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const out = root + 'netlify-public';
fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(out,{recursive:true});
// Allowlist only the actual public assets; never copy source or Cloudflare worker.
for(const name of ['index.html','app.js','style.css','_headers','manifest.webmanifest','sw.js','icon-180.png','icon-192.png','icon-512.png']){
  fs.copyFileSync(root+'public/'+name,out+'/'+name);
}
console.log('Netlify public publish directory prepared: nine files');
