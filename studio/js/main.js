import { CatalogService, loadMarket, classifyFiles } from './data/services.js';
import { DataError } from './data/io.js';
import { buildModel } from './data/model.js';
import { esc, $, $$, fmtDate } from './lib/dom.js';
import { activate } from './lib/motion.js';
import { icon, productMark } from './ui/icons.js';
import { bootScene } from './ui/scenes.js';
import { Panel } from './ui/panel.js';
import { Search } from './ui/search.js';
import { VIEWS, NAV, NEEDS } from './views/index.js';

const root = $('#root');
document.documentElement.classList.add('js-reveal');

const BOOT_STEPS = [
  ['catalog', 'Catálogo de mercados'],
  ['research:open', 'Investigación · apertura y verificación de huella'],
  ['research:read', 'Investigación · fichas, vínculos e indicadores'],
  ['commercial:open', 'Análisis comercial · apertura y verificación de huella'],
  ['commercial:read', 'Análisis comercial · oportunidades y validación'],
  ['model', 'Índice de registros y referencias'],
];

/* ───────────── Arranque ───────────── */

function renderBoot() {
  root.innerHTML = `
  <div class="boot">
    <section class="boot-left on-ink">
      <div class="product-mark">${productMark()}<div class="product-name">Vertical Intelligence<span>Studio · 7iDeas</span></div></div>
      <figure class="boot-scene">${bootScene()}</figure>
      <p class="small" style="max-width:44ch">Los entregables se abren tal como fueron sellados. Nada se recalcula ni se modifica: el Studio sólo lee.</p>
    </section>
    <section class="boot-right">
      <div>
        <p class="kicker">Abriendo el expediente</p>
        <h1 class="h2" style="margin-top:12px">Leyendo la publicación del mercado</h1>
      </div>
      <ol class="boot-steps" id="boot-steps">
        ${BOOT_STEPS.map(([k, t]) => `<li class="boot-step" data-step="${k}"><span class="mk"></span><span>${esc(t)}</span><span class="tiny" data-note></span></li>`).join('')}
      </ol>
      <div id="boot-msg"></div>
    </section>
  </div>`;
}

function bootStep(key) {
  const steps = $$('.boot-step');
  const i = steps.findIndex(s => s.dataset.step === key);
  steps.forEach((s, j) => { s.classList.toggle('done', j < i); s.classList.toggle('active', j === i); });
  const recs = $$('.sc-boot .rec');
  recs.forEach((r, j) => r.classList.toggle('on', j < Math.round((i / (steps.length - 1)) * recs.length)));
}

function bootError(err, { allowDrop = true } = {}) {
  const box = $('#boot-msg');
  if (!box) return;
  $$('.boot-step.active').forEach(s => s.classList.remove('active'));
  const detail = err instanceof DataError ? err.detail : (err?.stack || String(err));
  box.innerHTML = `
    <div class="boot-error" role="alert">
      <h2 class="h3">${esc(err.message || 'No se pudieron abrir los datos')}</h2>
      ${detail ? `<pre>${esc(detail)}</pre>` : ''}
    </div>
    ${allowDrop ? `
    <label class="dropzone" id="drop" style="margin-top:16px">
      <span class="h3" style="display:flex;gap:10px;align-items:center">${icon('upload', '')}<span>Abrir los ZIP a mano</span></span>
      <span class="small">Soltá acá los paquetes publicados (investigación y, si existe, comercial) o elegilos desde el disco. Se leen en este navegador; no se suben a ningún lado.</span>
      <input type="file" accept=".zip" multiple id="drop-input">
      <span class="btn small" style="justify-self:start">Elegir archivos</span>
    </label>` : ''}`;
  $('#boot-msg svg')?.setAttribute('style', 'width:18px;height:18px');
  if (allowDrop) wireDrop();
}

function wireDrop() {
  const dz = $('#drop'), input = $('#drop-input');
  if (!dz) return;
  ['dragenter', 'dragover'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.remove('over'); }));
  dz.addEventListener('drop', e => startFromFiles([...e.dataTransfer.files]));
  input.addEventListener('change', () => startFromFiles([...input.files]));
}

let catalog = null;

async function startFromFiles(files) {
  renderBoot();
  const picked = await classifyFiles(files);
  if (!picked.research) return bootError(new DataError('Falta el paquete de investigación', 'Ninguno de los archivos es una investigación publicada.'));
  // Si el ZIP figura en el catálogo se usa su entrada (huella, destacados); si no, se abre como paquete local sin huella.
  const name = picked.research.name;
  for (const market of catalog?.markets || []) {
    const revision = market.revisions.find(r => String(r.research?.zip || '').endsWith(name));
    if (revision) return start(market, revision, picked);
  }
  const revision = { id: 'local', label: 'Paquete local', research: { zip: name }, commercial: picked.commercial ? { zip: picked.commercial.name } : null, highlights: null, attachments: [] };
  await start({ id: 'local', label: 'Paquete local', revisions: [revision] }, revision, picked);
}

