import {read} from '../../src/status.js';
const HOST='traffic.paradoxgraphicdesign.store';
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
export async function contactResponse(request,fetcher=fetch,pin=process.env.CT_EXPECTED_PILOT_ID){
 if(request.method!=='GET')return new Response('Method not allowed',{status:405,headers:{...headers,Allow:'GET'}});
 const unavailable=()=>Response.json({}, {status:503,headers});
 if(!/^[a-f0-9]{32}$/.test(pin||''))return unavailable();
 try{
  const p=JSON.parse(await read(fetcher,'/r043/distribution-probe.json',4096));
  if(p.pilot_id!==pin||p.host!==HOST||p.extension!=='R067'||p.backend_ready!==true||p.isolated_pilot!==true||p.production_enabled!==false)return unavailable();
  const x=JSON.parse(await read(fetcher,'/api/public/contact',4096));
  const values={};for(const [k,limit] of Object.entries({email:254,phone:30,address:500,website:240,hours:150})){if(typeof x[k]!=='string'||x[k].length>limit||/[\u0000-\u0009\u000b-\u001f\u007f]/.test(x[k]))return unavailable();values[k]=x[k]}
  return Response.json(values,{headers});
 }catch{return unavailable()}
}
export default request=>contactResponse(request);
export const config={path:'/api/contact'};
