// Fichas del panel lateral, una por tipo de registro. Toda referencia es un botón
// que apila la ficha referida; las referencias que no existen en la proyección
// se muestran como tales, nunca como verificadas.
import { esc, fmt, fmtDate, statusLabel, statusTag, tag, safeUrl, $ } from '../lib/dom.js';
import { icon } from '../ui/icons.js';
import { chainScene } from '../ui/scenes.js';
import { refs, axes, axesLegend } from './common.js';
import { documents } from './knowledge.js';

const block = (title, html, aside = '') => html ? `<section class="block"><h3 class="block-h"><span>${esc(title)}</span>${aside}</h3>${html}</section>` : '';
const para = (t, cls = 'body') => t ? `<p class="${cls}">${esc(t)}</p>` : '';
const bullets = list => (list || []).filter(Boolean).length ? `<ul class="bullets">${list.filter(Boolean).map(x => `<li><span>${esc(typeof x === 'string' ? x : x.text || x.label || JSON.stringify(x))}</span></li>`).join('')}</ul>` : '';
const facts = rows => { const r = rows.filter(([, v]) => v != null && v !== ''); return r.length ? `<dl class="facts">${r.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join('')}</dl>` : ''; };
const rowBtn = (id, title, sub = '') => `<li><button data-open="${esc(id)}"><span><b>${esc(title)}</b>${sub ? `<span class="small" style="display:block">${esc(sub)}</span>` : ''}</span>${icon('arrow')}</button></li>`;
const rowsList = items => items.length ? `<ul class="rows">${items.join('')}</ul>` : '';

function claim(M, c, { title } = {}) {
  if (!c) return '';
  const cls = c.class || c.status;
  return `<div class="claim">${title ? `<b style="font-size:14px">${esc(title)}</b>` : ''}<div class="tags" style="margin-top:${title ? 8 : 0}px">${statusTag(cls)}</div>
    ${c.text ? `<p>${esc(c.text)}</p>` : ''}
    ${(c.limits || []).length ? `<p class="limits">Límites: ${esc(c.limits.join(' · '))}</p>` : ''}
    ${(c.refs || []).length ? refs(M, c.refs) : ''}</div>`;
}

const TITLES = {
  __identity: 'Identidad y límites', __markets: 'Mercados disponibles',
};

function titleOf(M, id) {
  if (TITLES[id]) return TITLES[id];
  if (id.startsWith('__doc:')) return documents(M)[Number(id.slice(6))]?.title || 'Documento';
  const k = M.kindOf.get(id);
  const x = M.byId(id);
  if (!x) return id;
  if (k === 'evidence') return x.claim.length > 60 ? x.claim.slice(0, 58) + '…' : x.claim;
  if (k === 'task') return x.hypothesis.length > 60 ? x.hypothesis.slice(0, 58) + '…' : x.hypothesis;
  if (k === 'action') return x.task.length > 60 ? x.task.slice(0, 58) + '…' : x.task;
  return M.name(id);
}

export function renderRecord(M, id, opts = {}) {
  if (id === '__identity') return identity(M);
  if (id === '__markets') return markets(M, opts.catalog);
  if (id.startsWith('__doc:')) return doc(M, Number(id.slice(6)));
  const x = M.byId(id);
  if (!x) return missing(M, id);
  const k = M.kindOf.get(id);
  const fn = R[k] || R.domain;
  return { kind: M.kindLabel(id), id, title: titleOf(M, id), ...fn(M, x, id) };
}
renderRecord.title = titleOf;

function missing(M, id) {
  const cit = Object.values(M.C?.citations || {}).find(c => c.id === id);
  if (cit) return { kind: cit.label || 'Cita', id, title: cit.source || id, html: `<div class="tags">${statusTag(cit.status)}</div>${para(cit.text, 'lead')}${facts([['Editor', esc(cit.publisher)], ['Alcance', esc(cit.scope)], [cit.date_label || 'Fecha', esc(fmtDate(cit.date))]])}${cit.source_id && M.byId(cit.source_id) ? block('Fuente', rowsList([rowBtn(cit.source_id, M.name(cit.source_id))])) : ''}` };
  return { kind: 'Referencia', id, title: id, html: `<div class="notice" style="margin-top:20px">${icon('warn')}<div><b>Referencia fuera de la proyección disponible.</b> El análisis la cita, pero el registro no está en los JSON cargados (por ejemplo, un recurso del perfil empresarial). No se muestra como verificado.</div></div>` };
}

