import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {Resvg} from '@resvg/resvg-js';
import sharp from 'sharp';
import {CHARACTER_STATES,CHARACTER_DESIGNS,characterSVG} from '../src/character-design.js';
function sameVisibleRGBA(a,b){if(a.length!==b.length)return false;for(let i=0;i<a.length;i+=4){if(a[i+3]!==b[i+3])return false;if(a[i+3]>0&&(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]))return false;}return true}
const directory='assets/characters';
await mkdir(directory,{recursive:true});
const body=await readFile(`${directory}/body.png`);
const dataUrl='data:image/png;base64,'+body.toString('base64');
await sharp(body).webp({lossless:true,effort:6}).toFile(`${directory}/body.webp`);
const source=await sharp(body).ensureAlpha().raw().toBuffer();
const decoded=await sharp(`${directory}/body.webp`).ensureAlpha().raw().toBuffer();
if(!sameVisibleRGBA(source,decoded))throw new Error('Lossless body conversion changed RGBA pixels');
const manifest={version:1,name:'こより',status:'original-design-proposal-awaiting-user-approval',dimensions:{width:1254,height:1254},designSHA256:createHash('sha256').update(await readFile('src/character-design.js')).digest('hex'),bodySHA256:createHash('sha256').update(body).digest('hex'),format:'lossless-webp-rgba',faceInk:'#3b326f',states:{}};
for(const state of CHARACTER_STATES){
  const svg=characterSVG(dataUrl,state);
  const png=new Resvg(svg,{fitTo:{mode:'original'}}).render().asPng();
  await sharp(png).webp({lossless:true,effort:6}).toFile(`${directory}/${state}.webp`);
  const original=await sharp(png).ensureAlpha().raw().toBuffer();
  const output=await sharp(`${directory}/${state}.webp`).ensureAlpha().raw().toBuffer();
  if(!sameVisibleRGBA(original,output))throw new Error(`Lossless export mismatch: ${state}`);
  const file=await readFile(`${directory}/${state}.webp`);
  manifest.states[state]={file:`${state}.webp`,label:CHARACTER_DESIGNS[state].label,sha256:createHash('sha256').update(file).digest('hex')};
}
await writeFile(`${directory}/manifest.json`,JSON.stringify(manifest,null,2)+'\n');
console.log('Exported eight 1254×1254 transparent lossless WebP states. Body and every export passed alpha and visible RGB equality checks.');
