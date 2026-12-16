// Prueba de aceptación del Studio (Node 20+, sin dependencias):
//
//   node studio/tests/acceptance.mjs                 corre la prueba
//   node studio/tests/acceptance.mjs --write <dir>   además escribe el mercado de prueba en <dir> (para verlo en el navegador)
//
// Qué demuestra:
//  1. Cada mercado y revisión del catálogo real se carga por la capa de servicios y todas las
//     pantallas y fichas se renderizan sin errores.
//  2. Se puede incorporar un SEGUNDO MERCADO sin tocar el código: se arma en memoria un mercado
//     ficticio (VI-901) derivando los JSON de Salud con todos sus nombres reemplazados, se lo
//     agrega como una entrada más del catálogo (fuente: carpeta de JSON locales) y se recorren
//     todas las pantallas. El resultado no puede contener ningún rastro de Salud.
//  3. Datos incompletos e investigación sin análisis comercial: la revisión más reciente del
//     mercado de prueba no trae personas, cálculos ni análisis comercial.
//  4. El código del frontend no contiene identificadores ni nombres de mercados.
import { readFile, readdir, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const STUDIO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const imp = p => import(pathToFileURL(join(STUDIO, 'js', p)).href);
const { CatalogService, normalizeCatalog, loadMarket } = await imp('data/services.js');
const { RESEARCH_DOCS, COMMERCIAL_DOCS } = await imp('data/contract.js');
const { buildModel } = await imp('data/model.js');
const { VIEWS, NEEDS } = await imp('views/index.js');
const { renderRecord } = await imp('views/records.js');
const { ZipArchive } = await imp('lib/zip.js');

let failures = 0;
const ok = (cond, msg) => { console.log(`${cond ? '  ✓' : '  ✗'} ${msg}`); if (!cond) failures++; };

/* ── IO de prueba: disco (relativo a studio/) + archivos en memoria ── */
const memory = new Map();
const toPath = url => resolve(STUDIO, decodeURI(url));
const io = {
  async bytes(url) {
    if (memory.has(url)) return new TextEncoder().encode(memory.get(url)).buffer;
    try { const b = await readFile(toPath(url)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); } catch { return null; }
  },
  async text(url) {
    if (memory.has(url)) return memory.get(url);
    try { return await readFile(toPath(url), 'utf8'); } catch { return null; }
  },
};

/* ── Recorre todas las pantallas, pestañas y fichas de un modelo ── */
const TABS = {
  directorio: ['organizaciones', 'establecimientos', 'personas'],
  tecnologia: ['tecnologias', 'adopciones', 'ofertas', 'procesos', 'problemas'],
  indicadores: ['valores', 'calculos'], prospectos: ['lista', 'matriz'],
  validacion: ['pruebas', 'acciones', 'estrategia'], evidencias: ['evidencias', 'fuentes', 'vacios'],
};
const SUSPECT = /undefined|NaN|\[object Object\]/;

function renderAll(M, catalog) {
  const out = []; const errors = []; const suspects = []; let catalogHtml = '';
  const href = (v, p = {}) => `#/${v}?${new URLSearchParams(p)}`;
  for (const [view, v] of Object.entries(VIEWS)) {
    for (const tab of TABS[view] || ['']) {
      const params = new URLSearchParams(tab ? { tab } : {});
      const ctx = { M, params, view, href, setParam() {}, open() {} };
      try {
        const html = v.render(ctx) + String(v.count?.(M) ?? '');
        NEEDS[view]?.(params);
        out.push(html);
        if (SUSPECT.test(html)) suspects.push(`${view}/${tab}: ${html.match(/.{40}(undefined|NaN|\[object Object\]).{20}/s)?.[0]}`);
      } catch (e) { errors.push(`${view}/${tab}: ${e.message}`); }
    }
  }
  for (const id of [...M.index.keys(), '__identity', '__markets', '__doc:0']) {
    try {
      const r = renderRecord(M, id, { catalog });
      const html = r.title + r.html;
      // El selector de mercados lista el catálogo completo: es el único lugar donde otros mercados deben aparecer.
      if (id === '__markets') catalogHtml = html; else out.push(html);
      if (SUSPECT.test(html)) suspects.push(`ficha ${id}: ${html.match(/.{40}(undefined|NaN|\[object Object\]).{20}/s)?.[0]}`);
    } catch (e) { errors.push(`ficha ${id}: ${e.message}`); }
  }
  return { html: out.join('\n'), catalogHtml, errors, suspects, records: M.index.size };
}

/* ── 1. Catálogo real ── */
console.log('\n1. Catálogo real');
const realCatalog = await CatalogService.load(io);
for (const market of realCatalog.markets) {
  for (const revision of market.revisions) {
    const M = buildModel(await loadMarket({ market, revision, catalog: realCatalog, io }));
    const r = renderAll(M, realCatalog);
    ok(r.errors.length === 0, `${market.id} / ${revision.id}: ${r.records} registros, ${r.errors.length} errores${r.errors.length ? ' → ' + r.errors.slice(0, 3).join(' | ') : ''}`);
    ok(r.suspects.length === 0, `${market.id} / ${revision.id}: sin valores indefinidos${r.suspects.length ? ' → ' + r.suspects.slice(0, 2).join(' | ') : ''}`);
  }
}

/* ── 2. Mercado de prueba derivado (VI-901), agregado sólo por catálogo ── */
console.log('\n2. Segundo mercado agregado sólo por catálogo');
const salud = realCatalog.markets[0].revisions[0];
const zipDocs = async (ref, docs) => {
  const buf = await io.bytes(ref.zip); const z = new ZipArchive(buf);
  const out = {}; for (const [k, d] of Object.entries(docs)) { const f = z.find(d.path); if (f) out[d.path] = await z.text(f); }
  return out;
};
// Todo rastro del mercado original se reemplaza: si algo de Salud aparece en pantalla, viene del código.
const SCRUB = [[/VI-002/g, 'VI-901'], [/Salud/g, 'Prueba'], [/salud/g, 'prueba'], [/SALUD/g, 'PRUEBA'], [/Tandil/g, 'Villa Modelo'], [/TANDIL/g, 'VILLA MODELO'], [/tandil/g, 'villa modelo']];
const scrub = t => SCRUB.reduce((s, [a, b]) => s.replace(a, b), t);
const FORBIDDEN = /VI-002|salud|tandil/i;

const researchDocs = await zipDocs(salud.research, RESEARCH_DOCS);
const commercialDocs = await zipDocs(salud.commercial, COMMERCIAL_DOCS);
const fixture = new Map();
// Revisión más reciente: sólo investigación, sin personas ni cálculos (datos incompletos).
for (const [p, t] of Object.entries(researchDocs)) if (!/people|calculations/.test(p)) fixture.set(`fixtures/VI-901/r2/investigacion/${p}`, scrub(t));
// Revisión anterior: investigación completa + análisis comercial.
for (const [p, t] of Object.entries(researchDocs)) fixture.set(`fixtures/VI-901/r1/investigacion/${p}`, scrub(t));
for (const [p, t] of Object.entries(commercialDocs)) fixture.set(`fixtures/VI-901/r1/comercial/${p}`, scrub(t));
for (const [k, v] of fixture) memory.set(k, v);

const fixtureEntry = {
  id: 'VI-901', label: 'Mercado de prueba',
  revisions: [
    { id: 'r2', label: 'Revisión 2 · sólo investigación, incompleta', research: { base: 'fixtures/VI-901/r2/investigacion' }, commercial: null },
    { id: 'r1', label: 'Revisión 1 · con análisis comercial', research: { base: 'fixtures/VI-901/r1/investigacion' }, commercial: { base: 'fixtures/VI-901/r1/comercial' } },
  ],
};
const rawCatalog = JSON.parse(await readFile(join(STUDIO, 'catalog.json'), 'utf8'));
const extended = normalizeCatalog({ ...rawCatalog, markets: [...rawCatalog.markets, fixtureEntry] });
ok(extended.markets.length === realCatalog.markets.length + 1, `el catálogo extendido tiene ${extended.markets.length} mercados`);

const pick = CatalogService.pick(extended, 'VI-901');
ok(pick.revision.id === 'r2', 'sin revisión explícita se abre la más reciente (r2)');

for (const revision of pick.market.revisions) {
  const bundle = await loadMarket({ market: pick.market, revision, catalog: extended, io });
  const M = buildModel(bundle);
  const r = renderAll(M, extended);
  ok(M.research.market_id === 'VI-901', `${revision.id}: mercado leído desde los datos (${M.research.market_id} · ${M.research.market_name})`);
  ok(r.errors.length === 0, `${revision.id}: ${r.records} registros renderizados, ${r.errors.length} errores${r.errors.length ? ' → ' + r.errors.slice(0, 3).join(' | ') : ''}`);
  ok(r.suspects.length === 0, `${revision.id}: sin valores indefinidos${r.suspects.length ? ' → ' + r.suspects.slice(0, 2).join(' | ') : ''}`);
  const leak = r.html.match(new RegExp(`.{0,40}(${FORBIDDEN.source}).{0,40}`, 'i'));
  ok(!leak, `${revision.id}: ninguna pantalla muestra datos de Salud${leak ? ' → «' + leak[0] + '»' : ''}`);
  ok(extended.markets.every(m => r.catalogHtml.includes(m.id)), `${revision.id}: el selector de mercados lista ${extended.markets.map(m => m.id).join(' y ')}`);
  if (revision.id === 'r2') {
    ok(M.A === null && !M.has('commercial'), 'r2: investigación sin análisis comercial se muestra como ausente');
    ok(!M.has('people') && !M.has('calculations'), 'r2: personas y cálculos se marcan como no incluidos');
    ok(M.missingSections().length === 2, `r2: secciones faltantes informadas (${M.missingSections().join(', ')})`);
    ok(VIEWS.oportunidades.count(M) === null, 'r2: el menú no muestra conteos comerciales');
  } else {
    ok(!!M.A && M.compat.state === 'compatible', `r1: análisis comercial cargado y compatible (${M.opportunities.length} oportunidades)`);
  }
}

/* ── 3. El código no nombra mercados ── */
console.log('\n3. Código sin datos de mercado');
const files = [];
const walk = async d => { for (const e of await readdir(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) await walk(p); else if (/\.(js|html|css)$/.test(e.name)) files.push(p); } };
await walk(join(STUDIO, 'js')); files.push(join(STUDIO, 'index.html'), join(STUDIO, 'css', 'studio.css'));
const literals = realCatalog.markets.flatMap(m => [m.id, m.label]).filter(Boolean);
const hits = [];
for (const f of files) { const t = await readFile(f, 'utf8'); for (const l of literals) if (t.includes(l)) hits.push(`${f.slice(STUDIO.length + 1)} contiene «${l}»`); }
ok(hits.length === 0, `${files.length} archivos sin identificadores ni nombres de mercado${hits.length ? ' → ' + hits.join(' | ') : ''}`);

/* ── Opcional: escribir el mercado de prueba a disco ── */
const w = process.argv.indexOf('--write');
if (w > -1 && process.argv[w + 1]) {
  const dir = resolve(process.argv[w + 1]);
  for (const [k, v] of fixture) { const p = join(dir, k.replace(/^fixtures\//, '')); await mkdir(dirname(p), { recursive: true }); await writeFile(p, v); }
  await writeFile(join(dir, 'catalog-entry.json'), JSON.stringify(fixtureEntry, null, 2));
  console.log(`\nMercado de prueba escrito en ${dir}`);
}

console.log(failures ? `\n✗ ${failures} comprobaciones fallaron` : '\n✓ Aceptación superada');
process.exit(failures ? 1 : 0);
