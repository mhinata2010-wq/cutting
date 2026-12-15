/** All public coordinates are approximate shared community areas, never homes. */
export const requests = [
  {id:1,name:'神山の共同農園',area:'神領',distance:200,type:'農園',reward:'季節の野菜セット',tag:'野菜のお礼',status:'open',beginner:true,position:[134.3502,33.9733],images:['photo-1500382017468-9049fed747ef','photo-1464226184884-fa280b87c399','photo-1472396961693-142e6e269027'],description:'共同農園のまわりを、みんなで気持ちのよい場所に。畑の周辺の草刈りをお手伝いいただける方を募集しています。'},
  {id:2,name:'鮎喰川の小さな広場',area:'神領',distance:450,type:'公園',reward:'地域のみなさんからのありがとう',tag:'地域活動',status:'open',beginner:true,position:[134.3591,33.9771],images:['photo-1441974231531-c6227db76b6e','photo-1470071459604-3b5ec3a7fe05','photo-1448375240586-882707db888b'],description:'地域の散歩道と広場を整える活動です。はじめての方にも、地域の管理者が道具と活動内容をご案内します。'},
  {id:3,name:'下分の里山ひろば',area:'下分',distance:2200,type:'里山',reward:'旬の採れたて野菜',tag:'野菜のお礼',status:'closed',beginner:false,position:[134.326,33.971],images:['photo-1472396961693-142e6e269027','photo-1500382017468-9049fed747ef','photo-1464226184884-fa280b87c399'],description:'季節の自然が楽しめる里山の遊歩道。今回の募集は終了しました。次回の活動は地域管理者からのお知らせをお待ちください。'}
];
export const initialFilters = () => ({query:'',category:'すべて',area:'神山町',filters:[],saved:[],sort:'near'});
export function filterRequests(data, state) {
  const query=state.query.trim().toLocaleLowerCase('ja');
  return data.filter(d =>
    (state.category==='すべて'||d.tag===state.category||d.type===state.category) &&
    (!query || `${d.name} ${d.area} 神山町 ${d.type} ${d.tag} ${d.reward}`.toLocaleLowerCase('ja').includes(query)) &&
    (state.area==='神山町'||state.area==='全国'||d.area===state.area) &&
    (!state.filters.includes('保存済み')||state.saved.includes(d.id)) &&
    (!state.filters.includes('徒歩圏内')||d.distance<=500) &&
    (!state.filters.includes('初心者歓迎')||d.beginner) &&
    (!state.filters.includes('募集中')||d.status==='open')
  ).sort((a,b)=>state.sort==='name'?a.name.localeCompare(b.name,'ja'):a.distance-b.distance);
}
export function mergeSessions(current, incoming) {
  const byId=new Map(current.map(s=>[s.id,s]));
  for(const s of incoming) {
    if(!s||typeof s.id!=='string'||typeof s.date!=='string'||!Number.isFinite(Date.parse(s.date))||!Number.isFinite(s.minutes)||s.minutes<=0||s.minutes>120||s.source!=='demo') throw new Error('デモ活動データの形式が正しくありません');
    if(!byId.has(s.id)) byId.set(s.id,{id:s.id,date:s.date,minutes:s.minutes,source:'demo',requestId:s.requestId});
  }
  return [...byId.values()].sort((a,b)=>b.date.localeCompare(a.date));
}
export function totals(sessions) {
  const minutes=sessions.reduce((sum,s)=>sum+s.minutes,0);
  return {minutes,points:minutes*10,hours:Math.floor(minutes/60),remainder:minutes%60};
}
export function demoSessions() {
  return [{id:'demo-kamiyama-20261215-a',date:'2026-12-15T09:00:00+09:00',minutes:25,source:'demo',requestId:1},
    {id:'demo-kamiyama-20261212-b',date:'2026-12-12T10:00:00+09:00',minutes:30,source:'demo',requestId:2},
    {id:'demo-kamiyama-20261209-c',date:'2026-12-09T09:30:00+09:00',minutes:40,source:'demo',requestId:1}];
}
export function activityBuckets(sessions, period, now=new Date()) {
  const parts=d=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
  const today=parts(now);
  const year=Number(today.slice(0,4)),month=Number(today.slice(5,7)),day=Number(today.slice(8,10));
  if(period==='日別')return Array.from({length:7},(_,i)=>({label:`${i+8}時`,minutes:sessions.filter(s=>parts(new Date(s.date))===today&&Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tokyo',hour:'2-digit',hour12:false}).format(new Date(s.date)))===i+8).reduce((sum,s)=>sum+s.minutes,0)}));
  if(period==='月別')return Array.from({length:6},(_,i)=>{const d=new Date(Date.UTC(year,month-6+i,1));const key=d.toISOString().slice(0,7);return {label:`${d.getUTCMonth()+1}月`,minutes:sessions.filter(s=>parts(new Date(s.date)).startsWith(key)).reduce((sum,s)=>sum+s.minutes,0)}});
  return Array.from({length:7},(_,i)=>{const d=new Date(Date.UTC(year,month-1,day-6+i));const key=d.toISOString().slice(0,10);return {label:`${d.getUTCMonth()+1}/${d.getUTCDate()}`,minutes:sessions.filter(s=>parts(new Date(s.date))===key).reduce((sum,s)=>sum+s.minutes,0)}});
}
