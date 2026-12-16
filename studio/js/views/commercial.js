import { esc, fmt, matches, statusLabel, tag } from '../lib/dom.js';
import { icon } from '../ui/icons.js';
import { humanScene } from '../ui/scenes.js';
import { pageHead, sectionHead, tabs, listShell, wireList, table, openBtn, axes, axesLegend } from './common.js';

const absent = (title) => pageHead({ title, lede: 'Esta revisión no incluye análisis comercial. La investigación documental sigue disponible.' });

/* ───────── Oportunidades ───────── */
export const oportunidades = {
  title: 'Oportunidades', icon: 'opportunities', group: 'Análisis comercial',
  count: M => M.A?.opportunities.length ?? null,
  render(ctx) {
    const { M } = ctx;
    if (!M.A) return absent('Oportunidades');
    const nAlt = [...M.options.values()].filter(o => o.kind !== 'baseline').length;
    const cmp = M.E.comparisons || [];
    return pageHead({ title: 'Qué podría ofrecer 7iDeas', lede: `${fmt(M.A.opportunities.length)} hipótesis de oportunidad y ${fmt(nAlt)} alternativas evaluadas con CR-1. Ordenadas por la secuencia de validación del análisis.`, meta: tag(`${cmp.filter(c => c.status === 'inconclusive').length} de ${cmp.length} comparaciones sin preferencia concluyente`, 'hypothesis') }) +
      `<div class="notice">${icon('info')}<div><b>Orden de validación, no ranking comercial.</b> Atractivo (A), encaje con 7iDeas (E) y viabilidad (V) se leen por separado y no se promedian. Un intervalo ancho indica criterios que todavía no se pudieron evaluar.${axesLegend()}</div></div>` +
      listShell(ctx, { placeholder: 'Buscar oportunidad, necesidad o modelo…', options: [...new Map(M.A.opportunities.map(o => [o.segment?.label, o.segment?.label])).entries()].filter(([k]) => k), optionLabel: 'Todos los segmentos objetivo' });
  },
  mount(ctx, root) {
    const { M } = ctx;
    if (!M.A) return;
    wireList(ctx, root, ({ q, f, limit }) => {
      const arr = M.opportunities.filter(o => matches(q, o.title, o.need?.text, o.segment?.label, o.options.map(x => x.title), o.id) && (!f || o.segment?.label === f));
      return { total: arr.length, unit: 'oportunidades', html: `<div class="opp-list">${arr.slice(0, limit).map(o => {
        const s = M.seqByOpp.get(o.id);
        const optId = s?.option_ids?.[0];
        const opt = M.options.get(optId);
        return `<article class="opp" data-row="${esc(o.id)}" style="cursor:pointer">
          <span class="ord">${s ? s.order : '—'}</span>
          <div>
            <h3 class="h3"><button class="row-title" data-open="${esc(o.id)}">${esc(o.title)}</button></h3>
            <p class="need clamp">${esc(o.need?.text)}</p>
            <div class="meta-line"><span><b>${fmt(M.prospectsOfOpp(o.id).length)}</b> prospectos</span><span><b>${fmt(o.competition?.length || 0)}</b> competidores o sustitutos</span><span><b>${fmt(M.tasksOfOpp(o.id).length)}</b> pruebas previstas</span></div>
            <div class="tags" style="margin-top:14px">${tag('Hipótesis comercial', 'hypothesis')}${o.segment?.label ? tag(o.segment.label, 'plain') : ''}</div>
          </div>
          <div class="alt">
            <p class="tiny">Alternativa a contrastar primero<br><b>${esc(opt?.title || 'Sin alternativa en la secuencia')}</b></p>
            ${opt ? axes(M, opt.id) : ''}
            ${opt ? `<button class="link" data-open="${esc(opt.id)}" style="justify-self:start">Ver la evaluación ${icon('arrow')}</button>` : ''}
          </div>
        </article>`;
      }).join('')}</div>` };
    }, { step: 20 });
    root.querySelector('[data-results]').addEventListener('click', e => {
      const art = e.target.closest('article.opp');
      if (art && !e.target.closest('button,a')) ctx.open(art.dataset.row, { root: true });
    });
  },
};

