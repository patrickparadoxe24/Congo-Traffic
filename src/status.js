const BASE='https://traffic.paradoxgraphicdesign.store';
const HOST='traffic.paradoxgraphicdesign.store';
async function json(fetcher,path){
 const result=await fetcher(BASE+path,{method:'GET',redirect:'error',headers:{'Accept':'application/json','Cache-Control':'no-store'},signal:AbortSignal.timeout(5000),cf:{cacheTtl:0}});
 if(!result.ok)throw new Error('origin unavailable');
 const raw=await result.text();if(raw.length>15000)throw new Error('unexpected response');return JSON.parse(raw);
}
export async function checkOrigin(fetcher=fetch){
 try{
  const [probe,status,release]=await Promise.all([json(fetcher,'/r043/distribution-probe.json'),json(fetcher,'/r043/distribution-status.json'),json(fetcher,'/r043/release.json')]);
  if(probe.host!==HOST||probe.extension!=='R067'||!(/^[a-f0-9]{32}$/.test(probe.pilot_id||''))||probe.backend_ready!==true||probe.isolated_pilot!==true||probe.production_enabled!==false||status.base!==BASE||status.ready!==true||status.scope!=='isolated_public_pilot'||status.production_enabled!==false||release.customer_revision!==80||release.official_issuance_enabled!==false)throw new Error('origin not verified');
  return {ready:true,base:BASE,mode:'isolated_public_pilot',release:release.integration_revision===81?'R081':'R080'};
 }catch{return {ready:false,mode:'isolated_public_pilot'}}
}
export async function statusResponse(request,fetcher=fetch){
 if(request.method!=='GET')return new Response('Method not allowed',{status:405,headers:{Allow:'GET','Cache-Control':'no-store'}});
 const result=await checkOrigin(fetcher);
 return Response.json(result,{status:result.ready?200:503,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'}});
}
