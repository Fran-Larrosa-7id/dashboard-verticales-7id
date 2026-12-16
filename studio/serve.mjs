// Servidor estático local, sin dependencias. Sirve la raíz del proyecto para que
// el Studio pueda leer los ZIP de 03-datos-reales/ por fetch.
//   node studio/serve.mjs            → http://localhost:5173/studio/
//   node studio/serve.mjs --port 8080
//   node studio/serve.mjs --dir dist/innovacion   → vista previa de la carpeta empaquetada en /innovacion/
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const arg = name => { const i = process.argv.indexOf(name); return i > -1 ? process.argv[i + 1] : null; };
const PORT = Number(arg('--port') || process.env.PORT || 5173);
// Modo vista previa: sirve una carpeta empaquetada bajo /<nombre>/ como lo haría el hosting.
const DIR = arg('--dir') ? resolve(PROJECT, arg('--dir')) : null;
const MOUNT = DIR ? DIR.split(sep).pop() : 'studio';
const ROOT = DIR ? resolve(DIR, '..') : PROJECT;
const ALLOWED = DIR ? [MOUNT] : ['studio', '03-datos-reales'];

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml', '.zip': 'application/zip', '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon',
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let path = decodeURIComponent(url.pathname);
    if (path === '/' || path === `/${MOUNT}`) { res.writeHead(302, { Location: `/${MOUNT}/` }); return res.end(); }
    if (path.endsWith('/')) path += 'index.html';
    const file = normalize(join(ROOT, path));
    const top = file.slice(ROOT.length + 1).split(sep)[0];
    if (!file.startsWith(ROOT + sep) || !ALLOWED.includes(top)) { res.writeHead(403); return res.end('Prohibido'); }
    const info = await stat(file);
    if (!info.isFile()) { res.writeHead(404); return res.end('No encontrado'); }
    res.writeHead(200, {
      'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404); res.end('No encontrado');
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Vertical Intelligence Studio → http://localhost:${PORT}/${MOUNT}/`);
});