const R = {
  organization(M, x, id) { return entity(M, x, id, 'organization'); },
  establishment(M, x, id) { return entity(M, x, id, 'establishment'); },
  person(M, x, id) { return entity(M, x, id, 'person'); },

  opportunity(M, o, id) {
    const s = M.seqByOpp.get(id);
    const pros = M.prospectsOfOpp(id);
    return { html: `
      <div class="tags">${tag('Hipótesis comercial', 'hypothesis')}${s ? tag(`${s.order}.º en la secuencia de validación`, 'plain') : ''}${o.segment?.label ? tag(o.segment.label, 'plain') : ''}</div>
      ${block('Necesidad analizada', claim(M, o.need))}
      ${s ? block('Qué falta demostrar', para(s.uncertainty)) : ''}
      ${s ? block('Prueba propuesta', para(s.action) + (s.effort ? para(s.effort, 'small') : '')) : ''}
      ${s ? block('Cómo cambia la decisión', `<div class="claim"><p style="margin-top:0">${esc(s.decision_effect)}</p></div>`) : ''}
      ${s?.evidence_needed ? block('Evidencia mínima', para(s.evidence_needed)) : ''}
      ${block('Alternativas y situación actual', `<p class="small" style="margin-bottom:14px">Cada eje va de 0 a 100 y se lee por separado. Los intervalos expresan criterios todavía abiertos.</p>${axesLegend()}<div style="height:14px"></div>` +
        o.options.map(op => `<div class="option-block"><div class="head"><div><b>${esc(op.title)}</b><div class="id">${esc(op.id)}</div></div>${tag(statusLabel(op.kind), op.kind === 'baseline' ? 'plain' : 'hypothesis')}</div>${axes(M, op.id)}<button class="link" data-open="${esc(op.id)}" style="margin-top:14px">Ver la evaluación ${icon('arrow')}</button></div>`).join(''))}
      ${block(`Organizaciones para contrastar · ${pros.length}`, rowsList(pros.map(p => rowBtn(p.id, M.prospectName(p), p.needs?.[0]))) || '<p class="small">Sin prospectos vinculados.</p>')}
      ${block(`Competidores y sustitutos · ${(o.competition || []).length}`, (o.competition || []).map(c => `<div class="claim"><b style="font-size:14px">${esc(c.label)}</b><div class="tags" style="margin-top:8px">${tag(statusLabel(c.kind), 'plain')}${tag('Adopción: ' + statusLabel(c.adoption).toLowerCase(), 'absent')}</div>${c.positioning?.text ? `<p>${esc(c.positioning.text)}</p>` : ''}${(c.positioning?.refs || []).length ? refs(M, c.positioning.refs) : ''}</div>`).join(''))}
      ${block('Riesgos y límites', bullets([...(o.risks || []), ...(o.limits || [])]))}
      ${block('Hallazgos y respaldo', (o.claims || []).map(c => claim(M, c)).join(''))}
      ${block('Procesos, tecnologías y problemas', refs(M, [...(o.process_refs || []), ...(o.tech_refs || []), ...(o.problem_refs || [])]))}` };
  },

  option(M, op, id) {
    const a = M.E?.assessments?.[id];
    const cmp = (M.E?.comparisons || []).filter(c => (c.options || []).includes(id));
    return { html: `
      <div class="tags">${tag(statusLabel(op.kind), op.kind === 'baseline' ? 'plain' : 'hypothesis')}${cmp.length ? tag(cmp.every(c => c.status === 'inconclusive') ? 'Sin preferencia concluyente' : 'Con comparación', 'hypothesis') : ''}</div>
      ${block('Evaluación CR-1', axes(M, id, { legend: true }) + (a?.conclusion ? `<div class="claim" style="margin-top:16px"><p style="margin-top:0">${esc(a.conclusion)}</p></div>` : ''))}
      ${a ? block('Criterios pendientes', bullets(Object.entries(a.axes).flatMap(([k, v]) => (v.missing_criteria || []).map(m => `${k} · ${statusLabel(m)} · peso abierto ${v.open_weight}`))) || '<p class="small">Todos los criterios evaluados.</p>') : ''}
      ${block('Qué propone', claim(M, op.value))}
      ${block('Costo y economía', claim(M, op.cost))}
      ${a?.maturity ? block('Madurez por dimensión', rowsList(Object.entries(a.maturity).map(([k, v]) => `<li><div class="row-static"><span><b>${esc(statusLabel(k))}</b><span class="small" style="display:block">${esc(v.next_transition || '')}</span></span>${statusTag(v.status)}</div></li>`))) : ''}
      ${a?.potential_blocks?.length ? block('Bloqueos potenciales', a.potential_blocks.map(b => `<div class="claim"><p style="margin-top:0"><b>${esc(b.reason)}</b></p>${b.resolution ? `<p class="limits">Cómo se resuelve: ${esc(b.resolution)}</p>` : ''}${refs(M, b.refs)}</div>`).join('')) : ''}
      ${cmp.length ? block('Comparaciones', rowsList(cmp.map(c => `<li><div class="row-static"><span><b>${esc(c.options.map(o => M.options.get(o)?.title || o).join(' vs. '))}</b><span class="small" style="display:block">${esc(statusLabel(c.reason))}</span></span>${statusTag(c.status)}</div></li>`))) : ''}
      ${block('Supuestos', bullets(op.assumptions))}
      ${block('Barreras', bullets(op.barriers))}
      ${block('Oportunidad', rowsList([rowBtn(op.opportunity_id, M.name(op.opportunity_id))]))}` };
  },

  prospect(M, p, id) {
    const tasks = (M.A?.validation_tasks || []).filter(t => t.prospect_id === id);
    return { title: M.prospectName(p), html: `
      <div class="tags">${tag('Prospecto documental', 'hypothesis')}${tag('Sin contacto autorizado', 'absent')}</div>
      ${block('Organización', rowsList([rowBtn(p.organization_ref.id, M.name(p.organization_ref.id), M.kindLabel(p.organization_ref.id))]))}
      ${block('Oportunidad', rowsList([rowBtn(p.opportunity_id, M.name(p.opportunity_id))]))}
      ${block('Hipótesis', bullets(p.needs))}
      ${block('Por qué es relevante', claim(M, p.access))}
      ${block('Próxima validación', para(p.next_validation))}
      ${block('Roles documentados o inferidos', (p.roles || []).length ? p.roles.map(r => `<div class="claim"><b style="font-size:14px">${esc(r.label)}</b>${r.reason ? `<p>${esc(r.reason)}</p>` : ''}${refs(M, [...(r.refs || []), ...(r.person_ref ? [r.person_ref] : [])])}</div>`).join('') : '<p class="small">Sin responsable comprobado en la ficha.</p>')}
      ${tasks.length ? block(`Pruebas vinculadas · ${tasks.length}`, rowsList(tasks.map(t => rowBtn(t.id, t.hypothesis, 'Pendiente')))) : ''}` };
  },

  task(M, t) {
    return { html: `
      <div class="tags">${tag('Pendiente', 'pending')}${tag('Permiso: ' + statusLabel(t.permission).toLowerCase(), 'absent')}${tag(statusLabel(t.dimension), 'plain')}</div>
      ${block('Qué decisión cambia', para(t.selection))}
      ${block('A quién y cómo', para(t.role) + facts([['Instrumento', esc(statusLabel(t.instrument))], ['Alcance', esc(t.denominator)], ['Período', esc(t.period)]]))}
      ${block('Preguntas', bullets(t.questions))}
      ${block('Evidencia mínima', para(t.expected_evidence))}
      ${block('Criterio', `<div class="pair"><div class="go"><p class="h">${icon('check')}Avanzar si</p><p class="small" style="color:var(--ink)">${esc(t.acceptance || 'Sin dato')}</p></div><div><p class="h">${icon('cross')}Descartar o reformular si</p><p class="small" style="color:var(--ink)">${esc(t.rejection || 'Sin dato')}</p></div></div>`)}
      ${block('Contexto', rowsList([t.opportunity_id && rowBtn(t.opportunity_id, M.name(t.opportunity_id), 'Oportunidad'), t.option_id && rowBtn(t.option_id, M.options.get(t.option_id)?.title || t.option_id, 'Alternativa'), t.prospect_id && rowBtn(t.prospect_id, M.name(t.prospect_id), 'Prospecto')].filter(Boolean)))}` };
  },

  action(M, a) {
    return { html: `
      <div class="tags">${tag('Condicionada', 'hypothesis')}${tag(a.approval_kind ? 'Permiso: ' + statusLabel(a.approval_kind).toLowerCase() : 'Sin permiso específico registrado', 'absent')}</div>
      ${block('Ficha', facts([['Responsable propuesto', esc(a.proposed_owner)], ['Horizonte', esc(a.when)], ['Curso', a.course_id ? `<button class="textlink" data-open="${esc(a.course_id)}">${esc(M.name(a.course_id))}</button>` : '']]))}
      ${block('Recursos', bullets(a.resources))}
      ${a.indicator ? block('Indicador de revisión', facts([['Indicador', esc(a.indicator.name)], ['Meta', esc(a.indicator.target)], ['Denominador', esc(a.indicator.denominator)], ['Período', esc(a.indicator.period)]])) : ''}
      ${block('Resultado esperado', para(a.review))}
      ${block('Condiciones', facts([['Avanzar', esc(a.advance)], ['Suspender', esc(a.suspend)], ['Reformular', esc(a.reformulate)], ['Descartar', esc(a.discard)]]))}
      ${(a.dependencies || []).length ? block('Dependencias', refs(M, a.dependencies)) : ''}` };
  },

  course(M, c, id) {
    const acts = (M.A?.strategy?.actions || []).filter(a => a.course_id === id);
    return { html: `
      <div class="tags">${tag('Curso posible', 'hypothesis')}</div>
      ${block('Condición', para(c.condition))}
      ${block('Contraste', para(c.tradeoff))}
      ${block('Riesgos', bullets(c.risks))}
      ${block('Alternativas que involucra', rowsList((c.option_ids || []).map(o => rowBtn(o, M.options.get(o)?.title || o, M.name(M.options.get(o)?.opportunity_id)))))}
      ${acts.length ? block(`Acciones · ${acts.length}`, rowsList(acts.map(a => rowBtn(a.id, a.task, a.proposed_owner)))) : ''}` };
  },

  evidence(M, e) {
    const src = M.byId(e.source_id);
    return { html: `
      <div class="tags">${statusTag(e.status)}${e.confidence ? tag('Confianza ' + statusLabel(e.confidence).toLowerCase(), 'plain') : ''}${e.claim_kind ? tag(statusLabel(e.claim_kind), 'plain') : ''}</div>
      <figure style="margin:24px 0 0;max-width:380px" class="chain-fig">${chainScene()}</figure>
      ${block('Afirmación documentada', `<p class="lead" style="margin-top:0">${esc(e.claim)}</p>`)}
      ${block('Alcance', facts([['Alcance', esc(e.scope)], ['Período', esc(e.period)], ['Geografía', esc(e.geography)], ['Unidad', esc(e.unit)]]))}
      ${block('Límite de interpretación', para(e.caveat))}
      ${block('Fuente original', src ? rowsList([rowBtn(e.source_id, src.title, src.publisher)]) : `<p class="small">${tag('Fuente no resuelta', 'absent')} ${esc(e.source_id)}</p>`)}` ,
      after(el) { const s = el.querySelector('.sc-chain'); if (s) requestAnimationFrame(() => requestAnimationFrame(() => s.classList.add('in'))); } };
  },

  source(M, s, id) {
    const ev = M.research.evidence.filter(e => e.source_id === id);
    const url = safeUrl(s.url);
    return { html: `
      ${block('Ficha', facts([['Editor', esc(s.publisher)], ['Publicación', esc(s.published_at ? fmtDate(s.published_at) : 'No informada')], ['Consulta', esc(fmtDate(s.accessed_at))]]))}
      ${url ? `<p style="margin-top:18px"><a class="btn small external" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Abrir la fuente externa ${icon('external')}</a></p><p class="tiny" style="margin-top:8px;overflow-wrap:anywhere">${esc(url)}</p>` : ''}
      ${block(`Evidencias que la citan · ${ev.length}`, rowsList(ev.map(e => rowBtn(e.id, e.claim, [e.scope, e.period].filter(Boolean).join(' · ')))) || '<p class="small">Ninguna evidencia de esta edición cita la fuente.</p>')}` };
  },

  gap(M, g) {
    return { title: g.topic, html: `<div class="tags">${tag('Vacío documentado', 'absent')}</div>${block('Qué falta', para(g.missing))}<p class="small" style="margin-top:24px">Registrado en las limitaciones de la investigación (research.json). Mientras siga abierto, las conclusiones que dependen de este dato quedan condicionadas.</p>` };
  },

  metric(M, m, id) {
    const calcs = M.calculations.filter(c => (c.inputs || []).some(i => i.id === id));
    return { html: `
      <div class="tags">${statusTag(m.classification)}${m.origin ? tag(statusLabel(m.origin), 'plain') : ''}</div>
      <div class="big-value" style="padding-left:0"><span class="v">${fmt(m.value)}</span><span class="small">${esc(M.name(m.unit_id))}</span></div>
      ${block('Contexto', facts([['Período', esc(m.period?.label)], ['Universo', esc(m.scope?.label)], ['Indicador', `<button class="textlink" data-open="${esc(m.indicator_id)}">${esc(M.name(m.indicator_id))}</button>`]]))}
      ${block('Limitaciones', bullets(m.limitations))}
      ${block('Fuentes', refs(M, m.source_ids))}
      ${calcs.length ? block('Cálculos que lo usan', rowsList(calcs.map(c => rowBtn(c.id, M.name(c.indicator_id), `${fmt(c.result?.value)} ${M.name(c.result?.unit_id)}`)))) : ''}` };
  },

  calculation(M, c) {
    return { html: `
      <div class="tags">${statusTag(c.classification)}${c.confidence ? tag('Confianza ' + statusLabel(c.confidence).toLowerCase(), 'plain') : ''}</div>
      <div class="big-value" style="padding-left:0"><span class="v">${fmt(c.result?.value)}</span><span class="small">${esc(M.name(c.result?.unit_id))}</span></div>
      ${block('Operación', para(statusLabel(c.operation)))}
      ${block('Valores de entrada', rowsList((c.inputs || []).map(i => rowBtn(i.id, M.name(i.id), M.byId(i.id) ? `${fmt(M.byId(i.id).value)} ${M.name(M.byId(i.id).unit_id)} · ${M.byId(i.id).period?.label || ''}` : ''))))}
      ${block('Supuestos', bullets(c.assumptions))}
      ${block('Limitaciones', bullets(c.limitations))}` };
  },

  relationship(M, r, id) {
    const det = M.sector.relationship_details.find(d => d.relationship_id === id);
    const ct = M.relationshipTypes.find(t => t.name === r.type);
    return { html: `
      <div class="tags">${statusTag(r.verification_status)}${tag(statusLabel(r.type), 'plain')}</div>
      ${block('Tipo de vínculo', para(ct?.description || statusLabel(r.type)))}
      ${block('Entidades', rowsList([rowBtn(r.subject.id, M.name(r.subject.id), M.kindLabel(r.subject.id) + ' · sujeto'), rowBtn(r.object.id, M.name(r.object.id), M.kindLabel(r.object.id) + ' · objeto')]))}
      ${block('Fuentes y evidencias', refs(M, [...(r.source_ids || []), ...(det?.evidence_ids || [])]))}` };
  },

  adoption(M, a) {
    return { html: `
      <div class="tags">${statusTag(a.status)}</div>
      ${block('Qué se documentó', para(a.note))}
      ${block('Tecnología y usuario', rowsList([rowBtn(a.technology_id, M.name(a.technology_id), 'Tecnología'), rowBtn(a.entity?.id, M.name(a.entity?.id), M.kindLabel(a.entity?.id))]))}
      ${block('Procesos', refs(M, a.process_ids))}
      ${block('Evidencias', refs(M, a.evidence_ids))}` };
  },

  offering(M, o) {
    return { title: `${M.name(o.technology_id)}${o.provider_id ? ' · ' + M.name(o.provider_id) : ''}`, html: `
      <div class="tags">${tag(statusLabel(o.kind), 'hypothesis')}${tag('Oferta, no adopción', 'absent')}</div>
      ${block('Lo que declara el proveedor', para(o.claim))}
      ${block('Tecnología y proveedor', rowsList([rowBtn(o.technology_id, M.name(o.technology_id), 'Tecnología'), o.provider_id && rowBtn(o.provider_id, M.name(o.provider_id), 'Proveedor')].filter(Boolean)))}
      ${block('Procesos', refs(M, o.process_ids))}
      ${block('Evidencias', refs(M, o.evidence_ids))}
      ${o.observed_at ? `<p class="tiny" style="margin-top:20px">Observado el ${esc(fmtDate(o.observed_at))}.</p>` : ''}` };
  },

  problem(M, p) {
    return { html: `
      <div class="tags">${tag(statusLabel(p.classification), 'documented')}${(p.categories || []).map(c => tag(statusLabel(c), 'plain')).join('')}</div>
      ${block('Descripción', para(p.description))}
      ${p.scope?.entity ? block('Dónde', rowsList([rowBtn(p.scope.entity.id, M.name(p.scope.entity.id), [M.kindLabel(p.scope.entity.id), p.scope.geography].filter(Boolean).join(' · '))])) : ''}
      ${block('Procesos', refs(M, p.process_ids))}
      ${block('Evidencias', refs(M, p.evidence_ids))}` };
  },

  domain(M, d, id) {
    const adoptions = d.kind === 'technology' ? M.sector.adoptions.filter(a => a.technology_id === id) : [];
    const offers = d.kind === 'technology' ? M.sector.offerings.filter(o => o.technology_id === id) : [];
    const metrics = d.kind === 'indicator' ? M.metrics.filter(m => m.indicator_id === id) : [];
    return { title: d.label || d.name || id, html: `
      <div class="tags">${statusTag(d.verification_status)}${tag(M.kindLabel(id), 'plain')}</div>
      ${para(d.definition || d.description || d.note, 'lead')}
      ${(d.synonyms || []).length ? block('También se lo llama', `<p class="body">${esc(d.synonyms.join(' · '))}</p>`) : ''}
      ${d.kind === 'technology' ? block(`Adopción documentada · ${adoptions.length}`, rowsList(adoptions.map(a => rowBtn(a.id, M.name(a.entity?.id), statusLabel(a.status)))) || '<p class="small">Sin adopciones documentadas: que exista la tecnología no prueba que alguien la use.</p>') : ''}
      ${offers.length ? block(`Ofertas · ${offers.length}`, rowsList(offers.map(o => rowBtn(o.id, o.provider_id ? M.name(o.provider_id) : 'Oferta', o.claim)))) : ''}
      ${metrics.length ? block(`Valores · ${metrics.length}`, rowsList(metrics.map(m => rowBtn(m.id, `${fmt(m.value)} ${M.name(m.unit_id)}`, [m.period?.label, m.scope?.label].filter(Boolean).join(' · '))))) : ''}
      ${block('Respaldo documental', refs(M, [...(d.source_ids || []), ...(d.evidence_ids || []), ...(d.example_evidence_ids || [])]))}` };
  },
};

