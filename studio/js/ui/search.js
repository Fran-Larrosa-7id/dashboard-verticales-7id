// Búsqueda global (Ctrl K o /). Resultados agrupados por tipo, navegación con teclado.
import { $, $$, esc, norm, highlight } from '../lib/dom.js';
import { KIND } from '../data/model.js';
import { icon } from './icons.js';

const ORDER = ['organization', 'establishment', 'person', 'opportunity', 'prospect', 'option', 'technology', 'process', 'problem', 'adoption', 'indicator', 'metric', 'task', 'action', 'course', 'gap', 'evidence', 'source', 'relationship', 'concept', 'unit', 'offering', 'calculation'];
const PER_GROUP = 6;

export class Search {
  constructor(M, { onPick }) {
    this.M = M; this.onPick = onPick; this.isOpen = false; this.sel = 0; this.hits = [];
    this.el = $('#search');
    this.items = [...M.index.keys()].map(id => {
      const x = M.byId(id), k = M.kindOf.get(id);
      const title = M.name(id);
      const sub = x.activity || x.professional_context || x.definition || x.description || x.claim || x.need?.text || x.needs?.[0] || x.publisher || x.missing || x.note || '';
      return { id, k, title, sub, hay: norm([title, id, sub, x.geography, x.location?.geography, x.synonyms?.join(' ')].filter(Boolean).join(' ')), t: norm(title) };
    });
    this.el.innerHTML = `
      <div class="search-input">${icon('search')}<input id="search-q" type="search" autocomplete="off" spellcheck="false" placeholder="Organización, persona, tecnología, oportunidad, evidencia o ID" aria-label="Buscar" aria-controls="search-results"><kbd>Esc</kbd></div>
      <div class="search-results" id="search-results" role="listbox" aria-label="Resultados"></div>
      <div class="search-foot"><span><kbd>↑</kbd><kbd>↓</kbd>moverse</span><span><kbd>Enter</kbd>abrir ficha</span><span><kbd>Esc</kbd>cerrar</span></div>`;
    this.input = $('#search-q');
    this.list = $('#search-results');
    this.input.addEventListener('input', () => { this.sel = 0; this.#render(); });
    this.input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); this.#move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); this.#move(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); const h = this.hits[this.sel]; if (h) this.#pick(h.id); }
    });
    this.list.addEventListener('click', e => {
      const b = e.target.closest('[data-hit]'); if (b) this.#pick(b.dataset.hit);
      const s = e.target.closest('[data-suggest]'); if (s) { this.input.value = s.dataset.suggest; this.input.dispatchEvent(new Event('input')); this.input.focus(); }
    });
    this.list.addEventListener('mousemove', e => {
      const b = e.target.closest('[data-hit]'); if (!b) return;
      const i = Number(b.dataset.i); if (i !== this.sel) { this.sel = i; this.#paintSel(false); }
    });
  }

  open() {
    this.returnFocus = document.activeElement;
    this.isOpen = true; this.el.classList.add('open'); $('#scrim').classList.add('open');
    this.input.value = ''; this.sel = 0; this.#render();
    requestAnimationFrame(() => this.input.focus());
  }

  close() {
    this.isOpen = false; this.el.classList.remove('open');
    if (!document.querySelector('#panel.open') && !document.querySelector('#rail.open')) $('#scrim').classList.remove('open');
    this.returnFocus?.focus?.({ preventScroll: true });
  }

  #pick(id) { this.isOpen = false; this.el.classList.remove('open'); this.onPick(id); }

  #suggestions() {
    const M = this.M, out = [];
    const firstOpp = M.opportunities[0];
    if (firstOpp) for (const p of M.prospectsOfOpp(firstOpp.id).slice(0, 2)) out.push(M.prospectName(p));
    const tech = M.domain.find(x => x.kind === 'technology' && M.sector.adoptions.some(a => a.technology_id === x.id));
    if (tech) out.push(tech.label);
    if (firstOpp) out.push(firstOpp.title.split(' ').slice(0, 3).join(' '));
    return [...new Set(out)].slice(0, 4);
  }

  #render() {
    const q = this.input.value.trim();
    if (!q) {
      this.hits = [];
      this.list.innerHTML = `<div class="search-empty"><p class="small">Buscá por nombre o por ID. Por ejemplo:</p><div class="search-suggest">${this.#suggestions().map(s => `<button class="ref" data-suggest="${esc(s)}"><span>${esc(s)}</span></button>`).join('')}</div></div>`;
      return;
    }
    const nq = norm(q);
    const scored = [];
    for (const it of this.items) {
      if (!it.hay.includes(nq)) continue;
      const score = it.t.startsWith(nq) ? 0 : it.t.includes(nq) ? 1 : norm(it.id) === nq ? 0 : 2;
      scored.push({ ...it, score });
    }
    const groups = new Map();
    for (const k of ORDER) groups.set(k, []);
    scored.sort((a, b) => a.score - b.score || a.title.length - b.title.length);
    for (const h of scored) (groups.get(h.k) || groups.set(h.k, []).get(h.k)).push(h);
    this.hits = [];
    let html = '';
    for (const [k, arr] of groups) {
      if (!arr.length) continue;
      html += `<div class="search-group">${esc(KIND[k] || 'Registro')} <span class="num">· ${arr.length}</span></div>`;
      for (const h of arr.slice(0, PER_GROUP)) {
        const i = this.hits.length; this.hits.push(h);
        html += `<button class="search-hit" role="option" data-hit="${esc(h.id)}" data-i="${i}" id="hit-${i}"><span><b>${highlight(h.title, q)}</b>${h.sub ? `<span class="tiny">${esc(String(h.sub).slice(0, 140))}</span>` : ''}</span><span class="id">${esc(h.id)}</span></button>`;
      }
    }
    this.list.innerHTML = html || `<div class="search-empty"><p class="h3">Sin coincidencias para «${esc(q)}»</p><p class="small" style="margin-top:6px">Probá con otra parte del nombre o con el ID del registro.</p></div>`;
    this.#paintSel(true);
  }

  #move(d) { if (!this.hits.length) return; this.sel = (this.sel + d + this.hits.length) % this.hits.length; this.#paintSel(true); }

  #paintSel(scroll) {
    $$('.search-hit', this.list).forEach(b => b.setAttribute('aria-selected', String(Number(b.dataset.i) === this.sel)));
    const cur = $(`#hit-${this.sel}`, this.list);
    if (cur) { this.input.setAttribute('aria-activedescendant', cur.id); if (scroll) cur.scrollIntoView({ block: 'nearest' }); }
  }
}
