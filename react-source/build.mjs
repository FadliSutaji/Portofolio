import {build} from 'esbuild';
import {readFile,writeFile} from 'node:fs/promises';
const folder = new URL('./',import.meta.url);
const read = (path, encoding) => readFile(new URL(path,folder),encoding);
const result = await build({
  entryPoints:[new URL('App.jsx',folder).pathname.replace(/^\/(?=[A-Z]:)/i,'')],
  bundle:true,
  write:false,
  outdir: "generated",
  format:'iife',
  jsx:'automatic',
  minify:true,
  define:{'process.env.NODE_ENV':'"production"'}
});
const code = result.outputFiles.find(file => file.path.endsWith(".js")).text.replace(/<\/script/gi,'<\\/script');
const css = result.outputFiles.find(file => file.path.endsWith(".css")).text;
const model = (await read('../assets/Atelier-IoT.glb')).toString('base64');
const fonts = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">`;
const favicon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><rect x="2" y="2" width="32" height="32" rx="8" fill="#f7f8fb" stroke="#15161b" stroke-width="2"/><circle cx="13" cy="18" r="4" fill="none" stroke="#15161b" stroke-width="2"/><circle cx="24" cy="18" r="2.6" fill="#2563eb"/></svg>';
const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fadli Sutaji Muidita — IoT &amp; Network Engineering</title><link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(favicon)}">${fonts}<style>${css}</style><script defer src="https://cloud.umami.is/script.js" data-website-id="16333bec-d85d-41e6-848e-50b9d4dce2c0" data-domains="sutaji.web.id"></script></head><body><div id="app"></div><script id="model-data" type="application/octet-stream">${model}</script><script>${code}</script></body></html>`;
await writeFile(new URL('../index.html',folder),html);
console.log('Built React offline HTML:',Buffer.byteLength(html),'bytes');

