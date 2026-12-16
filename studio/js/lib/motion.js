// Sistema de movimiento 7iDeas: entra una vez, explica, nunca oculta contenido.
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let revealObserver, loopObserver;
const seen = new WeakSet();

function ensureObservers() {
  if (revealObserver) return;
  revealObserver = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('in');
      if (e.target.dataset.count) countUp(e.target);
      revealObserver.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });

  loopObserver = new IntersectionObserver(entries => {
    for (const e of entries) e.target.classList.toggle('play', e.isIntersecting);
  }, { threshold: 0.15 });
}

/**
 * Activa las entradas de una vista recién renderizada. Sólo animan los elementos
 * que están por debajo del pliegue; lo visible al montar queda en su estado final
 * (salvo `animateVisible`, usado en el primer montaje del inicio).
 */
export function activate(root, { animateVisible = false } = {}) {
  ensureObservers();
  const vh = innerHeight;
  const rm = reducedMotion();
  root.querySelectorAll('.reveal, .grow-wait, [data-count]').forEach((el, i) => {
    if (seen.has(el)) return;
    seen.add(el);
    if (rm) { el.classList.add('in'); return; }
    const top = el.getBoundingClientRect().top;
    if (top < vh * 0.96 && !animateVisible) {
      el.classList.add('in');
      return;
    }
    if (top < vh * 0.96 && animateVisible) {
      if (el.dataset.count) el.textContent = '0';
      requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.add('in'); if (el.dataset.count) countUp(el); }));
      return;
    }
    if (el.dataset.count) el.textContent = '0';
    revealObserver.observe(el);
  });
  root.querySelectorAll('.loop').forEach(el => loopObserver.observe(el));
}

const easeOutQuint = t => 1 - Math.pow(1 - t, 5);
const nf = new Intl.NumberFormat('es-AR');

export function countUp(el) {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target) || el.dataset.counted) return;
  el.dataset.counted = '1';
  if (reducedMotion() || target === 0) { el.textContent = nf.format(target); return; }
  const dur = Math.min(1200, 950 + target / 4);
  const t0 = performance.now();
  const step = now => {
    const t = Math.min(1, (now - t0) / dur);
    el.textContent = nf.format(Math.round(target * easeOutQuint(t)));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