/* ───────── Prospectos ───────── */
export const prospectos = {
  title: 'Prospectos', icon: 'prospects', group: 'Análisis comercial',
  count: M => M.A ? M.distinctProspectOrgs : null,
  render(ctx) {
    const { M } = ctx;
    if (!M.A) return absent('Prospectos');
    const tab = ctx.params.get('tab') === 'matriz' ? 'matriz' : 'lista';
    return pageHead({ title: 'Con quién contrastar cada hipótesis', lede: `${fmt(M.distinctProspectOrgs)} organizaciones vinculadas a oportunidades en ${fmt(M.A.prospects.length)} fichas. Un prospecto es un actor para validar una hipótesis: no es un cliente ni un contacto autorizado.`, meta: tag('Sin contacto autorizado', 'absent') }) +
      tabs(ctx, [['lista', 'Fichas', M.A.prospects.length], ['matriz', 'Matriz organización × oportunidad', null]], tab) +
      (tab === 'matriz' ? matrix(ctx) : listShell(ctx, { placeholder: 'Buscar organización, necesidad o ID…', options: M.opportunities.map(o => [o.id, `${M.seqByOpp.get(o.id)?.order ?? '—'}. ${o.title}`]), optionLabel: 'Todas las oportunidades' }));
  },
  mount(ctx, root) {
    const { M } = ctx;
    if (!M.A || ctx.params.get('tab') === 'matriz') return;
    wireList(ctx, root, ({ q, f, limit }) => {
      const arr = M.A.prospects.filter(p => matches(q, M.prospectName(p), p.needs, M.name(p.opportunity_id), p.id) && (!f || p.opportunity_id === f));
      return { total: arr.length, unit: 'fichas', html: table(
        [{ label: 'Organización' }, { label: 'Oportunidad' }, { label: 'Hipótesis' }, { label: 'Próxima validación' }],
        arr.slice(0, limit).map(p => ({ id: p.id, cells: [
          `${openBtn(p.id, M.prospectName(p))}<div class="id row-sub">${esc(p.id)}</div>`,
          `<button class="textlink" style="font-weight:500" data-open="${esc(p.opportunity_id)}">${esc(M.name(p.opportunity_id))}</button>`,
          `<span class="clamp">${esc(p.needs?.[0])}</span>`,
          `<span class="clamp small">${esc(p.next_validation)}</span>`] }))) };
    });
  },
};

function matrix(ctx) {
  const { M } = ctx;
  const orgs = [...new Map(M.A.prospects.map(p => [p.organization_ref.id, M.prospectName(p)])).entries()]
    .map(([id, name]) => ({ id, name, n: M.prospectsOfOrg(id).length })).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
  const opps = M.opportunities;
  return `<div class="table-wrap" style="margin-top:24px"><table class="table" style="min-width:${360 + opps.length * 56}px">
    <thead><tr><th scope="col">Organización</th>${opps.map(o => `<th scope="col" class="col-num" style="text-align:center !important;padding-right:0" title="${esc(o.title)}"><button data-open="${esc(o.id)}" class="textlink">${M.seqByOpp.get(o.id)?.order ?? '—'}</button></th>`).join('')}<th class="col-num" scope="col">Fichas</th></tr></thead>
    <tbody>${orgs.map(org => `<tr data-row="${esc(org.id)}"><td>${openBtn(org.id, org.name)}</td>${opps.map(o => {
      const p = M.A.prospects.find(x => x.organization_ref.id === org.id && x.opportunity_id === o.id);
      return `<td style="text-align:center;padding-right:0">${p ? `<button data-open="${esc(p.id)}" title="${esc(org.name)} · ${esc(o.title)}" aria-label="${esc(org.name)} en ${esc(o.title)}" style="display:inline-block;width:16px;height:16px;background:var(--ink)"></button>` : '<span aria-hidden="true" style="display:inline-block;width:5px;height:1px;background:#C9C9C9;vertical-align:middle"></span>'}</td>`;
    }).join('')}<td class="col-num"><b>${org.n}</b></td></tr>`).join('')}</tbody></table></div>
    <p class="tiny" style="margin-top:12px">Columnas: oportunidades en orden de validación (pasá el cursor para ver el nombre). Cada cuadrado abre la ficha del prospecto.</p>`;
}

