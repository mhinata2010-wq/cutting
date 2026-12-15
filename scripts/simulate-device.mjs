// Synthetic records only. Use a staging URL and a locally provisioned user token.
const base=process.env.CUTTING_API_URL||'http://127.0.0.1:8787';
if(!base.startsWith('https://')&&!/^http:\/\/127\.0\.0\.1(?::\d+)?$/.test(base))throw Error('Use HTTPS or local loopback');
const user=process.env.CUTTING_USER_TOKEN;
if(!/^[a-f0-9]{64}$/.test(user||''))throw Error('Set CUTTING_USER_TOKEN locally');
async function api(path,method='GET',data,credential=user){
 const res=await fetch(base+path,{method,headers:{Authorization:'Bearer '+credential,'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});
 if(!res.ok)throw Error(method+' '+path+' '+res.status);return res.json();
}
const pair=await api('/v1/pairing','POST');
const d=await api('/v1/pairing/claim','POST',{pairingId:pair.pairingId,code:pair.code,source:'simulator'});
const records=[25,30,40].map((minutes,i)=>({sessionId:'synthetic-'+i,date:new Date(Date.now()-(i+1)*86400000).toISOString(),minutes}));
for(const b of records)await api('/v1/sessions','POST',b,d.deviceToken);
for(const b of records){const result=await api('/v1/sessions','POST',b,d.deviceToken);if(!result.duplicate)throw Error('Duplicate not detected')}
const total=await api('/v1/summary?source=simulator');
console.log('Synthetic sync verified for this device: 3 records / 95 minutes. Account total:',total);
