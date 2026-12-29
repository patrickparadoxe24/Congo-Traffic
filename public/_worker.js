const BASE='https://traffic.paradoxgraphicdesign.store';
const HOST='traffic.paradoxgraphicdesign.store';
export async function read(fetcher,path,limit=15000,prefix=false){
 const response=await fetcher(BASE+path,{method:'GET',redirect:'error',headers:{'Cache-Control':'no-store'},signal:AbortSignal.timeout(5000),cf:{cacheTtl:0}});
 if(!response.ok)throw new Error('upstream_unavailable');
 // Stream bounded responses even if the remote endpoint has no Content-Length.
 const reader=response.body?.getReader();if(!reader)throw new Error('invalid_response');
 const decoder=new TextDecoder();let bytes=0,raw='';
 try{for(;;){const {done,value}=await reader.read();if(done)break;if(bytes+value.byteLength>limit){if(!prefix)throw new Error('invalid_response');raw+=decoder.decode(value.subarray(0,limit-bytes),{stream:true});break}bytes+=value.byteLength;raw+=decoder.decode(value,{stream:true});if(prefix&&bytes===limit)break}raw+=decoder.decode()}finally{await reader.cancel().catch(()=>{})}
 return raw;
}
async function json(fetcher,path){return JSON.parse(await read(fetcher,path))}
export async function checkOrigin(fetcher=fetch,expectedPilotId=null){
 const failed=reason=>({ready:false,mode:'isolated_public_pilot',reason});
 let probe,status,release;
 try{[probe,status,release]=await Promise.all([json(fetcher,'/r043/distribution-probe.json'),json(fetcher,'/r043/distribution-status.json'),json(fetcher,'/r043/release.json')])}catch{return failed('origin_unavailable')}
 if((expectedPilotId!==null&&probe?.pilot_id!==expectedPilotId)||probe?.host!==HOST||probe.extension!=='R067'||!(/^[a-f0-9]{32}$/.test(probe.pilot_id||''))||probe.backend_ready!==true||probe.isolated_pilot!==true||probe.production_enabled!==false)return failed('identity_unverified');
 if(status?.base!==BASE||status.ready!==true||status.scope!=='isolated_public_pilot'||status.production_enabled!==false)return failed('https_unverified');
 if(release?.customer_revision!==80||release.official_issuance_enabled!==false||![undefined,81,82,83,84,85].includes(release.integration_revision))return failed('release_mismatch');
 if([88,89].includes(release.access_revision)){
  try{const [customer,manifest]=await Promise.all([read(fetcher,'/r043/citizen.html',128000),json(fetcher,'/r043/manifests/customer.webmanifest')]);
   if(!customer.includes('id="citizen-signin"')||!customer.includes('id="citizen-create"')||manifest?.start_url!=='/r043/citizen.html'||manifest.scope!=='/r043/'||manifest.display!=='standalone')return failed('login_unavailable');
  }catch{return failed('login_unavailable')}
  if(release.access_revision===89){
   try{const customer=await read(fetcher,'/r043/citizen.html',128000);if(!customer.includes('id="transport-service"')||(release.customer_profile_revision===91&&(!customer.includes('id="new-photo-file"')||!customer.includes('profile-details'))))return failed('login_unavailable')}catch{return failed('login_unavailable')}
  }
  return {ready:true,base:BASE,mode:'isolated_public_pilot',release:release.access_revision===89?(release.customer_profile_revision===91?(release.staff_access_revision===92?(release.dashboard_revision===93&&release.website_distribution_revision===93?'R093':'R092'):'R091'):'R089'):'R088'};
 }
 try{
  const [html,manifest]=await Promise.all([read(fetcher,'/r043/install.html',128000),json(fetcher,'/r043/manifests/directory.webmanifest')]);
  if(!html.includes('Congo Traffic')||!html.includes('/r043/manifests/directory.webmanifest')||manifest?.start_url!=='/r043/install.html'||manifest.scope!=='/r043/'||manifest.display!=='standalone')return failed('directory_unavailable');
 }catch{return failed('directory_unavailable')}
 try{
  const [login,options]=await Promise.all([read(fetcher,'/r043/?entry=agent',96000,true),json(fetcher,'/api/login/options')]);
  if(!login.includes('id="loginForm"')||!login.includes('id="username"')||!login.includes('id="password"')||typeof options?.trusted!=='boolean')return failed('login_unavailable');
 }catch{return failed('login_unavailable')}
 return {ready:true,base:BASE,mode:'isolated_public_pilot',release:release.access_revision===87?'R087':release.integration_revision===85?'R085':release.integration_revision===84?'R084':release.integration_revision===83?'R083':release.integration_revision===82?'R082':release.integration_revision===81?'R081':'R080'};
}
export async function statusResponse(request,fetcher=fetch,expectedPilotId=null,requiredRelease=null){
 if(request.method!=='GET')return new Response('Method not allowed',{status:405,headers:{Allow:'GET','Cache-Control':'no-store'}});
 let result=await checkOrigin(fetcher,expectedPilotId);
 if(result.ready&&requiredRelease&&!(Array.isArray(requiredRelease)?requiredRelease:[requiredRelease]).includes(result.release))result={ready:false,mode:'isolated_public_pilot',reason:'release_mismatch'};
 return Response.json(result,{status:result.ready?200:503,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Access-Control-Allow-Origin':'*'}});
}

export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname==='/api/status')return statusResponse(request);
 return env.ASSETS.fetch(request);
}};
