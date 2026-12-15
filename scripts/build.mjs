import {mkdir,copyFile,cp,writeFile} from 'node:fs/promises';
await import('./ensure-characters.mjs');
await mkdir('dist/vendor',{recursive:true});
await copyFile('index.html','dist/index.html');
for(const name of ['app.js','map.js','model.js','styles.css','character.js','character-state.js','character-design.js','character-review.js','adobe-fonts.js','sync-api.js'])await copyFile(`src/${name}`,`dist/${name}`);
for(const name of ['maplibre-gl.js','maplibre-gl.css'])await copyFile(`node_modules/maplibre-gl/dist/${name}`,`dist/vendor/${name}`);
await copyFile('node_modules/maplibre-gl/LICENSE.txt','dist/vendor/maplibre-LICENSE.txt');
console.log('Built dist/ with locally bundled MapLibre. No API key or external CDN script required.');

await cp('assets/characters','dist/assets/characters',{recursive:true});

await copyFile('characters.html','dist/characters.html');

const syncBase=process.env.CUTTING_API_BASE||'';
if(syncBase){const u=new URL(syncBase);if((u.protocol!=='https:'&&!(u.protocol==='http:'&&u.hostname==='127.0.0.1'))||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('Invalid CUTTING_API_BASE')}
await writeFile('dist/sync-config.js','export const apiBase = '+JSON.stringify(syncBase.replace(/\/$/,''))+';\\n'.replace('\\n','\n'));
