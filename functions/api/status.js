import {statusResponse} from '../../src/status.js';
export function onRequest(context){return statusResponse(context.request)}
