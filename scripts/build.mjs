import {mkdir,copyFile,cp} from 'node:fs/promises';
await import('./ensure-characters.mjs');
await mkdir('dist/vendor',{recursive:true});
await copyFile('index.html','dist/index.html');
for(const name of ['app.js','map.js','model.js','styles.css','character.js','character-state.js','character-design.js','character-review.js','adobe-fonts.js'])await copyFile(`src/${name}`,`dist/${name}`);
for(const name of ['maplibre-gl.js','maplibre-gl.css'])await copyFile(`node_modules/maplibre-gl/dist/${name}`,`dist/vendor/${name}`);
await copyFile('node_modules/maplibre-gl/LICENSE.txt','dist/vendor/maplibre-LICENSE.txt');
console.log('Built dist/ with locally bundled MapLibre. No API key or external CDN script required.');

await cp('assets/characters','dist/assets/characters',{recursive:true});

await copyFile('characters.html','dist/characters.html');
