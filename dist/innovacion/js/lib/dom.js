// Utilidades de presentación. Todo texto de datos pasa por esc(): los JSON
// contienen texto de fuentes externas y se tratan como no confiables.

export const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const attr = esc;

const nf = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 });
export const fmt = x => typeof x === 'number' && Number.isFinite(x) ? nf.format(x) : (x == null || x === '' ? 'Sin dato' : String(x));
export const pct = (a, b) => b ? new Intl.NumberFormat('es-AR', { style: 'percent', maximumFractionDigits: 1 }).format(a / b) : '—';

export function fmtDate(s) {
  if (!s) return 'Sin fecha';
  const m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : String(s);
}

export const norm = x => String(x ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const matches = (q, ...xs) => !q || norm(xs.flat().filter(Boolean).join(' ')).includes(norm(q));

export function highlight(text, q) {
  const t = String(text ?? '');
  if (!q) return esc(t);
  const n = norm(t), nq = norm(q);
  const i = n.indexOf(nq);
  if (i < 0) return esc(t);
  return esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length));
}

export const safeUrl = u => /^https?:\/\//i.test(String(u ?? '')) ? String(u) : null;

const STATUS = {
  verified: 'Verificado', documented: 'Documentado', unknown: 'Desconocido', planned: 'Pendiente', partial: 'Parcial',
  hypothesis: 'Hipótesis', documentary_support: 'Respaldo documental', documented_unknown_validity: 'Documentado · vigencia sin confirmar',
  evaluated: 'Evaluada', inconclusive: 'Sin preferencia concluyente', current: 'Vigente', historical: 'Histórico', observed: 'Observado',
  derived: 'Derivado', interpretation: 'Interpretación', public_body: 'Organismo público', company: 'Empresa', private_company: 'Empresa privada',
  association: 'Asociación', chamber: 'Cámara', cooperative: 'Cooperativa', other: 'Otra forma', nonprofit: 'Sin fines de lucro',
  none: 'Sin permiso específico registrado', contact_authorization: 'Autorización de contacto', commercial_decision: 'Decisión comercial',
  human_validation: 'Validación humana', need_impact: 'Necesidad e impacto', payment: 'Disposición a pagar', technical_feasibility: 'Viabilidad técnica',
  operational_feasibility: 'Viabilidad operativa', access: 'Acceso', interview: 'Entrevista', document_review: 'Revisión documental',
  baseline: 'Situación actual', proposal: 'Propuesta', alternative: 'Alternativa', status_quo: 'Situación vigente', competitor: 'Competidor',
  substitute: 'Sustituto', supported: 'Con respaldo', unsupported: 'Sin respaldo', high: 'Alta', medium: 'Media', low: 'Baja',
  operator: 'Opera', founder: 'Fundador', director: 'Dirige', member_of_association: 'Miembro de', published: 'Publicado', statistic: 'Estadística',
  announced_feature: 'Función anunciada', ready_for_review: 'Listo para revisión', internal: 'Interna', external: 'Externa', blocked: 'Bloqueado',
  severity: 'Severidad', differentiation: 'Diferenciación', capability: 'Capacidad', repeatability: 'Repetibilidad',
  external_feasibility: 'Factibilidad externa', unexamined: 'Sin examinar', offer: 'Oferta', ally: 'Aliado', direct: 'Directo',
  indirect: 'Indirecto', internal: 'Interno', investment_authorization: 'Autorización de inversión', material_claim: 'Afirmación material',
  contradictory: 'Contradictoria', insufficient_evidence: 'Evidencia insuficiente', percentage_change: 'Variación porcentual',
  product: 'Producto', ratio: 'Cociente', sum: 'Suma', documented_record: 'Registro documentado', locality: 'Localidad', site: 'Sede',
  enterprise_problem_documented: 'Problema de empresa documentado', sector_problem_documented: 'Problema sectorial documentado',
  inferred_need: 'Necesidad inferida', informacion_y_datos: 'Información y datos', economicas: 'Económicas', regulatorias: 'Regulatorias',
  tecnologicas: 'Tecnológicas', logisticas: 'Logísticas', confianza_insuficiente: 'Confianza insuficiente',
  intervalos_superpuestos_o_compensaciones: 'Intervalos superpuestos o compensaciones entre ejes',
  not_started: 'Sin iniciar', in_progress: 'En curso', insufficient: 'Insuficiente', sufficient: 'Suficiente', open: 'Abierto',
};
export const statusLabel = s => STATUS[s] || (s == null ? 'Sin dato' : String(s).replace(/^x_/, '').replaceAll('_', ' ').replace(/^\w/, c => c.toUpperCase()));

/** Clase visual por estado: verificado / documentado / hipótesis / pendiente / ausente. */
export function statusClass(s) {
  if (['verified', 'current', 'observed', 'sufficient'].includes(s)) return 'verified';
  if (['documented', 'documentary_support', 'evaluated', 'published', 'derived', 'supported'].includes(s)) return 'documented';
  if (['hypothesis', 'interpretation', 'inconclusive', 'documented_unknown_validity', 'partial', 'contradictory', 'insufficient_evidence', 'inferred_need'].includes(s)) return 'hypothesis';
  if (s === 'unexamined') return 'absent';
  if (['planned', 'pending', 'not_started', 'ready_for_review'].includes(s)) return 'pending';
  if (['unknown', 'historical', 'none', null, undefined, 'unsupported'].includes(s)) return 'absent';
  return 'documented';
}
export const tag = (text, cls = '') => `<span class="tag ${cls}">${esc(text)}</span>`;
export const statusTag = s => tag(statusLabel(s), statusClass(s));

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

let toastTimer;
export function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

export function download(name, text, type = 'text/markdown;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
