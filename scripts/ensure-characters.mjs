import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const hash=data=>createHash('sha256').update(data).digest('hex');
let current=false,manifest;
try {
  manifest=JSON.parse(await readFile('assets/characters/manifest.json','utf8'));
  current=manifest.bodySHA256===hash(await readFile('assets/characters/body.png'))&&manifest.designSHA256===hash(await readFile('src/character-design.js'));
  for(const item of Object.values(manifest.states))current=current&&item.sha256===hash(await readFile('assets/characters/'+item.file));
}catch{current=false}
if(!current){
  if(manifest?.status==='approved')throw new Error('Approved character assets differ from their source or manifest. Create an explicitly reviewed new version before regenerating.');
  const result=spawnSync(process.execPath,['scripts/export-characters.mjs'],{stdio:'inherit'});
  if(result.status!==0)process.exit(result.status||1);
}
