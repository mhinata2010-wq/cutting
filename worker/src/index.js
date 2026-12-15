const encoder = new TextEncoder();
export async function hash(value) {
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(value))),b=>b.toString(16).padStart(2,'0')).join('');
}
const token = () => Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
function code6() {
  let n; do {n=crypto.getRandomValues(new Uint32Array(1))[0]} while(n>=4294000000);
  return String(n%1000000).padStart(6,'0');
}
class HttpError extends Error {constructor(status,message){super(message);this.status=status}}
const fail=(s,m)=>{throw new HttpError(s,m)};
const sql=(env,q,...args)=>env.DB.prepare(q).bind(...args);
async function body(req) {
  if(!req.headers.get('content-type')?.startsWith('application/json'))fail(415,'JSON required');
  if(Number(req.headers.get('content-length'))>8192)fail(413,'Too large');
  const reader=req.body?.getReader(); if(!reader)fail(400,'JSON required');
  const chunks=[];let size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>8192){await reader.cancel();fail(413,'Too large')}chunks.push(value)}
  const data=new Uint8Array(size);let offset=0;for(const c of chunks){data.set(c,offset);offset+=c.length}
  try{const b=JSON.parse(new TextDecoder().decode(data));if(!b||Array.isArray(b)||typeof b!=='object')throw Error();return b}catch{fail(400,'Invalid JSON')}
}
async function auth(req,env,kind) {
  const match=/^Bearer ([a-f0-9]{64})$/.exec(req.headers.get('authorization')||'');
  if(!match)fail(401,'Authentication required');
  const digest=await hash(match[1]);
  const q=kind==='user'?'SELECT id FROM users WHERE token_hash=?':'SELECT id,user_id,source FROM devices WHERE token_hash=? AND revoked=0';
  const row=await sql(env,q,digest).first();
  if(!row)fail(401,'Invalid credential');return row;
}
const sourceOf=url=>{const s=url.searchParams.get('source')||'simulator';if(!['simulator','device'].includes(s))fail(400,'Invalid source');return s};
const nowISO=()=>new Date().toISOString();
async function handle(req,env) {
 const u=new URL(req.url),p=u.pathname,m=req.method;
 if(m==='GET'&&p==='/health')return {ok:true,deviceEnabled:env.ALLOW_DEVICE==='true'};
 if(m==='POST'&&p==='/v1/pairing/claim'){
   const b=await body(req);
   if(typeof b.pairingId!=='string'||!/^[a-f0-9]{64}$/.test(b.pairingId)||typeof b.code!=='string'||!/^\d{6}$/.test(b.code))fail(400,'Invalid pairing');
   const source=b.source==='device'?'device':b.source==='simulator'?'simulator':null;
   if(!source)fail(400,'Invalid source');
   if(source==='device'&&env.ALLOW_DEVICE!=='true')fail(403,'Device ingestion disabled');
   const id=crypto.randomUUID(),secret=token(),digest=await hash(secret),codeHash=await hash(b.pairingId+':'+b.code),now=Date.now();
   const [update]=await env.DB.batch([
     sql(env,'UPDATE pairings SET attempts=attempts+1, claimed_device=CASE WHEN code_hash=? THEN ? ELSE NULL END WHERE id=? AND expires_at>? AND attempts<5 AND claimed_device IS NULL',codeHash,id,b.pairingId,now),
     sql(env,'INSERT INTO devices(id,user_id,token_hash,source) SELECT ?,user_id,?,? FROM pairings WHERE id=? AND claimed_device=?',id,digest,source,b.pairingId,id)
   ]);
   if(!update.meta.changes||!await sql(env,'SELECT id FROM devices WHERE id=?',id).first())fail(400,'Pairing invalid, expired or exhausted');
   return {deviceId:id,deviceToken:secret,source};
 }
 if(m==='POST'&&(p==='/v1/sessions'||p==='/v1/heartbeat')){
   const d=await auth(req,env,'device');
   if(d.source==='device'&&env.ALLOW_DEVICE!=='true')fail(403,'Device ingestion disabled');
   const now=nowISO();
   if(p==='/v1/heartbeat'){await sql(env,'UPDATE devices SET last_seen=? WHERE id=? AND revoked=0',now,d.id).run();return {ok:true}}
   const b=await body(req);
   if(typeof b.sessionId!=='string'||!/^[A-Za-z0-9_-]{1,80}$/.test(b.sessionId)||typeof b.date!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/.test(b.date)||!Number.isFinite(Date.parse(b.date))||Date.parse(b.date)>Date.now()+300000||!Number.isInteger(b.minutes)||b.minutes<1||b.minutes>120)fail(400,'Invalid session');
   const date=new Date(b.date).toISOString();
   const [insert]=await env.DB.batch([
      sql(env,'INSERT INTO activity_sessions(device_id,session_id,date,minutes) SELECT id,?,?,? FROM devices WHERE id=? AND revoked=0 ON CONFLICT(device_id,session_id) DO NOTHING',b.sessionId,date,b.minutes,d.id),
      sql(env,'UPDATE devices SET last_seen=?,last_sync=? WHERE id=? AND revoked=0 AND EXISTS(SELECT 1 FROM activity_sessions WHERE device_id=? AND session_id=? AND date=? AND minutes=?)',now,now,d.id,d.id,b.sessionId,date,b.minutes)
   ]);
   const stored=await sql(env,'SELECT date,minutes FROM activity_sessions WHERE device_id=? AND session_id=?',d.id,b.sessionId).first();
   if(!stored||stored.date!==date||stored.minutes!==b.minutes)fail(409,'Conflicting session');
   return {ok:true,duplicate:!insert.meta.changes};
 }
 const user=await auth(req,env,'user');
 if(m==='POST'&&p==='/v1/pairing'){
    const id=token(),code=code6(),expiresAt=Date.now()+300000;
    await env.DB.batch([sql(env,'DELETE FROM pairings WHERE user_id=? AND (claimed_device IS NOT NULL OR expires_at<=?)',user.id,Date.now()),sql(env,'DELETE FROM pairings WHERE user_id=? AND claimed_device IS NULL',user.id),sql(env,'INSERT INTO pairings(id,user_id,code_hash,expires_at) VALUES(?,?,?,?)',id,user.id,await hash(id+':'+code),expiresAt)]);
    return {pairingId:id,code,expiresAt};
 }
 if(m==='GET'&&p==='/v1/devices'){
    const {results}=await sql(env,'SELECT id,source,last_seen,last_sync FROM devices WHERE user_id=? AND revoked=0 ORDER BY id',user.id).all();
    return {devices:results.map(d=>({...d,online:!!d.last_seen&&Date.now()-Date.parse(d.last_seen)<180000}))};
 }
 if(m==='DELETE'&&p.startsWith('/v1/devices/')){
    const result=await sql(env,'UPDATE devices SET revoked=1 WHERE id=? AND user_id=? AND revoked=0',p.slice(12),user.id).run();
    if(!result.meta.changes)fail(404,'Device not found');return {ok:true};
 }
 if(m==='GET'&&(p==='/v1/sessions'||p==='/v1/summary')){
    const source=sourceOf(u);
    if(p==='/v1/summary')return await sql(env,'SELECT COALESCE(SUM(s.minutes),0) AS minutes,COUNT(*) AS count FROM activity_sessions s JOIN devices d ON d.id=s.device_id WHERE d.user_id=? AND d.source=?',user.id,source).first();
    const offset=Number(u.searchParams.get('offset')||0);if(!Number.isSafeInteger(offset)||offset<0||offset>1000000)fail(400,'Invalid offset');
    const {results}=await sql(env,'SELECT s.device_id,s.session_id,s.date,s.minutes FROM activity_sessions s JOIN devices d ON d.id=s.device_id WHERE d.user_id=? AND d.source=? ORDER BY s.date DESC,s.device_id,s.session_id LIMIT 100 OFFSET ?',user.id,source,offset).all();
    return {sessions:results.map(s=>({id:s.device_id+':'+s.session_id,date:s.date,minutes:s.minutes,source})),nextOffset:results.length===100?offset+100:null};
 }
 fail(404,'Not found');
}
export default {async fetch(req,env){
 const origin=req.headers.get('origin'),allowed=!!origin&&origin===env.APP_ORIGIN;
 const headers={'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'};
 if(allowed)Object.assign(headers,{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'GET, POST, DELETE, OPTIONS'});
 if(origin&&!allowed)return new Response(JSON.stringify({error:'Origin not allowed'}),{status:403,headers});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 try{return new Response(JSON.stringify(await handle(req,env)),{headers})}catch(e){return new Response(JSON.stringify({error:e instanceof HttpError?e.message:'Internal error'}),{status:e instanceof HttpError?e.status:500,headers})}
}};
