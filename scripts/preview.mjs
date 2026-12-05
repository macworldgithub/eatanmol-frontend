import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import './build.mjs';

const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/iife.js', ['iife.js', 'text/javascript; charset=utf-8']],
  ['/iife.css', ['iife.css', 'text/css; charset=utf-8']]
]);
const preview = createServer(async (request, response) => {
  const asset = assets.get(request.url?.split('?')[0]);
  if (!asset || !['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(404).end();
    return;
  }
  const [file, contentType] = asset;
  const body = await readFile(new URL(`../dist/${file}`, import.meta.url));
  response.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-store' });
  response.end(request.method === 'HEAD' ? undefined : body);
});
preview.listen(4173, '127.0.0.1', () => console.log('EatAnmol Assistant preview at http://127.0.0.1:4173/'));
