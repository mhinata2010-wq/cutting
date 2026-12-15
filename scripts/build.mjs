import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist/vendor',{recursive:true});
await copyFile('index.html','dist/index.html');
for(const name of ['app.js','map.js','model.js','styles.css'])await copyFile(`src/${name}`,`dist/${name}`);
for(const name of ['maplibre-gl.js','maplibre-gl.css'])await copyFile(`node_modules/maplibre-gl/dist/${name}`,`dist/vendor/${name}`);
await copyFile('node_modules/maplibre-gl/LICENSE.txt','dist/vendor/maplibre-LICENSE.txt');
console.log('Built dist/ with locally bundled MapLibre. No API key or external CDN script required.');