function entity(M, x, id, kind) {
  const rels = M.relsOf(id);
  const pros = M.prospectsOfOrg(id);
  const det = M.sector.entity_details.filter(d => d.entity?.id === id);
  const segs = M.segmentsOf(id).map(s => M.research.segments.find(g => g.id === s)?.name).filter(Boolean);
  const adoptions = M.sector.adoptions.filter(a => a.entity?.id === id);
  const groups = new Map();
  for (const r of rels) {
    const other = r.subject.id === id ? r.object.id : r.subject.id;
    const key = M.kindLabel(other);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(rowBtn(r.id, M.name(other), `${M.relationshipTypes.find(t => t.name === r.type)?.description || statusLabel(r.type)} · ${statusLabel(r.verification_status)}`));
  }
  return { title: x.name || x.public_name, html: `
    <div class="tags">${statusTag(x.verification_status)}${kind === 'organization' ? tag(statusLabel(x.classification), 'plain') : ''}${x.facility_type ? tag(x.facility_type, 'plain') : ''}${pros.length ? tag(`Prospecto en ${pros.length} oportunidad${pros.length > 1 ? 'es' : ''}`, 'hypothesis') : ''}</div>
    ${para(x.activity || x.professional_context, 'lead')}
    ${block('Ficha', facts([
      ['Ubicación', esc([x.geography || x.location?.geography, x.location?.public_address].filter(Boolean).join(' · ') || 'No informada en este registro')],
      ['Segmentos', segs.length ? esc(segs.join(' · ')) : null],
      ['Estado operativo', x.operating_status ? esc(statusLabel(x.operating_status)) : null],
      ['Precisión', x.location?.precision ? esc(x.location.precision === 'site' ? 'Sede' : statusLabel(x.location.precision)) : null],
    ]))}
    ${kind === 'organization' ? `<p style="margin-top:18px"><a class="btn small" href="#/grafo?o=${encodeURIComponent(id)}">${icon('graph')}Ver en el mapa de relaciones</a></p>` : ''}
    ${pros.length ? block('Oportunidades comerciales vinculadas', rowsList(pros.map(p => rowBtn(p.id, M.name(p.opportunity_id), p.needs?.[0])))) : (kind === 'organization' && M.A ? block('Oportunidades comerciales vinculadas', '<p class="small">No aparece como prospecto en esta revisión comercial.</p>') : '')}
    ${[...groups].map(([k, items]) => block(`${k === 'Organización' ? 'Organizaciones' : k === 'Establecimiento' ? 'Sedes' : k === 'Persona' ? 'Personas' : k} vinculadas · ${items.length}`, rowsList(items))).join('')}
    ${adoptions.length ? block('Tecnología documentada', rowsList(adoptions.map(a => rowBtn(a.id, M.name(a.technology_id), statusLabel(a.status))))) : ''}
    ${block('Fuentes y evidencias', refs(M, [...(x.source_ids || []), ...det.flatMap(d => d.evidence_ids || [])]))}` };
}

