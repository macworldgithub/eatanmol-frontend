import { copyFile, cp, mkdir, readFile, writeFile } from 'node:fs/promises';

if (process.env.VERCEL !== '1') {
  try {
    process.loadEnvFile(new URL('../.env', import.meta.url));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

const backend = process.env.BACKEND_URL?.trim();
const isVercel = process.env.VERCEL === '1';
if (!backend && isVercel) throw new Error('Set BACKEND_URL to the Vercel backend origin before deploying the frontend.');

const url = new URL(backend || 'http://127.0.0.1:3000');
const local = !isVercel && url.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
if ((!local && url.protocol !== 'https:') || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
  throw new Error('BACKEND_URL must be the origin of the API server, such as https://your-backend.vercel.app.');
}

const source = new URL('../public/', import.meta.url);
const output = new URL('../dist/', import.meta.url);
const pdfjs = new URL('../node_modules/pdfjs-dist/', import.meta.url);
const pdfOutput = new URL('pdfjs/', output);
const [template, widget, vercel] = await Promise.all([
  readFile(new URL('index.html', source), 'utf8'),
  readFile(new URL('iife.js', source), 'utf8'),
  readFile(new URL('../vercel.json', import.meta.url), 'utf8')
]);
const endpoint = new URL('/api/chat', url).href;
const menuSources = Object.fromEntries(JSON.parse(vercel).rewrites.flatMap(({ source, destination }) => {
  const menu = /^\/menu-pdf\/([a-z-]+)\.pdf$/.exec(source);
  return menu ? [[menu[1], destination]] : [];
}));
await mkdir(pdfOutput, { recursive: true });
await Promise.all([
  writeFile(new URL('index.html', output), template.replace('__CHAT_ENDPOINT__', endpoint)),
  writeFile(new URL('iife.js', output), widget.replace('/* menu sources */ {}', JSON.stringify(menuSources))),
  ...['iife.css', 'menu-viewer.html', 'menu-viewer.css', 'menu-viewer.mjs'].map(name => copyFile(new URL(name, source), new URL(name, output))),
  ...['pdf.min.mjs', 'pdf.worker.min.mjs'].map(name => copyFile(new URL(`legacy/build/${name}`, pdfjs), new URL(name, pdfOutput))),
  ...['cmaps', 'iccs', 'standard_fonts', 'wasm'].map(name => cp(new URL(`${name}/`, pdfjs), new URL(`${name}/`, pdfOutput), { recursive: true })),
  copyFile(new URL('LICENSE', pdfjs), new URL('LICENSE', pdfOutput))
]);
