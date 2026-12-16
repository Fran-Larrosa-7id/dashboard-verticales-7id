import { esc, fmt, fmtDate, matches, statusLabel, statusTag, tag, $$ } from '../lib/dom.js';
import { icon } from '../ui/icons.js';
import { chainScene } from '../ui/scenes.js';
import { pageHead, tabs, listShell, wireList, table, openBtn } from './common.js';

/* ───────── Grafo ───────── */
function relLabel(M, type) {
  const ct = M.relationshipTypes.find(t => t.name === type);
  return ct?.description || statusLabel(type);
}

function neighbours(M, id) {
  const rels = M.relsOf(id).map(r => {
    const other = r.subject.id === id ? r.object : r.subject;
    return { id: other.id, kind: other.kind, rel: r, dir: r.subject.id === id ? 'out' : 'in', hyp: false };
  });
  const pros = M.prospectsOfOrg(id).map(p => ({ id: p.opportunity_id, kind: 'opportunity', rel: { id: p.id, type: 'prospect' }, hyp: true }));
  return [...rels, ...pros];
}

function shape(kind, x, y, w, h) {
  if (kind === 'person') return `<circle class="shape" cx="${x}" cy="${y - 2}" r="20" fill="#fff" stroke="#9E9E9E" stroke-width="1.5"/>`;
  if (kind === 'opportunity') return `<path class="shape" d="M${x} ${y - 24}L${x + 24} ${y}L${x} ${y + 24}L${x - 24} ${y}z" fill="#fff" stroke="#9E9E9E" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  const fill = kind === 'establishment' ? '#FAFAFA' : '#fff';
  return `<rect class="shape" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="${fill}" stroke="#9E9E9E" stroke-width="1.5"/>`;
}

const legendIcon = k => `<svg viewBox="0 0 22 14" aria-hidden="true">${k === 'person' ? '<circle cx="11" cy="7" r="5.5" fill="#fff" stroke="#636363" stroke-width="1.5"/>' : k === 'opportunity' ? '<path d="M11 1l6 6-6 6-6-6z" fill="#fff" stroke="#636363" stroke-width="1.5" stroke-dasharray="3 2"/>' : k === 'center' ? '<rect x="2" y="2" width="18" height="10" fill="#191919"/>' : `<rect x="2" y="2" width="18" height="10" fill="${k === 'establishment' ? '#FAFAFA' : '#fff'}" stroke="#636363" stroke-width="1.5"/>`}</svg>`;

function wrapLines(text, max, maxLines = 3) {
  const words = String(text).split(/\s+/).filter(Boolean); const lines = [''];
  for (const w of words) {
    const cur = lines[lines.length - 1];
    if ((cur + ' ' + w).trim().length <= max || !cur) lines[lines.length - 1] = (cur + ' ' + w).trim();
    else lines.push(w);
  }
  if (lines.length > maxLines) { const rest = lines.slice(maxLines - 1).join(' '); lines.length = maxLines - 1; lines.push(rest.slice(0, max - 1).trimEnd() + '…'); }
  return lines.map(l => (l.length > max ? l.slice(0, max - 1) + '…' : l));
}

export const grafo = {
  title: 'Mapa de relaciones', icon: 'graph', group: 'Conocimiento',
  render(ctx) {
    const { M } = ctx;
    const orgs = [...M.organizations].sort((a, b) => a.name.localeCompare(b.name));
    const fallback = M.A?.prospects?.[0]?.organization_ref?.id || [...M.organizations].sort((a, b) => M.relsOf(b.id).length - M.relsOf(a.id).length)[0]?.id;
    const cid = M.byId(ctx.params.get('o')) && M.kindOf.get(ctx.params.get('o')) === 'organization' ? ctx.params.get('o') : fallback;
    const center = M.byId(cid);
    const all = neighbours(M, cid);
    const uniq = [...new Map(all.map(n => [n.id, n])).values()].filter(n => M.byId(n.id));
    const shown = uniq.slice(0, 14);
    const W = 880, H = 600, cx = W / 2, cy = H / 2, rx = 330, ry = 228;
    const pos = shown.map((n, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / Math.max(shown.length, 1); return { ...n, x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) }; });
    const trunc = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
    const edges = pos.map((n, i) => `<path class="g-edge draw-edge ${n.hyp ? 'hyp' : ''}" data-edge="${esc(n.id)}" pathLength="1" d="M${cx} ${cy}L${n.x} ${n.y}" style="--i:${i}"/>`).join('');
    const nodes = pos.map((n, i) => {
      const lbl = M.name(n.id);
      return `<g class="g-node" data-node="${esc(n.id)}" tabindex="0" role="button" aria-label="${esc(lbl)} · ${esc(M.kindLabel(n.id))}" style="--i:${i}">
        ${(() => { const L = wrapLines(lbl, 24); const out = n.kind === 'person' || n.kind === 'opportunity'; const h = !out && L.length > 2 ? 74 : 60; const y0 = out ? n.y + 40 : n.y - (L.length - 1) * 7 - 3; return shape(n.kind, n.x, n.y, 176, h) + L.map((t, j) => `<text x="${n.x}" y="${y0 + j * 14}" text-anchor="middle" font-size="12" font-weight="600" fill="#191919">${esc(t)}</text>`).join('') + `<text x="${n.x}" y="${y0 + L.length * 14 + 1}" text-anchor="middle" font-size="10.5" fill="#636363">${esc(M.kindLabel(n.id))}</text>`; })()}
        <title>${esc(lbl)} · ${esc(n.hyp ? 'Prospecto documental (hipótesis)' : relLabel(M, n.rel.type))}</title></g>`;
    }).join('');
    const cl = M.name(cid);
    return pageHead({ title: 'Mapa de relaciones', lede: 'Quién opera qué sede, quién trabaja dónde y con qué oportunidades se vincula cada organización. Los vínculos comerciales son hipótesis y se dibujan discontinuos.' }) +
      `<div class="toolbar" style="padding-top:0">
        <label class="small" for="g-org" style="font-weight:600;color:var(--ink)">Organización central</label>
        <select class="field" id="g-org" style="flex:1 1 320px;max-width:520px">${orgs.map(o => `<option value="${esc(o.id)}" ${o.id === cid ? 'selected' : ''}>${esc(o.name)}${M.prospectsOfOrg(o.id).length ? ' · prospecto' : ''}</option>`).join('')}</select>
        <button class="btn small" data-open="${esc(cid)}">Abrir ficha</button>
        <span class="result-count">${fmt(shown.length)} de ${fmt(uniq.length)} vecinos visibles</span>
      </div>
      <div class="graph-shell">
        <div class="graph-canvas"><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Vínculos de ${esc(cl)}">
          ${edges}${nodes}
          <g class="g-node" data-node="${esc(cid)}" tabindex="0" role="button" aria-label="${esc(cl)} · organización central">
            <rect class="shape" x="${cx - 112}" y="${cy - 34}" width="224" height="68" fill="#191919"/>
            <rect x="${cx + 100}" y="${cy - 34}" width="12" height="12" fill="#FF0000"/>
            <text x="${cx}" y="${cy - 3}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#fff">${esc(trunc(cl, 28))}</text>
            <text x="${cx}" y="${cy + 15}" text-anchor="middle" font-size="11" fill="#A3A3A3">${esc(statusLabel(center?.classification))} · ${fmt(M.relsOf(cid).length)} vínculos</text>
          </g>
          ${shown.length ? '' : `<text x="${cx}" y="${cy + 80}" text-anchor="middle" font-size="13" fill="#636363">Sin vínculos documentados en esta edición.</text>`}
        </svg></div>
        <aside class="graph-side">
          <div class="head"><p class="kicker">Vínculos registrados · ${fmt(uniq.length)}</p></div>
          <div class="list">${uniq.map(n => `<button class="item" data-open="${esc(n.hyp ? n.rel.id : n.rel.id)}" data-link="${esc(n.id)}"><b>${esc(M.name(n.id))}</b><span class="tiny">${esc(n.hyp ? 'Prospecto documental · hipótesis' : relLabel(M, n.rel.type))} · ${esc(statusLabel(n.rel.verification_status || 'hypothesis'))}</span></button>`).join('') || '<p class="small" style="padding:20px">Sin vínculos.</p>'}</div>
        </aside>
      </div>
      <div class="graph-legend">
        <span>${legendIcon('center')}Organización central</span><span>${legendIcon('organization')}Organización</span><span>${legendIcon('establishment')}Establecimiento (sede)</span><span>${legendIcon('person')}Persona</span><span>${legendIcon('opportunity')}Oportunidad (vínculo hipotético)</span>
      </div>`;
  },
  mount(ctx, root) {
    root.querySelector('#g-org')?.addEventListener('change', e => { location.hash = ctx.href('grafo', { o: e.target.value }); });
    const svg = root.querySelector('.graph-canvas svg');
    const hl = (id, on) => {
      $$(`[data-edge="${CSS.escape(id)}"]`, root).forEach(e => e.classList.toggle('hl', on));
      $$(`[data-node="${CSS.escape(id)}"]`, root).forEach(e => e.classList.toggle('hl', on));
      $$(`[data-link="${CSS.escape(id)}"]`, root).forEach(e => e.classList.toggle('hl', on));
    };
    root.addEventListener('pointerover', e => { const t = e.target.closest('[data-node],[data-link]'); if (t) hl(t.dataset.node || t.dataset.link, true); });
    root.addEventListener('pointerout', e => { const t = e.target.closest('[data-node],[data-link]'); if (t) hl(t.dataset.node || t.dataset.link, false); });
    svg?.addEventListener('click', e => { const g = e.target.closest('[data-node]'); if (g) ctx.open(g.dataset.node, { root: true }); });
    svg?.addEventListener('keydown', e => { const g = e.target.closest('[data-node]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ctx.open(g.dataset.node, { root: true }); } });
    // Entrada: los vínculos se dibujan desde el centro y los nodos aparecen escalonados.
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && svg) {
      svg.querySelectorAll('.draw-edge').forEach((p, i) => p.animate([{ strokeDasharray: '1', strokeDashoffset: 1 }, { strokeDasharray: '1', strokeDashoffset: 0 }], { duration: 640, delay: 60 + Math.min(i, 10) * 45, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' }));
      svg.querySelectorAll('.g-node').forEach((g, i, all) => g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480, delay: i === all.length - 1 ? 0 : 260 + Math.min(i, 10) * 45, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' }));
    }
  },
};

/* ───────── Evidencias ───────── */
const ETABS = ['evidencias', 'fuentes', 'vacios'];
export const evidencias = {
  title: 'Fuentes y evidencias', icon: 'evidence', group: 'Conocimiento',
  count: M => M.research.evidence.length,
  render(ctx) {
    const { M } = ctx;
    const r = M.research;
    const tab = ETABS.includes(ctx.params.get('tab')) ? ctx.params.get('tab') : 'evidencias';
    return pageHead({ title: 'De dónde sale cada afirmación', lede: 'Cada evidencia dice qué afirma una fuente, con qué alcance, en qué período y con qué límite de interpretación.', meta: `<figure style="width:min(380px,100%);margin:0" class="sc-wrap">${chainScene()}</figure>` }) +
      tabs(ctx, [['evidencias', 'Evidencias', r.evidence.length], ['fuentes', 'Fuentes', r.sources.length], ['vacios', 'Vacíos', M.gaps.length]], tab) +
      listShell(ctx, { placeholder: tab === 'vacios' ? 'Buscar tema o dato faltante…' : 'Buscar afirmación, fuente, editor o ID…', options: tab === 'evidencias' ? Object.keys(M.count(r.evidence, e => e.claim_kind || 'otro')).map(k => [k, statusLabel(k)]) : [], optionLabel: 'Todos los tipos' });
  },
  mount(ctx, root) {
    const { M } = ctx, r = M.research;
    const tab = ETABS.includes(ctx.params.get('tab')) ? ctx.params.get('tab') : 'evidencias';
    const sc = root.querySelector('.sc-chain');
    if (sc) requestAnimationFrame(() => requestAnimationFrame(() => sc.classList.add('in')));
    wireList(ctx, root, ({ q, f, limit }) => {
      if (tab === 'evidencias') {
        const arr = r.evidence.filter(e => matches(q, e.claim, e.id, e.scope, e.period, M.byId(e.source_id)?.title, M.byId(e.source_id)?.publisher) && (!f || (e.claim_kind || 'otro') === f));
        return { total: arr.length, unit: 'evidencias', html: table(
          [{ label: 'Afirmación' }, { label: 'Fuente' }, { label: 'Alcance · período' }, { label: 'Estado' }],
          arr.slice(0, limit).map(e => ({ id: e.id, cells: [
            `${openBtn(e.id, e.claim)}<div class="id row-sub">${esc(e.id)}</div>`,
            M.byId(e.source_id) ? `<button class="textlink small" style="font-weight:500;color:var(--muted)" data-open="${esc(e.source_id)}">${esc(M.byId(e.source_id).title)}</button>` : tag('Fuente no resuelta', 'absent'),
            `<span class="small">${esc([e.scope, e.period].filter(Boolean).join(' · ') || '—')}</span>`, statusTag(e.status)] }))) };
      }
      if (tab === 'fuentes') {
        const arr = r.sources.filter(s => matches(q, s.title, s.publisher, s.id, s.url));
        return { total: arr.length, unit: 'fuentes', html: table(
          [{ label: 'Fuente' }, { label: 'Editor' }, { label: 'Evidencias', num: true }, { label: 'Consulta' }],
          arr.slice(0, limit).map(s => ({ id: s.id, cells: [`${openBtn(s.id, s.title)}<div class="id row-sub">${esc(s.id)}</div>`, `<span class="small">${esc(s.publisher || '—')}</span>`, `<span class="num">${fmt(r.evidence.filter(e => e.source_id === s.id).length)}</span>`, `<span class="small num">${esc(fmtDate(s.accessed_at))}</span>`] }))) };
      }
      const arr = M.gaps.filter(g => matches(q, g.topic, g.missing, g.id));
      return { total: arr.length, unit: 'vacíos', html: table(
        [{ label: 'Tema' }, { label: 'Qué falta' }],
        arr.slice(0, limit).map(g => ({ id: g.id, cells: [`${openBtn(g.id, g.topic)}<div class="id row-sub">${esc(g.id)}</div>`, `<span class="clamp">${esc(g.missing)}</span>`] }))) };
    });
  },
};

/* ───────── Biblioteca ───────── */
export function documents(M) {
  const pretty = p => p.split('/').pop().replace(/\.md$/i, '').replace(/[-_]+/g, ' ').replace(/^\w/, c => c.toUpperCase());
  const r = M.bundle.research.docs.map(d => ({ ...d, kind: /analysis\//.test(d.path) ? 'Gobierno' : 'Investigación' }));
  const c = (M.bundle.commercial?.docs || []).map(d => ({ ...d, kind: 'Comercial' }));
  const att = (M.bundle.entry.attachments || []).map(a => ({ path: a.path, name: a.label, kind: a.kind || 'Gobierno', pkg: 'attachment' }));
  return [...att, ...r, ...c].map((d, i) => ({ ...d, idx: i, title: d.pkg === 'attachment' ? d.name : pretty(d.path), file: d.path.split('/').pop() }));
}

export const biblioteca = {
  title: 'Biblioteca', icon: 'library', group: 'Conocimiento',
  render(ctx) {
    const { M } = ctx;
    const docs = documents(M);
    const kinds = ['Todos', ...new Set(docs.map(d => d.kind))];
    const tab = kinds.includes(ctx.params.get('tab')) ? ctx.params.get('tab') : 'Todos';
    const list = docs.filter(d => tab === 'Todos' || d.kind === tab);
    return pageHead({ title: 'Entregables originales', lede: 'Los informes en Markdown tal como vienen en los paquetes. Son respaldo y material de auditoría; la navegación principal está en las secciones del Studio.' }) +
      tabs(ctx, kinds.map(k => [k, k, k === 'Todos' ? docs.length : docs.filter(d => d.kind === k).length]), tab) +
      `<div class="docs" style="margin-top:24px">${list.map((d, i) => `<article class="doc reveal" style="--i:${i % 3}">
        <svg class="doc-icon" viewBox="0 0 34 42" aria-hidden="true"><path d="M1 1h22l10 10v30H1z" fill="#fff" stroke="#191919" stroke-width="1.5"/><path d="M23 1v10h10" fill="none" stroke="#191919" stroke-width="1.5"/><path d="M7 20h18M7 26h14M7 32h16" stroke="#BDBDBD" stroke-width="2"/></svg>
        <div><p class="kicker">${esc(d.kind)}</p><h3 class="h3" style="margin-top:6px">${esc(d.title)}</h3></div>
        <p class="tiny">${esc(d.file)} · ${esc(d.pkg === 'attachment' ? 'junto al paquete' : d.pkg === 'research' ? 'paquete de investigación' : 'paquete comercial')}</p>
        <div class="actions"><button class="btn small" data-open="__doc:${d.idx}">Vista previa</button><button class="btn small" data-download="${d.idx}">${icon('download')}Descargar</button></div>
      </article>`).join('')}</div>`;
  },
  mount(ctx, root) {
    root.addEventListener('click', async e => {
      const b = e.target.closest('[data-download]');
      if (!b) return;
      const { readDocument } = await import('../data/services.js');
      const { download, toast } = await import('../lib/dom.js');
      const d = documents(ctx.M)[Number(b.dataset.download)];
      try { download(d.file, await readDocument(ctx.M.bundle, d)); }
      catch (err) { toast(err.message); }
    });
  },
};