function identity(M) {
  const rp = M.bundle.research.info, cp = M.bundle.commercial?.info;
  const pub = M.A?.inputs?.publication, prof = M.A?.inputs?.profile;
  const integ = i => i.state === 'verified' ? tag('Huella SHA-256 verificada', 'verified') : i.state === 'unverifiable' ? tag('No verificable en este contexto', 'absent') : tag('Sin huella registrada en el catálogo', 'absent');
  const mono = s => `<span style="font-variant-numeric:tabular-nums;font-size:12.5px;overflow-wrap:anywhere">${esc(s)}</span>`;
  const size = p => (p.bytes ? esc(fmt(Math.round(p.bytes / 1024)) + ' KB') : null);
  const origin = p => (p.kind === 'zip' ? 'Paquete ZIP' : p.kind === 'json' ? 'Carpeta de JSON' : statusLabel(p.kind));
  const hash = p => (p.integrity.actual || p.integrity.expected ? mono(p.integrity.actual || p.integrity.expected) : null);
  const missing = M.missingSections();
  return { kind: 'Trazabilidad', id: '', title: 'Identidad y límites', html: `
    <div class="notice" style="margin-top:20px">${icon('info')}<div>El Studio lee copias de publicaciones selladas. No consulta el catálogo activo, no publica nada y no verifica la autoridad de quien firmó. Para uso operativo, obtener la publicación canónica sellada desde el catálogo.</div></div>
    ${block('Revisión abierta', facts([['Mercado', esc(`${M.bundle.entry.id} · ${M.bundle.entry.label || M.research.market_name}`)], ['Revisión', esc(M.bundle.entry.revision.label || M.bundle.entry.revision.id)], ['Revisiones en el catálogo', esc(fmt(M.bundle.entry.revisions.length))]]))}
    ${block('Investigación', `<div class="tags" style="margin-bottom:12px">${integ(rp.integrity)}</div>` + facts([['Origen', esc(origin(rp))], ['Archivo', esc(rp.name)], ['Tamaño', size(rp)], ['SHA-256', hash(rp)], ['Mercado', esc(`${M.research.market_id} · ${M.research.market_name}`)], ['Corte', M.research.as_of ? esc(fmtDate(M.research.as_of)) : null], ['Nivel', M.research.level !== '' ? esc(M.research.level) : null]]))}
    ${missing.length ? block('Secciones no incluidas en esta publicación', `<ul class="rows">${missing.map(m => `<li><div class="row-static"><span><b>${esc(m)}</b></span>${tag('No incluido', 'absent')}</div></li>`).join('')}</ul><p class="small" style="margin-top:10px">Se muestran como ausentes; no se completan ni se infieren.</p>`) : ''}
    ${cp ? block('Análisis comercial', `<div class="tags" style="margin-bottom:12px">${integ(cp.integrity)}</div>` + facts([['Origen', esc(origin(cp))], ['Archivo', esc(cp.name)], ['Tamaño', size(cp)], ['SHA-256', hash(cp)], ['Análisis', M.C.analysis_id ? mono(`${M.C.analysis_id} / ${M.C.revision_id || '—'}`) : null], ['Audiencia', M.C.visibility ? esc(`${statusLabel(M.C.visibility)}${M.C.audience ? ' · ' + M.C.audience : ''}`) : null], ['Estado', M.A.status ? esc(statusLabel(M.A.status)) : null]])) : block('Análisis comercial', '<p class="small">Esta revisión no tiene análisis comercial.</p>')}
    ${pub ? block('Publicación documental que usa el análisis', facts([['Edición', pub.edition_id ? mono(pub.edition_id) : null], ['Revisión', pub.revision_id ? mono(pub.revision_id) : null], ['Corte', pub.as_of ? esc(fmtDate(pub.as_of)) : null], ['Suficiencia', pub.documentary_sufficiency ? esc(statusLabel(pub.documentary_sufficiency)) : null], ['Compatibilidad', M.compat.state === 'compatible' ? tag('Mismo mercado y corte que la investigación cargada', 'verified') : tag(M.compat.reason || 'Incompatible', 'absent')]])) : ''}
    ${prof ? block('Perfil empresarial', facts([['Perfil', mono(`${prof.profile_id} / ${prof.revision_id}`)], ['SHA-256', prof.sha256 ? mono(prof.sha256) : null]])) : ''}
    ${M.A ? block('Permisos', `<p class="body">Lectura interna. Actos de autorización activos: <b>${M.C.active_act_ids.length}</b>. Este cierre no autoriza contacto, inversión, tratamiento de datos ni distribución externa.</p>`) : ''}` };
}

