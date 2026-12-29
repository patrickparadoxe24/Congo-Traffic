'use strict';
const SITE='https://congo-traffic.netlify.app/';
const BASE='https://traffic.paradoxgraphicdesign.store';
const $=id=>document.getElementById(id);let fr=false,ready=false,checking=false,selected='road',installPrompt=null;
const services=[['road','Road','Route','road'],['water','Water','Eau','water'],['railway','Train','Train','rail'],['airport','Air','Air','air']];
if(typeof location!=='undefined'){const service=new URLSearchParams(location.search).get('service');if(services.some(x=>x[0]===service))selected=service;}
const publicLink=()=>SITE+'?service='+selected;
const portalPath=(view='login')=>'/r043/citizen.html?view='+view+'&service='+selected+'&lang='+(fr?'fr':'en');
const tr=(en,f)=>fr?f:en;
function render(){
 document.documentElement.lang=fr?'fr':'en';
 const texts={'nav-home':['Home','Accueil'],'nav-apps':['Support','Assistance'],road:['Road','Route'],air:['Air','Air'],rail:['Train','Train'],water:['Water','Eau'],'service-label':['Choose service','Choisir le service'],'access-title':['Customer sign-in','Connexion client'],'access-description':['Sign in or create your customer account from anywhere in the world.','Connectez-vous ou créez votre compte client depuis le monde entier.'],'username-label':['Username','Identifiant'],'password-label':['Password','Mot de passe'],'login-submit':['Sign in','Se connecter'],'copy-site':['Copy welcome link','Copier le lien d’accueil'],'share-site':['Share website','Partager le site'],signin:['Open customer sign-in page','Ouvrir la connexion client'],'customer-signup':['Create customer account','Créer un compte client'],'registration-title':['Create your Congo Traffic account','Créer votre compte Congo Traffic'],'registration-help':['Register with your chosen service, username, password, country and optional profile picture.','Inscrivez-vous avec le service choisi, un identifiant, un mot de passe, le pays et une photo de profil facultative.'],'registration-continue':['Continue to registration','Continuer vers l’inscription'],'registration-close':['Back','Retour'],'browse-apps':['Need help? Contact customer support','Besoin d’aide ? Contactez le service client'],language:['Français','English'],eyebrow:['CONGO TRAFFIC','CONGO TRAFFIC'],title:['Welcome to Congo Traffic','Bienvenue sur Congo Traffic'],sub:['Choose your transport service and access it with one customer account.','Choisissez votre service de transport avec un seul compte client.'],provinces:['DRC provinces','Provinces de la RDC'],'global-access':['Global','Mondial'],'apps-count':['Customer access','Accès client'],'install-main':['Install Congo Traffic','Installer Congo Traffic'],'install-android':['Android','Android'],'install-apple':['iPhone / iPad','iPhone / iPad'],'install-desktop':['Laptop','Ordinateur'],'preview-note':['Preview service · no real transactions.','Service de démonstration · aucune transaction réelle.'],'support-title':['Customer support','Assistance client'],'support-description':['Find contact details for help with your account or transport services.','Retrouvez les coordonnées pour votre compte ou vos services de transport.'],'support-help-title':['Need help installing the app?','Besoin d’aide pour installer l’application ?'],'support-help-text':['Select Install Congo Traffic for instructions for your device.','Sélectionnez Installer Congo Traffic pour les instructions de votre appareil.'],'help-install':['Installation options','Options d’installation'],'email-label':['Support email','E-mail assistance'],'address-label':['Official office address','Adresse officielle'],'website-label':['Website','Site web'],'phone-label':['Support telephone','Téléphone assistance'],'hours-label':['Support hours','Horaires assistance'],footer:['Customer services · Road, water, train and air','Services clients · Route, eau, train et air']};
 for(const [id,t] of Object.entries(texts))$(id).textContent=t[fr?1:0];
 const sel=$('service-select');sel.replaceChildren(...services.map(([key,en,f])=>{const opt=document.createElement('option');opt.value=key;opt.textContent=tr(en,f);return opt}));sel.value=selected;
 for(const [key,,,id] of services)$(id).setAttribute('aria-pressed',String(selected===key));
 renderAccess();renderContact();
}
let contact={};
function safeWebsite(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.search&&!u.hash&&u.hostname.includes('.')&&!/^[\d.]+$/.test(u.hostname)?u.href:''}catch{return ''}}
function link(id,label,href){const a=$(id);a.textContent=label;if(href){a.href=href;a.rel='noopener'}else a.removeAttribute('href')}
function renderContact(){
 const missing=tr('Not yet published','Non encore publié'), email=typeof contact.email==='string'&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(contact.email)?contact.email:'', phone=typeof contact.phone==='string'&&/^[+\d() -]{7,30}$/.test(contact.phone)?contact.phone:'', site=safeWebsite(contact.website)||SITE;
 link('contact-email',email||missing,email?'mailto:'+email:'');
 $('contact-address').textContent=typeof contact.address==='string'&&contact.address?contact.address:missing;
 link('contact-website',site.replace(/^https:\/\//,'').replace(/\/$/,''),site);
 $('contact-phone-row').hidden=!phone;link('contact-phone',phone,phone?'tel:'+phone.replace(/[^+\d]/g,''):'');
 const hours=typeof contact.hours==='string'?contact.hours:'';$('contact-hours-row').hidden=!hours;$('contact-hours').textContent=hours;
}
async function loadContact(){try{const res=await fetch('/api/contact',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)});contact=res.ok&&res.headers.get('content-type')?.includes('application/json')?await res.json():{};if(!contact||typeof contact!=='object')contact={}}catch{contact={}}renderContact()}
function setAccessLink(id,path){
 const a=$(id);
 if(ready){a.href=BASE+path;a.rel='noopener';a.removeAttribute('aria-disabled');a.removeAttribute('tabindex')}
 else{a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.setAttribute('tabindex','-1')}
}
function renderAccess(){
 setAccessLink('signin',portalPath());
 const signup=$('customer-signup');signup.href=ready?BASE+portalPath('signup'):'#registration-access';signup.removeAttribute('aria-disabled');signup.removeAttribute('tabindex');
 for(const id of ['login-user','login-password','login-submit'])$(id).disabled=!ready;
 $('form-lang').value=fr?'fr':'en';
 if(!ready)$('login-password').value='';
 $('access-note').textContent=ready?tr('Your password is sent only to the verified Congo Traffic server, not Netlify.','Votre mot de passe est transmis uniquement au serveur Congo Traffic vérifié, pas à Netlify.'):tr('Customer sign-in and registration are temporarily unavailable. Please check back soon.','La connexion et l’inscription sont temporairement indisponibles. Veuillez réessayer plus tard.');
}
async function check(){
 if(checking)return;checking=true;render();
 try{const response=await fetch('/api/status',{cache:'no-store',credentials:'omit',signal:typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout==='function'?AbortSignal.timeout(12000):undefined});if(!response.headers.get('content-type')?.includes('application/json')){ready=false}else{const x=await response.json();ready=response.ok&&x.ready===true&&x.base===BASE&&x.mode==='isolated_public_pilot'&&['R089','R091','R092','R093'].includes(x.release)}}catch{ready=false}
 checking=false;render();
}
$('welcome-login').onsubmit=e=>{if(!ready)e.preventDefault()};
function showRegistration(){
 $('registration-access').hidden=false;
 $('registration-state').textContent=ready?tr('Your selected service is ready. Continue to the secure registration page.','Votre service est disponible. Continuez vers la page d’inscription sécurisée.'):tr('The account server is not connected yet. Continue to check availability again. No account information is collected here.','Le serveur de comptes n’est pas encore connecté. Continuez pour vérifier de nouveau. Aucune donnée de compte n’est collectée ici.');
 $('registration-access').scrollIntoView?.({block:'nearest'});
}
$('customer-signup').onclick=e=>{if(ready)return;e?.preventDefault();showRegistration()};
$('registration-continue').onclick=async()=>{const btn=$('registration-continue');btn.disabled=true;$('registration-state').textContent=tr('Checking registration availability…','Vérification de la disponibilité…');try{await check();if(ready){if(typeof location!=='undefined')location.href=BASE+portalPath('signup');else showRegistration()}else showRegistration()}finally{btn.disabled=false}};
$('registration-close').onclick=()=>{$('registration-access').hidden=true};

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
  const prompt=installPrompt;installPrompt=null;status.textContent=tr('Opening your browser installation prompt…','Ouverture de la demande d’installation…');try{await prompt.prompt();const choice=await prompt.userChoice;status.textContent=choice?.outcome==='accepted'?tr('Installation accepted. Open Congo Traffic from your device.','Installation acceptée. Ouvrez Congo Traffic depuis votre appareil.'):installHelp(platform)}catch{status.textContent=installHelp(platform)}
 }else status.textContent=installHelp(platform);
 status.scrollIntoView?.({block:'nearest',behavior:'smooth'});
}
window.addEventListener?.('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event});
window.addEventListener?.('appinstalled',()=>{$('install-status').textContent=tr('Congo Traffic installed.','Congo Traffic installé.');installPrompt=null;});
function toggleInstall(force=false){const panel=$('install-options');panel.hidden=force?false:!panel.hidden;$('install-main').setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)$('install-status').textContent=installHelp('auto')}
$('install-main').onclick=()=>{if(installPrompt){toggleInstall(true);return install('auto')}toggleInstall()};$('help-install').onclick=()=>{toggleInstall(true);$('install-main').scrollIntoView?.({block:'center',behavior:'smooth'})};
$('install-android').onclick=()=>install('android');$('install-apple').onclick=()=>install('apple');$('install-desktop').onclick=()=>install('desktop');
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>{});
$('language').onclick=()=>{fr=!fr;render()};check();loadContact();setInterval(()=>{check();loadContact()},60000);window.addEventListener?.('focus',()=>{check();loadContact()});
