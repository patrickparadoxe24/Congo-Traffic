import {statusResponse} from './status.js';
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname==='/api/status')return statusResponse(request);
 return env.ASSETS.fetch(request);
}};
