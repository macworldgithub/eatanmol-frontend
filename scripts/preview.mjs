import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import './build.mjs';

const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/iife.js', ['iife.js', 'text/javascript; charset=utf-8']],
  ['/iife.css', ['iife.css', 'text/css; charset=utf-8']],
  ['/eat-anmol-logo.png', ['eat-anmol-logo.png', 'image/png']],
  ['/menu-viewer.html', ['menu-viewer.html', 'text/html; charset=utf-8']],
  ['/menu-viewer.css', ['menu-viewer.css', 'text/css; charset=utf-8']],
  ['/menu-viewer.mjs', ['menu-viewer.mjs', 'text/javascript; charset=utf-8']]
]);
const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
const menuRoutes = new Map(config.rewrites.filter(({ source }) => source.startsWith('/menu-pdf/')).map(({ source, destination }) => [source, destination]));

async function proxyMenu(request, response, url) {
  const headers = { 'Accept-Encoding': 'identity' };
  if (request.headers.range) headers.Range = request.headers.range;
  const pdf = await fetch(url, { method: request.method, headers, signal: AbortSignal.timeout(60000) });
  if (!pdf.ok || !pdf.headers.get('content-type')?.includes('application/pdf')) {
    await pdf.body?.cancel();
    return response.writeHead(502).end();
  }
  for (const name of ['Accept-Ranges', 'Content-Range', 'Content-Length']) {
    const value = pdf.headers.get(name);
    if (value && !pdf.headers.has('content-encoding')) response.setHeader(name, value);
  }
  response.writeHead(pdf.status, { 'Content-Type': 'application/pdf' });
  if (!pdf.body) return response.end();
  await pipeline(Readable.fromWeb(pdf.body), response);
}

const preview = createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) return response.writeHead(405).end();
  try {
    const path = new URL(request.url, 'http://127.0.0.1').pathname;
    if (menuRoutes.has(path)) return await proxyMenu(request, response, menuRoutes.get(path));
    const asset = assets.get(path) || (/^\/pdfjs\/(?:pdf(?:\.worker)?\.min\.mjs|(?:cmaps|iccs|standard_fonts|wasm)\/[\w.-]+)$/.test(path) && [
      path.slice(1), path.endsWith('.mjs') ? 'text/javascript; charset=utf-8' : path.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream'
    ]);
    if (!asset) return response.writeHead(404).end();
    const [file, contentType] = asset;
    const body = await readFile(new URL(`../dist/${file}`, import.meta.url));
    response.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-cache' });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {
    if (response.headersSent) return response.destroy();
    response.writeHead(502).end();
  }
});
preview.listen(4173, '127.0.0.1', () => console.log('EatAnmol Assistant preview at http://127.0.0.1:4173/'));
