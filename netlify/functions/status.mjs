import { statusResponse } from '../../src/status.js';
// Require the operator to pin the hosted pilot ID before enabling the directory.
export default async function status(request) {
  if (request.method !== 'GET') return statusResponse(request);
  const pilotId=process.env.CT_EXPECTED_PILOT_ID;
  if(!/^[a-f0-9]{32}$/.test(pilotId||'')) return Response.json(
    {ready:false,mode:'isolated_public_pilot',reason:'identity_unverified'},
    {status:503,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Access-Control-Allow-Origin':'*'}});
  return statusResponse(request,fetch,pilotId,['R089','R091','R092','R093']);
}
export const config = { path: '/api/status' };
