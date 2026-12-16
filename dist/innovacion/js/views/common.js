import { esc, fmt } from '../lib/dom.js';
import { icon } from '../ui/icons.js';

export const arrow = () => icon('arrow', 'arrow');

export function pageHead({ kicker, title, lede, meta = '' }) {
  return `<header class="page-head">
    <div>${kicker ? `<p class="kicker">${esc(kicker)}</p>` : ''}<h1 class="display">${title}</h1>${lede ? `<p class="lede">${esc(lede)}</p>` : ''}</div>
    ${meta ? `<div class="meta">${meta}</div>` : ''}
  </header>`;
}

export function sectionHead(title, { sub = '', action = '', quiet = false } = {}) {
  return `<div class="section-head ${quiet ? 'quiet' : ''}"><div><h2 class="h2">${esc(title)}</h2>${sub ? `<p class="small">${esc(sub)}</p>` : ''}</div>${action}</div>`;
}

export function tabs(ctx, list, current) {
  return `<div class="tabs" role="tablist">${list.map(([key, label, n]) =>
    `<a class="tab" role="tab" aria-selected="${key === current}" href="${ctx.href(ctx.view, { tab: key })}">${esc(label)}${n != null ? `<span class="n">${fmt(n)}</span>` : ''}</a>`).join('')}</div>`;
}

export const openBtn = (id, text, cls = 'row-title') => `<button class="${cls}" data-open="${esc(id)}">${esc(text)}</button>`;

export function refs(M, ids) {
  const list = [...new Set((ids || []).filter(Boolean).map(a => typeof a === 'string' ? a : a.id))];
  if (!list.length) return '<p class="small">Sin referencias registradas.</p>';
  return `<div class="refs-row">${list.map(id => {
    const known = M.byId(id) || M.options.has(id);
    const k = known ? M.kindLabel(id) : 'Fuera de la proyección';
    return `<button class="ref ${known ? '' : 'missing'}" data-open="${esc(id)}" title="${esc(k + ' · ' + id)}"><span class="k">${esc(k)}</span><span>${esc(known ? M.name(id) : id)}</span></button>`;
  }).join('')}</div>`;
}

/**
 * Lista filtrable. El texto y el filtro viven en la URL (#/vista?q=…&f=…),
 * por eso volver desde una ficha conserva el estado.
 */
export function listShell(ctx, { placeholder, options = [], optionLabel = 'Todos' }) {
  const q = ctx.params.get('q') || '', f = ctx.params.get('f') || '';
  return `<div class="toolbar">
    <label class="field-search">${icon('search')}<input class="field" type="search" data-filter="q" value="${esc(q)}" placeholder="${esc(placeholder)}" aria-label="${esc(placeholder)}"></label>
    ${options.length ? `<select class="field" data-filter="f" aria-label="Filtrar"><option value="">${esc(optionLabel)}</option>${options.map(([k, l]) => `<option value="${esc(k)}" ${k === f ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>` : ''}
    <span class="result-count" data-count-label aria-live="polite"></span>
  </div><div data-results></div>`;
}

export function wireList(ctx, root, draw, { step = 40 } = {}) {
  const input = root.querySelector('[data-filter="q"]');
  const select = root.querySelector('[data-filter="f"]');
  const out = root.querySelector('[data-results]');
  const label = root.querySelector('[data-count-label]');
  let limit = step, timer;
  const render = () => {
    const q = input?.value.trim() || '', f = select?.value || '';
    const { html, total, unit = 'resultados' } = draw({ q, f, limit });
    label.textContent = `${fmt(total)} ${unit}`;
    out.innerHTML = total ? html + (total > limit ? `<div class="more"><button class="btn" data-more>Mostrar ${fmt(Math.min(step, total - limit))} más · quedan ${fmt(total - limit)}</button></div>` : '')
      : (q || f)
        ? `<div class="empty-state"><p class="h3">No hay registros con estos filtros</p><p class="small">Probá con otra palabra o quitá el filtro.</p></div>`
        : `<div class="empty-state"><p class="h3">Sin registros en esta publicación</p><p class="small">La revisión abierta no trae registros de este tipo.</p></div>`;
  };
  input?.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { limit = step; ctx.setParam('q', input.value.trim()); render(); }, 120); });
  select?.addEventListener('change', () => { limit = step; ctx.setParam('f', select.value); render(); });
  out.addEventListener('click', e => { if (e.target.closest('[data-more]')) { limit += step; render(); } });
  render();
}

export function table(cols, rows) {
  return `<div class="table-wrap"><table class="table"><thead><tr>${cols.map(c => `<th class="${c.num ? 'col-num' : ''}" scope="col">${esc(c.label)}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(r => `<tr data-row="${esc(r.id)}">${r.cells.map((c, i) => `<td class="${cols[i]?.num ? 'col-num' : ''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

/* ── CR-1: tres ejes independientes, nunca promediados ── */
const AXES = [['A', 'Atractivo'], ['E', 'Encaje'], ['V', 'Viabilidad']];

export function axes(M, optionId, { legend = false } = {}) {
  const a = M.E?.assessments?.[optionId]?.axes;
  if (!a) return '<p class="small">Situación actual: sin evaluación CR-1. Es la línea base contra la que se comparan las alternativas.</p>';
  const rows = AXES.map(([k, name], i) => {
    const x = a[k];
    if (!x) return '';
    const lo = Number(x.lower_bound), hi = Number(x.upper_bound);
    const closed = lo === hi;
    const title = `${name}: ${closed ? lo : `entre ${lo} y ${hi}`} sobre 100 · peso de criterios abiertos ${x.open_weight}${x.missing_criteria?.length ? ' · faltan ' + x.missing_criteria.join(', ') : ''}`;
    return `<div class="axis" title="${esc(title)}" role="img" aria-label="${esc(title)}">
      <span class="k">${k}<small>${name}</small></span>
      <span class="axis-track">
        ${[25, 50, 75].map(t => `<span class="tick" style="left:${t}%"></span>`).join('')}
        ${closed ? '' : `<span class="open grow grow-wait" style="left:${lo}%;width:${hi - lo}%;--i:${i}"></span><span class="cap" style="left:${lo}%"></span><span class="cap" style="left:${hi}%"></span>`}
        ${closed ? `<span class="point" style="left:${lo}%"></span>` : ''}
      </span>
      <span class="v">${closed ? lo : `${lo}–${hi}`}</span>
    </div>`;
  }).join('');
  return `<div class="axes">${rows}</div>${legend ? axesLegend() : ''}`;
}

export const axesLegend = () => `<div class="axis-legend" style="margin-top:12px"><span><i class="lg-point"></i>Valor cerrado</span><span><i style="background-image:repeating-linear-gradient(135deg,#191919 0 1px,transparent 1px 5px);opacity:.6"></i>Intervalo: criterios todavía abiertos</span><span>Escala 0–100 por eje · no es probabilidad de éxito</span></div>`;
