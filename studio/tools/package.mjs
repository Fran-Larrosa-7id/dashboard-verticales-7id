// Arma una carpeta autocontenida para subir a un hosting estático (Ferozo/Apache).
//
//   node studio/tools/package.mjs                       → dist/innovacion/
//   node studio/tools/package.mjs --out dist/otra-ruta
//
// Copia el Studio (sin servidor local, pruebas ni herramientas), copia a datos/ cada
// paquete que el catálogo referencia fuera de studio/, reescribe esas rutas en el
// catálogo y agrega un .htaccess. El contenido de la carpeta se sube tal cual, por
// FTP o el administrador de archivos, a public_html/innovacion/.
//
// IMPORTANTE: los paquetes son material interno. Una carpeta publicada sin protección
// es descargable por cualquiera que conozca la URL. Proteger el directorio con
// usuario y contraseña desde el panel del hosting antes de compartir el enlace.
import { cp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const STUDIO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = resolve(STUDIO, '..');
const outArg = process.argv.indexOf('--out');
const OUT = resolve(ROOT, outArg > -1 ? process.argv[outArg + 1] : 'dist/innovacion');
if (!relative(ROOT, OUT) || relative(ROOT, OUT).startsWith('..')) throw new Error(`La salida debe quedar dentro del proyecto: ${OUT}`);

const APP = ['index.html', 'css', 'js', 'fonts'];

const HTACCESS = `# Vertical Intelligence Studio · hosting estático (Apache)
DirectoryIndex index.html
Options -Indexes

AddType text/javascript .js .mjs
AddType application/json .json
AddType font/woff2 .woff2
AddType application/zip .zip
AddType text/markdown .md
AddDefaultCharset utf-8

<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set X-Robots-Tag "noindex, nofollow"
  Header set Referrer-Policy "same-origin"
  <FilesMatch "\\.(json|zip|md)$">
    Header set Cache-Control "no-store"
  </FilesMatch>
  <FilesMatch "\\.(js|css|woff2)$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
</IfModule>

# Acceso: proteger este directorio con usuario y contraseña desde el panel del hosting
# (Ferozo: "Directorios protegidos"). El panel agrega aquí las líneas AuthType/AuthUserFile.
`;

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
for (const item of APP) await cp(join(STUDIO, item), join(OUT, item), { recursive: true });

const catalog = JSON.parse(await readFile(join(STUDIO, 'catalog.json'), 'utf8'));
const copied = new Map();

/** Copia un archivo o carpeta referenciado por el catálogo y devuelve su nueva ruta relativa. */
async function bring(ref) {
  const src = resolve(STUDIO, ref);
  if (!relative(STUDIO, src).startsWith('..')) return ref; // ya vive dentro de studio/ y se copió con la app
  if (copied.has(src)) return copied.get(src);
  const info = await stat(src).catch(() => null);
  if (!info) throw new Error(`El catálogo referencia algo que no existe: ${ref}`);
  const target = `datos/${basename(src)}`;
  await cp(src, join(OUT, target), { recursive: info.isDirectory() });
  copied.set(src, target);
  return target;
}

async function rewriteSource(src) {
  if (!src) return src;
  const out = { ...src };
  if (src.zip) out.zip = await bring(src.zip);
  if (src.base) out.base = await bring(src.base);
  return out;
}

for (const m of catalog.markets || []) {
  const revisions = m.revisions || [m];
  for (const r of revisions) {
    r.research = await rewriteSource(r.research);
    if (r.commercial) r.commercial = await rewriteSource(r.commercial);
    for (const a of r.attachments || []) a.path = await bring(a.path);
  }
  for (const a of m.attachments || []) a.path = await bring(a.path);
}

await writeFile(join(OUT, 'catalog.json'), JSON.stringify(catalog, null, 2) + '\n');
await writeFile(join(OUT, '.htaccess'), HTACCESS);

console.log(`Carpeta lista: ${relative(ROOT, OUT)}`);
console.log(`  ${copied.size} paquetes copiados a datos/: ${[...copied.values()].map(v => v.slice(6)).join(', ')}`);
console.log('Subir el CONTENIDO de esa carpeta (incluido .htaccess) a public_html/innovacion/.');
console.log('Antes de compartir la URL: proteger el directorio con contraseña desde el panel del hosting.');
