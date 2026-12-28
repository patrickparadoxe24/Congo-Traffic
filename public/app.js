'use strict';
const SITE='https://congo-traffic.netlify.app/';
const BASE='https://traffic.paradoxgraphicdesign.store';
const apps=[['customer','Congo Traffic Customer','Congo Traffic Client','/r043/citizen.html']];
const $=id=>document.getElementById(id);let fr=false,ready=false,checking=false,reason='',selected='road',installPrompt=null;
const services=[['road','Road','Route','road'],['water','Water','Eau','water'],['railway','Train','Train','rail'],['airport','Air','Air','air']];
if(typeof location!=='undefined'){const service=new URLSearchParams(location.search).get('service');if(services.some(x=>x[0]===service))selected=service;}
const publicLink=()=>SITE+'?service='+selected;
const portalPath=(view='login')=>'/r043/citizen.html?view='+view+'&service='+selected+'&lang='+(fr?'fr':'en');
const tr=(en,f)=>fr?f:en;
function failureText(){
 const messages={status_unavailable:['Connection check unavailable · retry after deployment','Vérification de connexion indisponible · réessayez après le déploiement'],origin_unavailable:['Pilot server unreachable · check connection or retry','Serveur pilote inaccessible · vérifiez la connexion'],identity_unverified:['Pilot identity not verified','Identité du pilote non vérifiée'],https_unverified:['HTTPS sharing is not verified yet','Partage HTTPS non vérifié'],release_mismatch:['Pilot release is incompatible','Version du pilote incompatible'],directory_unavailable:['Installation directory unavailable','Annuaire d’installation indisponible'],login_unavailable:['The real sign-in page is unavailable','La page de connexion est indisponible']};
 return Object.hasOwn(messages,reason)?tr(...messages[reason]):tr('Service not verified · please retry','Service non vérifié · réessayez');
}
function render(){
 document.documentElement.lang=fr?'fr':'en';
 const texts={'nav-home':['Home','Accueil'],'nav-apps':['Customer app','Application client'],road:['Road','Route'],air:['Air','Air'],rail:['Train','Train'],water:['Water','Eau'],'service-label':['Choose service','Choisir le service'],'access-title':['Customer sign-in','Connexion client'],'access-description':['Sign in or create your customer account from anywhere in the world.','Connectez-vous ou créez votre compte client depuis le monde entier.'],'username-label':['Username','Identifiant'],'password-label':['Password','Mot de passe'],'login-submit':['Sign in','Se connecter'],'copy-site':['Copy welcome link','Copier le lien d’accueil'],'share-site':['Share website','Partager le site'],signin:['Open customer sign-in page','Ouvrir la connexion client'],'customer-signup':['Create customer account','Créer un compte client'],'browse-apps':['Customer app and installation options','Application client et installation'],language:['Français','English'],eyebrow:['CONGO TRAFFIC','CONGO TRAFFIC'],title:['Welcome to Congo Traffic','Bienvenue sur Congo Traffic'],sub:['Choose your transport service and access it with one customer account.','Choisissez votre service de transport avec un seul compte client.'],provinces:['DRC provinces','Provinces de la RDC'],'global-access':['Global','Mondial'],'apps-count':['Customer access','Accès client'],retry:['Refresh','Actualiser'],'directory-title':['Customer application','Application client'],pilot:['Test environment · fictional records only','Environnement de test · données fictives seulement'],'install-title':['Install on your device','Installer sur votre appareil'],android:['Open your application in Chrome. Use Install app or Add to Home screen.','Ouvrez votre application dans Chrome. Utilisez Installer ou Ajouter à l’écran d’accueil.'],apple:['Open in Safari. Share → Add to Home Screen.','Ouvrez dans Safari. Partager → Sur l’écran d’accueil.'],desktop:['Use the install option in a supported browser.','Utilisez l’option d’installation dans un navigateur compatible.'],'install-help':['Install the public customer app on supported phones and computers. Sign-in and signup require an internet connection and the verified server.','Installez l’application client publique sur les appareils compatibles. La connexion et l’inscription nécessitent Internet et le serveur vérifié.'],'install-main':['Install Congo Traffic','Installer Congo Traffic'],'install-android':['Install on Android','Installer sur Android'],'install-apple':['Install on Apple','Installer sur Apple'],'install-desktop':['Install on laptop','Installer sur ordinateur'],footer:['Public customer portal · Credentials submitted only to the verified backend','Portail client public · Identifiants transmis uniquement au serveur vérifié']};
 for(const [id,t] of Object.entries(texts))$(id).textContent=t[fr?1:0];
 const sel=$('service-select');sel.replaceChildren(...services.map(([key,en,f])=>{const opt=document.createElement('option');opt.value=key;opt.textContent=tr(en,f);return opt}));sel.value=selected;
 for(const [key,,,id] of services)$(id).setAttribute('aria-pressed',String(selected===key));
 $('status').textContent=checking?tr('Checking service availability…','Vérification du service…'):ready?tr('Connected · verified pilot available','Connecté · pilote vérifié disponible'):failureText();
 $('dot').className=checking?'':ready?'ready':'offline';
 $('retry').disabled=checking;
 renderAccess();
 const grid=$('grid');grid.replaceChildren();
 for(const [,en,f,path] of apps){
  const card=document.createElement('article');card.className='app';const h=document.createElement('h3');h.textContent=tr(en,f);card.append(h);
  const buttons=document.createElement('div');buttons.className='buttons';
  const a=document.createElement('a');a.className='action primary';a.textContent=tr('Open customer app','Ouvrir l’application client');
  a.href=ready?BASE+portalPath():publicLink()+'#welcome';a.rel='noopener';
  const copy=document.createElement('button');copy.textContent=tr('Copy link','Copier le lien');copy.onclick=async()=>{try{await navigator.clipboard.writeText(publicLink());copy.textContent=tr('Copied','Copié')}catch{window.prompt(tr('Copy link','Copier le lien'),publicLink())}};
  const share=document.createElement('button');share.textContent=tr('Share','Partager');share.onclick=async()=>{try{if(navigator.share)await navigator.share({title:tr(en,f),url:publicLink()});else window.open('https://wa.me/?text='+encodeURIComponent(publicLink()),'_blank','noopener,noreferrer')}catch{}};
  buttons.append(a,copy,share);card.append(buttons);grid.append(card);
 }
 if(!grid.children.length){const p=document.createElement('p');p.textContent=tr('No matching applications.','Aucune application correspondante.');grid.append(p)}
}
function setAccessLink(id,path){
 const a=$(id);
 if(ready){a.href=BASE+path;a.rel='noopener';a.removeAttribute('aria-disabled');a.removeAttribute('tabindex')}
 else{a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.setAttribute('tabindex','-1')}
}
function renderAccess(){
 setAccessLink('signin',portalPath());
 setAccessLink('customer-signup',portalPath('signup'));
 for(const id of ['login-user','login-password','login-submit'])$(id).disabled=!ready;
 $('form-lang').value=fr?'fr':'en';
 if(!ready)$('login-password').value='';
 $('access-note').textContent=ready?tr('Your password is sent only to the verified Congo Traffic server, not Netlify.','Votre mot de passe est transmis uniquement au serveur Congo Traffic vérifié, pas à Netlify.'):tr('Backend not connected yet. Sign-in and registration require the verified server.','Serveur non connecté. Connexion et inscription nécessitent un serveur vérifié.');
}
async function check(){
 if(checking)return;checking=true;reason='';render();
 try{const response=await fetch('/api/status',{cache:'no-store',credentials:'omit',signal:typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout==='function'?AbortSignal.timeout(12000):undefined});if(!response.headers.get('content-type')?.includes('application/json')){ready=false;reason='status_unavailable'}else{const x=await response.json();ready=response.ok&&x.ready===true&&x.base===BASE&&x.mode==='isolated_public_pilot'&&x.release==='R089';reason=typeof x.reason==='string'?x.reason:''}}catch{ready=false;reason='origin_unavailable'}
 checking=false;render();
}
$('welcome-login').onsubmit=e=>{if(!ready)e.preventDefault()};
$('copy-site').onclick=async()=>{try{await navigator.clipboard.writeText(publicLink());$('copy-site').textContent=tr('Copied','Copié')}catch{window.prompt(tr('Copy link','Copier le lien'),publicLink())}};
$('share-site').onclick=async()=>{try{if(navigator.share)await navigator.share({title:'Congo Traffic',url:publicLink()});else window.open('https://wa.me/?text='+encodeURIComponent(publicLink()),'_blank','noopener,noreferrer')}catch{}};
function chooseService(key){if(!services.some(x=>x[0]===key))return;selected=key;render();if(typeof history!=='undefined'&&typeof location!=='undefined'){const url=new URL(location.href);url.searchParams.set('service',selected);history.replaceState(null,'',url.href)}}
for(const [key,,,id] of services)$(id).onclick=()=>chooseService(key);
$('service-select').onchange=()=>chooseService($('service-select').value);
function installHelp(platform){
 const apple=tr('On iPhone or iPad, open this page in Safari, tap Share, then Add to Home Screen. On Mac, use Safari Add to Dock if available.','Sur iPhone ou iPad, ouvrez cette page dans Safari, touchez Partager, puis Sur l’écran d’accueil. Sur Mac, utilisez Ajouter au Dock si disponible.');
 const android=tr('Open this page in Chrome, then use the browser menu → Install app or Add to Home screen.','Ouvrez cette page dans Chrome, puis le menu → Installer ou Ajouter à l’écran d’accueil.');
 const desktop=tr('Open in Chrome or Edge and choose Install Congo Traffic in the address bar or browser menu. On supported Safari versions use Add to Dock.','Ouvrez dans Chrome ou Edge et choisissez Installer Congo Traffic dans la barre d’adresse ou le menu. Dans Safari compatible, utilisez Ajouter au Dock.');
 return platform==='apple'?apple:platform==='android'?android:platform==='desktop'?desktop:tr('Choose Android, Apple or laptop below for your browser’s installation steps.','Choisissez Android, Apple ou ordinateur ci-dessous pour les étapes de votre navigateur.');
}
async function install(platform='auto'){
 const status=$('install-status');
 if((typeof window.matchMedia==='function'&&window.matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true){status.textContent=tr('Congo Traffic is already open as an installed app.','Congo Traffic est déjà ouvert comme application installée.');return;}
 if(installPrompt&&platform!=='apple'){
  const prompt=installPrompt;installPrompt=null;try{await prompt.prompt();const choice=await prompt.userChoice;status.textContent=choice?.outcome==='accepted'?tr('Installation accepted. Open Congo Traffic from your device.','Installation acceptée. Ouvrez Congo Traffic depuis votre appareil.'):installHelp(platform)}catch{status.textContent=installHelp(platform)}
 }else status.textContent=installHelp(platform);
 status.scrollIntoView?.({block:'nearest',behavior:'smooth'});
}
window.addEventListener?.('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event});
window.addEventListener?.('appinstalled',()=>{$('install-status').textContent=tr('Congo Traffic installed.','Congo Traffic installé.');installPrompt=null;});
$('install-main').onclick=()=>install();
$('install-android').onclick=()=>install('android');$('install-apple').onclick=()=>install('apple');$('install-desktop').onclick=()=>install('desktop');
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>{});
$('language').onclick=()=>{fr=!fr;render()};$('retry').onclick=check;check();setInterval(check,60000);
