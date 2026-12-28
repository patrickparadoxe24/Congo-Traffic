import fs from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const write=(p,s)=>fs.writeFileSync(new URL('../'+p,import.meta.url),s);
const css=read('public/style.css'),js=read('public/app.js');
const sha=s=>"'sha256-"+createHash('sha256').update(s).digest('base64')+"'";
const policy="default-src 'self'; style-src 'self' "+sha(css)+"; script-src 'self' "+sha(js)+"; connect-src 'self'; worker-src 'self'; manifest-src 'self'; img-src 'self' data:; base-uri 'self'; form-action https://traffic.paradoxgraphicdesign.store";
const apps=vm.runInNewContext(js.slice(0,js.indexOf('const $='))+'; apps');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const cards=apps.map(([,en])=>'<article class="app"><h3>'+escape(en)+'</h3><div class="buttons"><a class="action primary" aria-disabled="true" tabindex="-1">Open / install</a><button disabled>Copy link</button><button disabled>Share</button></div></article>').join('\n');
const html=read('scripts/index.template.html').replace('<!-- SECURITY_POLICY -->','<meta http-equiv="Content-Security-Policy" content="'+policy+'">').replace('<!-- LOGO -->','data:image/webp;base64,'+read('scripts/logo.webp.b64').trim()).replace('<!-- INLINE_STYLE -->',()=>'<style>'+css+'</style>').replace('<!-- STATIC_CARDS -->',()=>cards).replace('<!-- INLINE_SCRIPT -->',()=>'<script>'+js+'</script>');
const headers="/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  X-Frame-Options: DENY\n  Content-Security-Policy: "+policy+"; frame-ancestors 'none'\n/index.html\n  Cache-Control: no-cache\n/\n  Cache-Control: no-cache\n/sw.js\n  Cache-Control: no-cache\n  Service-Worker-Allowed: /\n/manifest.webmanifest\n  Cache-Control: no-cache\n"
const pagesWorker=read('src/status.js')+'\n'+read('src/worker.js').replace(/^import[^\n]*\n/,'');
if(process.argv.includes('--check')){
 if(read('public/index.html')!==html||read('public/_headers')!==headers||read('public/_worker.js')!==pagesWorker)throw new Error('Portal generated files out of date. Run npm run build.');
}else{write('public/index.html',html);write('public/_headers',headers);write('public/_worker.js',pagesWorker)}
