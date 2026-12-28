'use strict';
const BASE='https://traffic.paradoxgraphicdesign.store';
const apps=[
 ['directory','All applications','Toutes les applications','/r043/install.html'],
 ['customer','Customer portal','Portail client','/r043/citizen.html'],
 ['signup','Agent / police signup','Inscription agent / police','/r043/signup.html'],
 ['agent','Transport agent','Agent de transport','/r043/?entry=agent'],
 ['police','Traffic police','Police routière','/r043/?entry=police'],
 ['province','Provincial management','Gestion provinciale','/r043/?entry=province'],
 ['management','Management workspace','Espace de gestion','/r043/'],
 ['vehicles','Vehicle registration','Immatriculation des véhicules','/r043/?app=road&panel=vehicles'],
 ...[['national','National management','Gestion nationale'],['road','Road transport','Transport routier'],['airport','Air transport','Transport aérien'],['railway','Rail transport','Transport ferroviaire'],['water','Water transport','Transport fluvial'],['inspection','Technical inspection','Contrôle technique'],['schools','Driving schools','Auto-écoles'],['business','Transport companies','Entreprises de transport'],['citizen','Citizen services','Services citoyens'],['finance','Finance and treasury','Finances et trésorerie'],['audit','Audit','Audit'],['freight','Freight and logistics','Fret et logistique'],['infrastructure','Infrastructure','Infrastructures'],['parking','Parking and tollgates','Stationnement et péages'],['hr','Human resources','Ressources humaines'],['support','Help centre','Centre assistance'],['system','System administration','Administration du système']].map(a=>[...a,'/r043/?app='+a[0]])
];
const $=id=>document.getElementById(id);let fr=false,ready=false,checking=false,reason='';
const tr=(en,f)=>fr?f:en;
function failureText(){
 const messages={status_unavailable:['Connection check unavailable · contact the administrator','Vérification de connexion indisponible · contactez l’administrateur'],origin_unavailable:['Pilot server unreachable · check connection or retry','Serveur pilote inaccessible · vérifiez la connexion'],identity_unverified:['Pilot identity not verified','Identité du pilote non vérifiée'],https_unverified:['HTTPS sharing is not verified yet','Partage HTTPS non vérifié'],release_mismatch:['Pilot release is incompatible','Version du pilote incompatible'],directory_unavailable:['Installation directory unavailable','Annuaire d’installation indisponible']};
 return Object.hasOwn(messages,reason)?tr(...messages[reason]):tr('Service not verified · please retry','Service non vérifié · réessayez');
}
function render(){
 document.documentElement.lang=fr?'fr':'en';
 const texts={language:['Français','English'],eyebrow:['APPLICATION DIRECTORY','ANNUAIRE DES APPLICATIONS'],title:['Your transport services, connected.','Vos services de transport, connectés.'],sub:['Access the central Congo Traffic pilot from your phone, tablet or computer.','Accédez au pilote central Congo Traffic depuis votre téléphone, tablette ou ordinateur.'],provinces:['DRC provinces','Provinces de la RDC'],'apps-count':['Applications and signups','Applications et inscriptions'],retry:['Refresh','Actualiser'],'directory-title':['Applications','Applications'],pilot:['Test environment · fictional records only','Environnement de test · données fictives seulement'],'search-label':['Search applications','Rechercher une application'],'install-title':['Install on your device','Installer sur votre appareil'],android:['Open your application in Chrome. Use Install app or Add to Home screen.','Ouvrez votre application dans Chrome. Utilisez Installer ou Ajouter à l’écran d’accueil.'],apple:['Open in Safari. Share → Add to Home Screen.','Ouvrez dans Safari. Partager → Sur l’écran d’accueil.'],desktop:['Use the install option in a supported browser.','Utilisez l’option d’installation dans un navigateur compatible.'],'install-help':['Installation becomes available from the connected application. Use your approved account. These are web apps, not native store packages.','Installez depuis l’application connectée. Utilisez votre compte approuvé. Ce sont des applications web, pas des applications natives.'],footer:['Public directory · No credentials or payments collected here','Annuaire public · Aucun identifiant ou paiement collecté ici']};
 for(const [id,t] of Object.entries(texts))$(id).textContent=t[fr?1:0];
 $('status').textContent=checking?tr('Checking service availability…','Vérification du service…'):ready?tr('Connected · verified pilot available','Connecté · pilote vérifié disponible'):failureText();
 $('dot').className=checking?'':ready?'ready':'offline';
 $('retry').disabled=checking;
 const q=$('search').value.toLowerCase().trim(),grid=$('grid');grid.replaceChildren();
 for(const [,en,f,path] of apps.filter(a=>a.join(' ').toLowerCase().includes(q))){
  const card=document.createElement('article');card.className='app';const h=document.createElement('h3');h.textContent=tr(en,f);card.append(h);
  const buttons=document.createElement('div');buttons.className='buttons';
  const a=document.createElement('a');a.className='action primary';a.textContent=tr('Open / install','Ouvrir / installer');
  if(ready){a.href=BASE+path;a.rel='noopener'}else{a.setAttribute('aria-disabled','true');a.tabIndex=-1}
  const copy=document.createElement('button');copy.disabled=!ready;copy.textContent=tr('Copy link','Copier le lien');copy.onclick=async()=>{try{await navigator.clipboard.writeText(BASE+path);copy.textContent=tr('Copied','Copié')}catch{window.prompt(tr('Copy link','Copier le lien'),BASE+path)}};
  const share=document.createElement('button');share.disabled=!ready;share.textContent=tr('Share','Partager');share.onclick=async()=>{try{if(navigator.share)await navigator.share({title:tr(en,f),url:BASE+path});else window.open('https://wa.me/?text='+encodeURIComponent(BASE+path),'_blank','noopener,noreferrer')}catch{}};
  buttons.append(a,copy,share);card.append(buttons);grid.append(card);
 }
 if(!grid.children.length){const p=document.createElement('p');p.textContent=tr('No matching applications.','Aucune application correspondante.');grid.append(p)}
}
async function check(){
 if(checking)return;checking=true;ready=false;reason='';render();
 try{const response=await fetch('/api/status',{cache:'no-store',credentials:'omit',signal:typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout==='function'?AbortSignal.timeout(12000):undefined});if(!response.headers.get('content-type')?.includes('application/json')){reason='status_unavailable'}else{const x=await response.json();ready=response.ok&&x.ready===true&&x.base===BASE&&x.mode==='isolated_public_pilot';reason=typeof x.reason==='string'?x.reason:''}}catch{reason='origin_unavailable'}
 checking=false;render();
}
$('language').onclick=()=>{fr=!fr;render()};$('search').oninput=render;$('retry').onclick=check;check();setInterval(check,60000);
