import {apiBase} from './sync-config.js';
export {apiBase};
export async function cloudRequest(path,token,method='GET'){
 if(!apiBase)throw Error('API not configured');
 const r=await fetch(apiBase+path,{method,headers:{Authorization:'Bearer '+token},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw Error('API request failed');return r.json();
}
export async function cloudSessions(token){
 const rows=[];let offset=0;
 for(let page=0;page<100;page++){const data=await cloudRequest('/v1/sessions?source=simulator&offset='+offset,token);if(!Array.isArray(data.sessions))throw Error('Invalid API response');
 for(const s of data.sessions){if(s.source!=='simulator'||typeof s.id!=='string'||!/^[a-f0-9-]+:[A-Za-z0-9_-]+$/.test(s.id)||!Number.isFinite(Date.parse(s.date))||!Number.isInteger(s.minutes)||s.minutes<1||s.minutes>120)throw Error('Invalid session');rows.push(s)}
 if(data.nextOffset===null)return [...new Map(rows.map(s=>[s.id,s])).values()];if(data.nextOffset!==offset+100)throw Error('Invalid pagination');offset=data.nextOffset}
 throw Error('Too many records');
}
