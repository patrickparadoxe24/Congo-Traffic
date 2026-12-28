'use strict';
const SITE='https://congo-traffic.netlify.app/';
const BASE='https://traffic.paradoxgraphicdesign.store';
const apps=[['customer','Congo Traffic Customer','Congo Traffic Client','/r043/citizen.html']];
const $=id=>document.getElementById(id);let fr=false,ready=false,checking=false,reason='';
const tr=(en,f)=>fr?f:en;
function failureText(){
 const messages={status_unavailable:['Connection check unavailable · retry after deployment','Vérification de connexion indisponible · réessayez après le déploiement'],origin_unavailable:['Pilot server unreachable · check connection or retry','Serveur pilote inaccessible · vérifiez la connexion'],identity_unverified:['Pilot identity not verified','Identité du pilote non vérifiée'],https_unverified:['HTTPS sharing is not verified yet','Partage HTTPS non vérifié'],release_mismatch:['Pilot release is incompatible','Version du pilote incompatible'],directory_unavailable:['Installation directory unavailable','Annuaire d’installation indisponible'],login_unavailable:['The real sign-in page is unavailable','La page de connexion est indisponible']};
 return Object.hasOwn(messages,reason)?tr(...messages[reason]):tr('Service not verified · please retry','Service non vérifié · réessayez');
}
function render(){
 document.documentElement.lang=fr?'fr':'en';
 const texts={'nav-home':['Home','Accueil'],'nav-apps':['Customer app','Application client'],road:['Road','Route'],air:['Air','Air'],rail:['Rail','Rail'],water:['Water','Eau'],'access-title':['Customer sign-in','Connexion client'],'access-description':['Sign in or create your customer account from anywhere in the world.','Connectez-vous ou créez votre compte client depuis le monde entier.'],'username-label':['Username','Identifiant'],'password-label':['Password','Mot de passe'],'login-submit':['Sign in','Se connecter'],'copy-site':['Copy welcome link','Copier le lien d’accueil'],'share-site':['Share website','Partager le site'],signin:['Open customer sign-in page','Ouvrir la connexion client'],'customer-signup':['Create customer account','Créer un compte client'],'browse-apps':['Customer app and installation options','Application client et installation'],language:['Français','English'],eyebrow:['CONGO TRAFFIC','CONGO TRAFFIC'],title:['Welcome to Congo Traffic','Bienvenue sur Congo Traffic'],sub:['Your customer account for road, air, rail and water transport services.','Votre compte client pour les transports routier, aérien, ferroviaire et fluvial.'],provinces:['DRC provinces','Provinces de la RDC'],'global-access':['Global','Mondial'],'apps-count':['Customer access','Accès client'],retry:['Refresh','Actualiser'],'directory-title':['Customer application','Application client'],pilot:['Test environment · fictional records only','Environnement de test · données fictives seulement'],'install-title':['Install on your device','Installer sur votre appareil'],android:['Open your application in Chrome. Use Install app or Add to Home screen.','Ouvrez votre application dans Chrome. Utilisez Installer ou Ajouter à l’écran d’accueil.'],apple:['Open in Safari. Share → Add to Home Screen.','Ouvrez dans Safari. Partager → Sur l’écran d’accueil.'],desktop:['Use the install option in a supported browser.','Utilisez l’option d’installation dans un navigateur compatible.'],'install-help':['Installation becomes available from the connected application. Create your customer account and sign in immediately. These are web apps, not native store packages.','Installez depuis l’application connectée. Créez votre compte client et connectez-vous immédiatement. Ce sont des applications web, pas des applications natives.'],footer:['Public customer portal · Credentials submitted only to the verified backend','Portail client public · Identifiants transmis uniquement au serveur vérifié']};
 for(const [id,t] of Object.entries(texts))$(id).textContent=t[fr?1:0];
 $('status').textContent=checking?tr('Checking service availability…','Vérification du service…'):ready?tr('Connected · verified pilot available','Connecté · pilote vérifié disponible'):failureText();
 $('dot').className=checking?'':ready?'ready':'offline';
 $('retry').disabled=checking;
 renderAccess();
 const grid=$('grid');grid.replaceChildren();
 for(const [,en,f,path] of apps){
  const card=document.createElement('article');card.className='app';const h=document.createElement('h3');h.textContent=tr(en,f);card.append(h);
  const buttons=document.createElement('div');buttons.className='buttons';
  const a=document.createElement('a');a.className='action primary';a.textContent=tr('Open / install','Ouvrir / installer');
  if(ready){a.href=BASE+path;a.rel='noopener'}else{a.setAttribute('aria-disabled','true');a.tabIndex=-1}
  const copy=document.createElement('button');copy.textContent=tr('Copy link','Copier le lien');copy.onclick=async()=>{try{await navigator.clipboard.writeText(ready?BASE+path:SITE);copy.textContent=tr('Copied','Copié')}catch{window.prompt(tr('Copy link','Copier le lien'),ready?BASE+path:SITE)}};
  const share=document.createElement('button');share.textContent=tr('Share','Partager');share.onclick=async()=>{try{if(navigator.share)await navigator.share({title:tr(en,f),url:ready?BASE+path:SITE});else window.open('https://wa.me/?text='+encodeURIComponent(ready?BASE+path:SITE),'_blank','noopener,noreferrer')}catch{}};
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
 setAccessLink('signin','/r043/citizen.html');
 setAccessLink('customer-signup','/r043/citizen.html?view=signup');
 for(const id of ['login-user','login-password','login-submit'])$(id).disabled=!ready;
 $('form-lang').value=fr?'fr':'en';
 if(!ready)$('login-password').value='';
 $('access-note').textContent=ready?tr('Your password is sent only to the verified Congo Traffic server, not Netlify.','Votre mot de passe est transmis uniquement au serveur Congo Traffic vérifié, pas à Netlify.'):tr('Backend not connected yet. Sign-in and registration require the verified server.','Serveur non connecté. Connexion et inscription nécessitent un serveur vérifié.');
}
async function check(){
 if(checking)return;checking=true;ready=false;reason='';render();
 try{const response=await fetch('/api/status',{cache:'no-store',credentials:'omit',signal:typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout==='function'?AbortSignal.timeout(12000):undefined});if(!response.headers.get('content-type')?.includes('application/json')){reason='status_unavailable'}else{const x=await response.json();ready=response.ok&&x.ready===true&&x.base===BASE&&x.mode==='isolated_public_pilot'&&x.release==='R088';reason=typeof x.reason==='string'?x.reason:''}}catch{reason='origin_unavailable'}
 checking=false;render();
}
$('welcome-login').onsubmit=e=>{if(!ready)e.preventDefault()};
$('copy-site').onclick=async()=>{try{await navigator.clipboard.writeText(SITE);$('copy-site').textContent=tr('Copied','Copié')}catch{window.prompt(tr('Copy link','Copier le lien'),SITE)}};
$('share-site').onclick=async()=>{try{if(navigator.share)await navigator.share({title:'Congo Traffic',url:SITE});else window.open('https://wa.me/?text='+encodeURIComponent(SITE),'_blank','noopener,noreferrer')}catch{}};
$('language').onclick=()=>{fr=!fr;render()};$('retry').onclick=check;check();setInterval(check,60000);