async function start(market, revision, files = {}) {
  try {
    const bundle = await loadMarket({ market, revision, catalog, files, step: bootStep });
    const M = buildModel(bundle);
    bootStep('done');
    $$('.boot-step').forEach(s => { s.classList.add('done'); s.classList.remove('active'); });
    $$('.sc-boot .rec').forEach(r => r.classList.add('on'));
    await new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 420));
    mountApp(M);
  } catch (err) {
    console.error(err);
    bootError(err);
  }
}

async function boot() {
  renderBoot();
  bootStep('catalog');
  try {
    catalog = await CatalogService.load();
  } catch (err) {
    return bootError(new DataError('No se pudo leer el catálogo de mercados', location.protocol === 'file:' ? 'Abriste el Studio con doble clic. Iniciá el servidor local con «node studio/serve.mjs» y entrá a http://localhost:5173/studio/, o soltá los ZIP acá abajo.' : (err.detail || err.message)));
  }
  // El mercado y la revisión viajan en la query (?m=&r=) para sobrevivir a la navegación por hash.
  const q = new URLSearchParams(location.search);
  const picked = CatalogService.pick(catalog, q.get('m'), q.get('r'));
  if (!picked) return bootError(new DataError('El catálogo no tiene mercados', 'Agregá una entrada en catalog.json.'), { allowDrop: false });
  await start(picked.market, picked.revision);
}

/* ───────────── Aplicación ───────────── */

const state = { M: null, view: 'inicio', params: new URLSearchParams(), panel: null, search: null };

function parseHash() {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, qs] = h.split('?');
  const view = VIEWS[path] ? path : 'inicio';
  return { view, params: new URLSearchParams(qs || '') };
}

export function href(view, params = {}) {
  const p = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== ''));
  const s = p.toString();
  return `#/${view}${s ? '?' + s : ''}`;
}

function setParam(key, value, { replace = true } = {}) {
  const p = new URLSearchParams(state.params);
  if (value == null || value === '') p.delete(key); else p.set(key, value);
  state.params = p;
  const url = `#/${state.view}${p.toString() ? '?' + p : ''}`;
  if (replace) history.replaceState(null, '', url); else history.pushState(null, '', url);
}

function mountApp(M) {
  state.M = M;
  const r = M.research;
  root.innerHTML = `
  <a class="btn small" href="#main" style="position:absolute;left:-9999px;top:8px;z-index:99" onfocus="this.style.left='8px'" onblur="this.style.left='-9999px'">Saltar al contenido</a>
  <div class="app">
    <aside class="rail on-ink" id="rail" aria-label="Navegación">
      ${companyLink()}
      <div class="product">
        <div class="product-mark">${productMark()}<div class="product-name">Vertical Intelligence<span>Studio</span></div></div>
        <button class="market-switch" data-open="__markets" aria-label="Cambiar de mercado">
          <span><b>${esc(M.bundle.entry.id)} · ${esc(M.bundle.entry.label || r.market_name)}</b><small>${esc([M.bundle.entry.revision.label, r.as_of ? `Corte ${fmtDate(r.as_of)}` : '', r.level !== '' ? `Nivel ${r.level}` : ''].filter(Boolean).join(' · '))}</small></span>${icon('chevron')}
        </button>
      </div>
      <nav class="nav" id="nav"></nav>
      <div class="rail-foot">
        <div class="state"><span class="dot"></span>Solo lectura · local</div>
        <div>Copia de publicaciones selladas. No es el catálogo activo. <button data-open="__identity">Identidad y límites</button></div>
      </div>
    </aside>
    <div class="stage">
      <header class="topbar">
        <button class="menu-btn" id="menu-btn" aria-label="Abrir navegación" aria-controls="rail" aria-expanded="false">${icon('menu')}</button>
        <div class="crumbs" id="crumbs"></div>
        <div class="topbar-right">
          <button class="search-btn" id="search-btn" aria-label="Buscar en el mercado">${icon('search')}<span>Buscar organización, tecnología, evidencia…</span><kbd>Ctrl K</kbd></button>
          <button class="integrity-btn" data-open="__identity" title="Identidad e integridad de los paquetes">${icon('shield')}<span>${integrityLabel(M)}</span></button>
        </div>
      </header>
      <main class="main" id="main" tabindex="-1"></main>
    </div>
  </div>
  <div class="scrim" id="scrim"></div>
  <aside class="panel" id="panel" aria-label="Ficha" aria-hidden="true"></aside>
  <div class="search-dialog" id="search" role="dialog" aria-modal="true" aria-label="Buscar en el mercado"></div>`;

  state.panel = new Panel(M, { onChange: markOpenRows, catalog });
  state.search = new Search(M, { onPick: id => state.panel.open(id, { root: true }) });
  wireGlobal();
  route(true);
}

function companyLink() {
  const url = catalog?.company_url;
  const inner = `${icon('back')}<span>Ir a <span class="seven">7</span>iDeas</span>`;
  return /^https?:\/\//.test(url || '')
    ? `<a class="rail-back" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${inner}</a>`
    : `<span class="rail-back" title="Definí company_url en studio/catalog.json">${inner}</span>`;
}

