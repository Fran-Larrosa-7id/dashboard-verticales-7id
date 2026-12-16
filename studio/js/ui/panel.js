// Panel de ficha apilable. Abrir una referencia desde la ficha apila una hoja
// nueva; «Atrás» desapila; la miga permite saltar a cualquier hoja anterior.
// La lista de fondo nunca se pierde.
import { $, esc } from '../lib/dom.js';
import { activate } from '../lib/motion.js';
import { icon } from './icons.js';
import { renderRecord } from '../views/records.js';

export class Panel {
  constructor(M, { onChange, catalog } = {}) {
    this.M = M; this.onChange = onChange; this.catalog = catalog;
    this.stack = []; this.isOpen = false; this.returnFocus = null;
    this.el = $('#panel'); this.scrim = $('#scrim');
    this.el.addEventListener('click', e => {
      const b = e.target.closest('[data-panel]');
      if (!b) return;
      const act = b.dataset.panel;
      if (act === 'close') this.close();
      else if (act === 'back') this.back();
      else if (act === 'jump') this.jump(Number(b.dataset.i));
    });
    this.el.addEventListener('keydown', e => this.#trap(e));
  }

  get rootId() { return this.stack[0]; }

  open(id, { root = false } = {}) {
    if (!this.isOpen) this.returnFocus = document.activeElement;
    if (root || !this.isOpen) this.stack = [id];
    else if (this.stack.at(-1) !== id) {
      const i = this.stack.indexOf(id);
      this.stack = i >= 0 ? this.stack.slice(0, i + 1) : [...this.stack, id];
    }
    this.#render(root || this.stack.length === 1 ? 'fresh' : 'push');
  }

  back() { if (this.stack.length > 1) { this.stack.pop(); this.#render('pop'); } else this.close(); }
  jump(i) { if (i < this.stack.length - 1) { this.stack = this.stack.slice(0, i + 1); this.#render('pop'); } }

  close({ restoreFocus = true } = {}) {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.el.classList.remove('open'); this.el.setAttribute('aria-hidden', 'true');
    $('.app')?.classList.remove('panel-docked');
    if (!$('#rail')?.classList.contains('open')) this.scrim.classList.remove('open');
    this.onChange?.();
    if (restoreFocus && this.returnFocus?.isConnected) this.returnFocus.focus({ preventScroll: true });
  }

  #render(mode) {
    const M = this.M;
    const id = this.stack.at(-1);
    const rec = renderRecord(M, id, { catalog: this.catalog });
    const names = this.stack.map(x => renderRecord.title(M, x));
    this.el.innerHTML = `
      <div class="panel-bar">
        <button class="icon-btn" data-panel="back" aria-label="${this.stack.length > 1 ? 'Volver a la ficha anterior' : 'Cerrar ficha'}" ${this.stack.length > 1 ? '' : 'disabled'}>${icon('back')}</button>
        <nav class="trail" aria-label="Recorrido de fichas">${names.map((n, i) => `${i ? '<span class="sl">/</span>' : ''}<button data-panel="jump" data-i="${i}" ${i === names.length - 1 ? 'aria-current="true"' : ''} title="${esc(n)}">${esc(n)}</button>`).join('')}</nav>
        <button class="icon-btn" data-panel="close" aria-label="Cerrar ficha">${icon('close')}</button>
      </div>
      <div class="panel-body" id="panel-body">
        <article class="sheet ${mode === 'push' ? 'push' : mode === 'pop' ? 'pop' : ''}" aria-labelledby="sheet-title">
          <div class="kicker">${esc(rec.kind)}${rec.id ? `<span class="id">${esc(rec.id)}</span>` : ''}</div>
          <h2 class="title" id="sheet-title">${esc(rec.title)}</h2>
          ${rec.html}
        </article>
      </div>`;
    const wasOpen = this.isOpen;
    this.isOpen = true;
    this.el.setAttribute('aria-hidden', 'false');
    this.el.classList.add('open');
    this.el.classList.toggle('stacked', this.stack.length > 1);
    this.el.classList.toggle('deep', this.stack.length > 2);
    $('.app')?.classList.add('panel-docked');
    if (matchMedia('(max-width: 1240px)').matches) this.scrim.classList.add('open');
    $('#panel-body').scrollTop = 0;
    activate(this.el);
    rec.after?.(this.el);
    requestAnimationFrame(() => (wasOpen ? $('#sheet-title') : this.el.querySelector('[data-panel="close"]'))?.focus({ preventScroll: true }));
    $('#sheet-title')?.setAttribute('tabindex', '-1');
    this.onChange?.();
  }

  #trap(e) {
    if (e.key !== 'Tab' || !matchMedia('(max-width: 1240px)').matches) return;
    const f = [...this.el.querySelectorAll('button:not([disabled]), a[href], [tabindex="0"]')];
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  }
}
