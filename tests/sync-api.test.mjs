import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker,{hash} from '../worker/src/index.js';
function dbAdapter(db){return {
 prepare(query){return {bind(...args){const stmt=db.prepare(query);return {first:async()=>stmt.get(...args),all:async()=>({results:stmt.all(...args)}),run:async()=>({meta:{changes:Number(stmt.run(...args).changes)}})}}}},
 async batch(stmts){db.exec('BEGIN');try{const out=[];for(const s of stmts)out.push(await s.run());db.exec('COMMIT');return out}catch(e){db.exec('ROLLBACK');throw e}}
}}
test('synthetic pairing, expiry, auth, deduplication, user isolation and revocation',async()=>{
 const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('../worker/migrations/0001_sync.sql',import.meta.url),'utf8'));
 const a='a'.repeat(64),b='b'.repeat(64);db.prepare('INSERT INTO users VALUES(?,?)').run('a',await hash(a));db.prepare('INSERT INTO users VALUES(?,?)').run('b',await hash(b));
 const env={DB:dbAdapter(db),APP_ORIGIN:'http://127.0.0.1:4173',ALLOW_DEVICE:'false'};
 async function call(path,method='GET',data,token=a){const res=await worker.fetch(new Request('https://test.invalid'+path,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)}),env);return [res.status,await res.json()]}
 const [status,pair]=await call('/v1/pairing','POST');assert.equal(status,200);assert.match(pair.code,/^\d{6}$/);
 assert.equal((await call('/v1/pairing/claim','POST',{...pair,source:'device'}))[0],403);
 const [,device]=await call('/v1/pairing/claim','POST',{...pair,source:'simulator'});assert.match(device.deviceToken,/^[a-f0-9]{64}$/);
 assert.equal((await call('/v1/pairing/claim','POST',{...pair,source:'simulator'}))[0],400);
 const rows=[25,30,40].map((minutes,i)=>({sessionId:'s'+i,date:'2026-01-01T00:00:00Z',minutes}));
 for(const row of rows){assert.equal((await call('/v1/sessions','POST',row,device.deviceToken))[0],200);assert.equal((await call('/v1/sessions','POST',row,device.deviceToken))[1].duplicate,true)}
 assert.deepEqual((await call('/v1/summary'))[1],{minutes:95,count:3});
 assert.equal((await call('/v1/sessions'))[1].sessions.length,3);
 assert.deepEqual((await call('/v1/summary','GET',undefined,b))[1],{minutes:0,count:0});
 assert.deepEqual((await call('/v1/summary?source=device'))[1],{minutes:0,count:0});
 assert.equal((await call('/v1/sessions','POST',{...rows[0],minutes:26},device.deviceToken))[0],409);
 assert.equal((await call('/v1/devices/'+device.deviceId,'DELETE',undefined,b))[0],404);
 assert.equal((await call('/v1/devices/'+device.deviceId,'DELETE'))[0],200);
 assert.equal((await call('/v1/heartbeat','POST',undefined,device.deviceToken))[0],401);
 const [,expired]=await call('/v1/pairing','POST');db.prepare('UPDATE pairings SET expires_at=0 WHERE id=?').run(expired.pairingId);
 assert.equal((await call('/v1/pairing/claim','POST',{...expired,source:'simulator'}))[0],400);
 assert.equal((await call('/v1/sessions','GET',undefined,'bad'))[0],401);
 db.close();
});