function integrityLabel(M) {
  const s = [M.bundle.research.info.integrity.state, M.bundle.commercial?.info.integrity.state].filter(Boolean);
  return s.every(x => x === 'verified') ? 'Integridad verificada' : 'Integridad sin verificar';
}

function renderNav() {
  const M = state.M;
  $('#nav').innerHTML = NAV.map(([group, ids]) =>
    (group ? `<div class="nav-group">${esc(group)}</div>` : '') +
    ids.map(id => {
      const v = VIEWS[id];
      const n = v.count?.(M);
      return `<a class="nav-link" href="${href(id)}" ${state.view === id ? 'aria-current="page"' : ''}>${icon(v.icon)}<span>${esc(v.title)}</span>${n != null ? `<span class="count">${n}</span>` : ''}</a>`;
    }).join('')).join('');
}

function route(first = false) {
  const { view, params } = parseHash();
  const changed = view !== state.view || first;
  state.view = view; state.params = params;
  const v = VIEWS[view];
  if (changed && !first) { state.panel.close({ restoreFocus: false }); if (state.search.isOpen) state.search.close(); }
  renderNav();
  const r = state.M.research;
  $('#crumbs').innerHTML = `<span class="crumb-market">${esc(state.M.bundle.entry.id)} · ${esc(r.market_name)}</span><span class="sep"></span><b>${esc(v.title)}</b>`;
  document.title = `${v.title} · Vertical Intelligence Studio`;
  const main = $('#main');
  const y = scrollY;
  main.innerHTML = v.render(ctx()) + footer();
  main.classList.remove('view-enter');
  if (changed && !first) { void main.offsetWidth; main.classList.add('view-enter'); }
  const missing = (NEEDS[view]?.(params) || []).filter(k => !state.M.has(k));
  if (missing.length) {
    const html = `<div class="notice absent-notice">${icon('info')}<div><b>No incluido en esta publicación:</b> ${esc(missing.map(k => state.M.sectionLabel(k)).join(' · '))}. Lo que dependa de esa sección aparece vacío; no significa que no exista.</div></div>`;
    const head = main.querySelector('.page-head');
    if (head) head.insertAdjacentHTML('afterend', html); else main.insertAdjacentHTML('afterbegin', html);
  }
  v.mount?.(ctx(), main);
  activate(main, { animateVisible: first && view === 'inicio' });
  if (changed && !first) { scrollTo({ top: 0 }); main.focus({ preventScroll: true }); }
  else if (!changed) scrollTo({ top: y });
  closeRail();
  markOpenRows();
}

function footer() {
  const M = state.M, r = M.research, A = M.A;
  return `<footer class="foot"><span>Investigación ${esc(r.market_id)}${r.as_of ? ` · corte ${esc(fmtDate(r.as_of))}` : ''}${r.level !== '' ? ` · nivel ${esc(r.level)}` : ''}${A ? ` · Comercial ${esc(M.C.analysis_id)} / ${esc(M.C.revision_id)}` : ''}</span><span>Studio de solo lectura · 7iDeas · material interno</span></footer>`;
}

function ctx() {
  return {
    M: state.M, params: state.params, view: state.view, href, setParam,
    open: (id, opts) => state.panel.open(id, opts),
    refresh: () => VIEWS[state.view].update?.(ctx()),
  };
}

function markOpenRows() {
  const current = state.panel?.rootId;
  $$('#main [data-open]').forEach(el => {
    const row = el.closest('tr');
    if (row) row.classList.toggle('is-open', !!current && el.dataset.open === current && state.panel.isOpen);
  });
}

function openRail() { $('#rail').classList.add('open'); $('#scrim').classList.add('open'); $('#menu-btn').setAttribute('aria-expanded', 'true'); }
function closeRail() { if (!$('#rail')?.classList.contains('open')) return; $('#rail').classList.remove('open'); if (!state.panel.isOpen) $('#scrim').classList.remove('open'); $('#menu-btn').setAttribute('aria-expanded', 'false'); }

function wireGlobal() {
  addEventListener('hashchange', () => route());
  document.addEventListener('click', e => {
    const opener = e.target.closest('[data-open]');
    if (opener && !e.defaultPrevented) {
      e.preventDefault();
      const inPanel = !!opener.closest('#panel');
      state.panel.open(opener.dataset.open, { root: !inPanel });
      return;
    }
    const row = e.target.closest('tr[data-row]');
    if (row && !e.target.closest('a,button')) { state.panel.open(row.dataset.row, { root: true }); }
  });
  $('#menu-btn').addEventListener('click', openRail);
  $('#scrim').addEventListener('click', () => { closeRail(); state.panel.close(); });
  $('#search-btn').addEventListener('click', () => state.search.open());
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); state.search.open(); return; }
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement?.tagName)) { e.preventDefault(); state.search.open(); return; }
    if (e.key === 'Escape') {
      if (state.search.isOpen) state.search.close();
      else if (state.panel.isOpen) state.panel.close();
      else closeRail();
    }
  });
}

boot();