function markets(M, catalog) {
  const list = catalog?.markets?.length ? catalog.markets : [{ id: M.bundle.entry.id, label: M.bundle.entry.label, revisions: M.bundle.entry.revisions }];
  const cur = M.bundle.entry;
  const link = (m, r) => `?m=${encodeURIComponent(m.id)}&r=${encodeURIComponent(r.id)}#/inicio`;
  return { kind: 'Catálogo', id: '', title: 'Mercados disponibles', html: `
    <p class="lead">Los mercados y sus revisiones salen del catálogo. Agregar un mercado o una revisión es agregar una entrada; las pantallas no cambian.</p>
    <div style="margin-top:24px">${list.map(m => `<div class="option-block"><div class="head"><div><b>${esc(m.id)}${m.label ? ' · ' + esc(m.label) : ''}</b><div class="tiny">${fmt(m.revisions.length)} revisi${m.revisions.length === 1 ? 'ón' : 'ones'}</div></div>${m.id === cur.id ? tag('Abierto', 'verified') : tag('Disponible', 'plain')}</div>
      <ul class="rows" style="margin-top:12px">${m.revisions.map(r => {
        const open = m.id === cur.id && r.id === cur.revision.id;
        const sub = r.commercial === null ? 'Sólo investigación' : r.commercial ? 'Investigación y análisis comercial' : '';
        const inner = `<span><b>${esc(r.label || r.id)}</b>${sub ? `<span class="small" style="display:block">${sub}</span>` : ''}</span>`;
        return open ? `<li><div class="row-static" aria-current="true">${inner}${tag('Abierta', 'verified')}</div></li>` : `<li><a class="row-static row-link" href="${link(m, r)}">${inner}${icon('arrow')}</a></li>`;
      }).join('')}</ul></div>`).join('')}</div>` };
}

function doc(M, i) {
  const d = documents(M)[i];
  if (!d) return { kind: 'Documento', id: '', title: 'Documento no encontrado', html: '' };
  return { kind: d.kind, id: d.file, title: d.title, html: `
    <p class="small" style="margin-top:12px">${esc(d.path)}</p>
    <p style="margin:18px 0"><button class="btn small" data-doc-download="${i}">${icon('download')}Descargar Markdown</button></p>
    <pre class="reportpre" data-doc-body>Leyendo el documento del paquete…</pre>
    <p class="tiny" style="margin-top:10px">Texto original sin interpretar. Los enlaces relativos pertenecen al paquete de origen.</p>`,
    async after(el) {
      const { readDocument } = await import('../data/services.js');
      const { download } = await import('../lib/dom.js');
      const pre = el.querySelector('[data-doc-body]');
      try {
        const text = await readDocument(M.bundle, d);
        if (pre?.isConnected) pre.textContent = text;
        el.querySelector('[data-doc-download]')?.addEventListener('click', () => download(d.file, text));
      } catch (err) { if (pre) pre.textContent = err.message; }
    } };
}