/* ───────── Validación y estrategia ───────── */
const VTABS = ['pruebas', 'acciones', 'estrategia'];
export const validacion = {
  title: 'Validación y estrategia', icon: 'validation', group: 'Análisis comercial',
  count: M => M.A?.validation_tasks.length ?? null,
  render(ctx) {
    const { M } = ctx;
    if (!M.A) return absent('Validación y estrategia');
    const A = M.A;
    const tab = VTABS.includes(ctx.params.get('tab')) ? ctx.params.get('tab') : 'pruebas';
    const human = A.human_results.length;
    const head = pageHead({ title: 'Qué hay que comprobar antes de decidir', lede: 'Convertir la incertidumbre documental en decisiones humanas verificables. Cada prueba define qué la aprueba y qué la descarta.' });
    const hero = `<section class="human on-ink reveal">
      <div><p class="kicker">Validación humana</p>
        <div class="yellow-fact" style="border:0;padding:14px 0 10px"><span class="big" data-count="${human}">${human}</span><span class="small">resultados registrados de <b class="num" style="color:#fff">${fmt(A.validation_tasks.length)}</b> pruebas previstas</span></div>
        <div class="meter" role="img" aria-label="${human} de ${A.validation_tasks.length} pruebas con resultado"><i style="width:${A.validation_tasks.length ? (human / A.validation_tasks.length) * 100 : 0}%"></i></div>
        <p class="small" style="max-width:60ch;margin-top:12px">Sin resultados no significa refutación: las pruebas todavía no se ejecutaron. Ninguna tiene permiso de actuación registrado en esta revisión.</p>
      </div>
      <figure class="loop" style="margin:0">${humanScene()}<figcaption class="tiny" style="color:var(--on-ink-muted);margin-top:8px">El análisis prepara la prueba; la decisión de ejecutarla es de una persona.</figcaption></figure>
    </section>`;
    const ledger = `<div class="ledger-3" style="margin-top:32px">
      <a href="${ctx.href('validacion', { tab: 'pruebas' })}"><span class="small">Pruebas previstas</span><div class="value">${fmt(A.validation_tasks.length)}</div><span class="tiny">Entrevistas y contrastes documentales</span></a>
      <a href="${ctx.href('validacion', { tab: 'acciones' })}"><span class="small">Acciones condicionadas</span><div class="value">${fmt(A.strategy?.actions?.length || 0)}</div><span class="tiny">Con recursos, dependencias y permiso necesario</span></a>
      <a href="${ctx.href('validacion', { tab: 'estrategia' })}"><span class="small">Cursos estratégicos</span><div class="value">${fmt(A.strategy?.courses?.length || 0)}</div><span class="tiny">Alternativas de camino a contrastar</span></a>
    </div>`;
    const tb = `<div style="margin-top:40px">${tabs(ctx, [['pruebas', 'Pruebas', A.validation_tasks.length], ['acciones', 'Acciones', A.strategy?.actions?.length], ['estrategia', 'Estrategia', A.strategy?.courses?.length]], tab)}</div>`;
    if (tab === 'estrategia') {
      return head + hero + tb + `
        <section class="recommendation on-ink reveal"><p class="kicker">Recomendación condicionada</p><p>${esc(A.strategy?.recommendation)}</p></section>
        <section class="section">${sectionHead('Cursos posibles', { sub: 'Cada curso tiene una condición de avance; ninguno está aprobado.' })}
          <div class="course-list">${(A.strategy?.courses || []).map((c, i) => `<button class="course reveal" style="--i:${i % 4}" data-open="${esc(c.id)}"><span><span class="h3" style="display:block">${esc(c.title || c.id)}</span><span class="small clamp" style="display:-webkit-box;margin-top:4px;max-width:90ch">${esc(c.condition)}</span></span><span class="id">${esc(c.id)}</span></button>`).join('')}</div>
        </section>
        ${(A.open_questions || []).length ? `<section class="section">${sectionHead('Preguntas abiertas', { sub: `${A.open_questions.length} preguntas que el análisis deja explícitamente sin responder.` })}<ul class="bullets" style="margin-top:20px">${A.open_questions.map(q => `<li><span>${esc(typeof q === 'string' ? q : q.text || q.question || JSON.stringify(q))}</span></li>`).join('')}</ul></section>` : ''}`;
    }
    const opts = tab === 'pruebas' ? M.opportunities.map(o => [o.id, `${M.seqByOpp.get(o.id)?.order ?? '—'}. ${o.title}`]) : [];
    return head + hero + tb + listShell(ctx, { placeholder: tab === 'pruebas' ? 'Buscar hipótesis, rol o pregunta…' : 'Buscar acción o responsable…', options: opts, optionLabel: 'Todas las oportunidades' });
  },
  mount(ctx, root) {
    const { M } = ctx;
    if (!M.A) return;
    const tab = VTABS.includes(ctx.params.get('tab')) ? ctx.params.get('tab') : 'pruebas';
    if (tab === 'estrategia') return;
    wireList(ctx, root, ({ q, f, limit }) => {
      if (tab === 'pruebas') {
        const arr = M.A.validation_tasks.filter(t => matches(q, t.hypothesis, t.role, t.questions, t.id, M.name(t.opportunity_id)) && (!f || t.opportunity_id === f));
        return { total: arr.length, unit: 'pruebas', html: table(
          [{ label: 'Hipótesis a comprobar' }, { label: 'Oportunidad' }, { label: 'Instrumento' }, { label: 'Permiso' }, { label: 'Estado' }],
          arr.slice(0, limit).map(t => ({ id: t.id, cells: [
            `${openBtn(t.id, t.hypothesis)}<div class="id row-sub">${esc(t.id)}</div>`,
            `<span class="small">${esc(M.name(t.opportunity_id))}</span>`,
            esc(statusLabel(t.instrument)), `<span class="small">${esc(statusLabel(t.permission))}</span>`, tag('Pendiente', 'pending')] }))) };
      }
      const arr = (M.A.strategy?.actions || []).filter(a => matches(q, a.task, a.proposed_owner, a.id));
      return { total: arr.length, unit: 'acciones', html: table(
        [{ label: 'Acción' }, { label: 'Responsable propuesto' }, { label: 'Horizonte' }, { label: 'Permiso' }],
        arr.slice(0, limit).map(a => ({ id: a.id, cells: [`${openBtn(a.id, a.task)}<div class="id row-sub">${esc(a.id)}</div>`, esc(a.proposed_owner || '—'), `<span class="small">${esc(a.when || '—')}</span>`, `<span class="small">${esc(a.approval_kind ? statusLabel(a.approval_kind) : 'Sin permiso específico registrado')}</span>`] }))) };
    });
  },
};
