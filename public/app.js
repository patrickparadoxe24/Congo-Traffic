'use strict';
const SITE='https://congo-traffic.netlify.app/';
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
const accessPaths={agent:'/r043/?entry=agent',police:'/r043/?entry=police',province:'/r043/?entry=province',national:'/r043/?entry=province&app=national',customer:'/r043/citizen.html'};
const $=id=>document.getElementById(id);let fr=false,ready=false,checking=false,reason='';
const tr=(en,f)=>fr?f:en;
function failureText(){
 const messages={status_unavailable:['Connection check unavailable · retry after deployment','Vérification de connexion indisponible · réessayez après le déploiement'],origin_unavailable:['Pilot server unreachable · check connection or retry','Serveur pilote inaccessible · vérifiez la connexion'],identity_unverified:['Pilot identity not verified','Identité du pilote non vérifiée'],https_unverified:['HTTPS sharing is not verified yet','Partage HTTPS non vérifié'],release_mismatch:['Pilot release is incompatible','Version du pilote incompatible'],directory_unavailable:['Installation directory unavailable','Annuaire d’installation indisponible'],login_unavailable:['The real sign-in page is unavailable','La page de connexion est indisponible']};
 return Object.hasOwn(messages,reason)?tr(...messages[reason]):tr('Service not verified · please retry','Service non vérifié · réessayez');
}
function render(){
 document.documentElement.lang=fr?'fr':'en';
 const texts={'nav-home':['Home','Accueil'],'nav-apps':['Applications','Applications'],road:['Road','Route'],air:['Air','Air'],rail:['Rail','Rail'],water:['Water','Eau'],'access-title':['Sign in to your account','Connectez-vous à votre compte'],'access-description':['Choose your workspace and enter your username and password.','Choisissez votre espace et saisissez votre identifiant et mot de passe.'],'workspace-label':['Account / workspace','Compte / espace de travail'],'opt-agent':['Transport agent','Agent de transport'],'opt-police':['Traffic police','Police routière'],'opt-province':['Provincial management','Gestion provinciale'],'opt-national':['National management','Gestion nationale'],'opt-customer':['Customer / company','Client / entreprise'],'username-label':['Username','Identifiant'],'password-label':['Password','Mot de passe'],'login-submit':['Sign in','Se connecter'],'copy-site':['Copy welcome link','Copier le lien d’accueil'],'share-site':['Share website','Partager le site'],signin:['Open connected sign-in page','Ouvrir la page de connexion'],'staff-signup':['Staff / police signup','Inscription agent / police'],'customer-signup':['Create customer account','Créer un compte client'],'browse-apps':['Browse all applications and installation options','Voir les applications et les options d’installation'],language:['Français','English'],eyebrow:['CONGO TRAFFIC','CONGO TRAFFIC'],title:['Welcome to Congo Traffic','Bienvenue sur Congo Traffic'],sub:['Your central workspace for road, air, rail and water transport services.','Votre espace central pour les transports routier, aérien, ferroviaire et fluvial.'],provinces:['DRC provinces','Provinces de la RDC'],'apps-count':['Applications and signups','Applications et inscriptions'],retry:['Refresh','Actualiser'],'directory-title':['Applications','Applications'],pilot:['Test environment · fictional records only','Environnement de test · données fictives seulement'],'search-label':['Search applications','Rechercher une application'],'install-title':['Install on your device','Installer sur votre appareil'],android:['Open your application in Chrome. Use Install app or Add to Home screen.','Ouvrez votre application dans Chrome. Utilisez Installer ou Ajouter à l’écran d’accueil.'],apple:['Open in Safari. Share → Add to Home Screen.','Ouvrez dans Safari. Partager → Sur l’écran d’accueil.'],desktop:['Use the install option in a supported browser.','Utilisez l’option d’installation dans un navigateur compatible.'],'install-help':['Installation becomes available from the connected application. Use your approved account. These are web apps, not native store packages.','Installez depuis l’application connectée. Utilisez votre compte approuvé. Ce sont des applications web, pas des applications natives.'],footer:['Public portal · Credentials submitted only to the verified backend','Portail public · Identifiants transmis uniquement au serveur vérifié']};
 for(const [id,t] of Object.entries(texts))$(id).textContent=t[fr?1:0];
 $('status').textContent=checking?tr('Checking service availability…','Vérification du service…'):ready?tr('Connected · verified pilot available','Connecté · pilote vérifié disponible'):failureText();
 $('dot').className=checking?'':ready?'ready':'offline';
 $('retry').disabled=checking;
 renderAccess();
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
function setAccessLink(id,path){
 const a=$(id);
 if(ready){a.href=BASE+path;a.rel='noopener';a.removeAttribute('aria-disabled');a.removeAttribute('tabindex')}
 else{a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.setAttribute('tabindex','-1')}
}
function renderAccess(){
 const w=$('workspace').value;
 setAccessLink('signin',Object.hasOwn(accessPaths,w)?accessPaths[w]:accessPaths.agent);
 setAccessLink('staff-signup','/r043/signup.html');
 setAccessLink('customer-signup','/r043/citizen.html?view=signup');
 for(const id of ['login-user','login-password','login-submit'])$(id).disabled=!ready;
 $('form-lang').value=fr?'fr':'en';
 if(!ready)$('login-password').value='';
 $('access-note').textContent=ready?tr('Your password is sent only to the verified Congo Traffic server, not Netlify.','Votre mot de passe est transmis uniquement au serveur Congo Traffic vérifié, pas à Netlify.'):tr('Backend not connected yet. Sign-in and registration require the verified server.','Serveur non connecté. Connexion et inscription nécessitent un serveur vérifié.');
}
async function check(){
 if(checking)return;checking=true;ready=false;reason='';render();
 try{const response=await fetch('/api/status',{cache:'no-store',credentials:'omit',signal:typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout==='function'?AbortSignal.timeout(12000):undefined});if(!response.headers.get('content-type')?.includes('application/json')){reason='status_unavailable'}else{const x=await response.json();ready=response.ok&&x.ready===true&&x.base===BASE&&x.mode==='isolated_public_pilot'&&x.release==='R087';reason=typeof x.reason==='string'?x.reason:''}}catch{reason='origin_unavailable'}
 checking=false;render();
}
$('welcome-login').onsubmit=e=>{if(!ready)e.preventDefault()};
$('copy-site').onclick=async()=>{try{await navigator.clipboard.writeText(SITE);$('copy-site').textContent=tr('Copied','Copié')}catch{window.prompt(tr('Copy link','Copier le lien'),SITE)}};
$('share-site').onclick=async()=>{try{if(navigator.share)await navigator.share({title:'Congo Traffic',url:SITE});else window.open('https://wa.me/?text='+encodeURIComponent(SITE),'_blank','noopener,noreferrer')}catch{}};
$('workspace').onchange=renderAccess;$('language').onclick=()=>{fr=!fr;render()};$('search').oninput=render;$('retry').onclick=check;check();setInterval(check,60000);
