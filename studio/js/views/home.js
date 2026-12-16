import { esc, fmt, fmtDate, pct, tag, statusLabel } from '../lib/dom.js';
import { icon } from '../ui/icons.js';
import { matchScene } from '../ui/scenes.js';
import { pageHead, sectionHead, arrow } from './common.js';

const firstSentence = t => { const s = String(t || ''); const i = s.indexOf('. '); return i > 0 ? s.slice(0, i + 1) : s; };

export function partition(M, cfg) {
  if (!cfg) return '';
  const total = M.byId(cfg.total);
  const parts = (cfg.parts || []).map(id => M.byId(id)).filter(Boolean);
  if (!total || parts.length < 2) return '';
  const shade = ['#191919', '#8A8A8A', '#D4D4D4', '#5C5C5C'];
  const sum = total.value;
  const nameOf = m => String(m.scope?.label || M.name(m.id)).split(' — ').pop();
  const segs = parts.map((m, i) => ({ m, c: shade[i % shade.length], w: (m.value / sum) * 100 }));
  return `
    <p class="small">${esc(nameOf(total))} · ${esc(total.period?.label || '')} · <span class="num strong" style="color:var(--ink)">${fmt(sum)}</span> ${esc(M.name(total.unit_id).toLowerCase())}</p>
    <div class="partbar">
      <div class="partbar-track" role="img" aria-label="${esc(segs.map(s => `${nameOf(s.m)}: ${fmt(s.m.value)} (${pct(s.m.value, sum)})`).join('; '))}">
        ${segs.map((s, i) => `<button class="partbar-seg grow grow-wait" style="width:${s.w}%;background:${s.c};--i:${i}" data-open="${esc(s.m.id)}" title="${esc(nameOf(s.m))}: ${fmt(s.m.value)} · ${pct(s.m.value, sum)}" aria-label="${esc(nameOf(s.m))}"></button>`).join('')}
      </div>
      <ul class="partbar-legend">
        ${segs.map(s => `<li><span class="sw" style="background:${s.c}"></span><button class="textlink" data-open="${esc(s.m.id)}" style="font-weight:500">${esc(nameOf(s.m))}</button><span class="v">${fmt(s.m.value)}</span><span class="p">${pct(s.m.value, sum)}</span></li>`).join('')}
      </ul>
    </div>
    <p class="tiny figure-note">${esc(cfg.note || '')} ${cfg.evidence ? `<button class="textlink" data-open="${esc(cfg.evidence)}">Ver evidencia</button>` : ''}</p>`;
}

export const home = {
  title: 'Inicio', icon: 'home',
  render(ctx) {
    const { M } = ctx;
    const r = M.research, A = M.A;
    const pub = A?.inputs?.publication;
    const lead = M.opportunities[0];
    const leadSeq = lead && M.seqByOpp.get(lead.id);
    const tasks = A?.validation_tasks?.length || 0;
    const human = A?.human_results?.length || 0;
    const cmp = M.E?.comparisons || [];
    const conclusive = cmp.filter(c => c.status !== 'inconclusive').length;
    const acts = M.C?.active_act_ids?.length || 0;
    const nOptions = [...M.options.values()].filter(o => o.kind !== 'baseline').length;
    const nBase = M.options.size - nOptions;
    const firstProspect = lead ? M.prospectsOfOpp(lead.id)[0] : null;

    const head = pageHead({
      kicker: `${r.market_id} · ${M.bundle.entry.label || ''}`,
      title: esc(r.market_name),
      lede: r.region,
      meta: `${tag(`Nivel ${r.level} · suficiencia ${statusLabel(pub?.documentary_sufficiency || 'partial').toLowerCase()}`, 'hypothesis')}${tag(`Corte ${fmtDate(r.as_of)}`, 'plain')}`,
    });

    const brief = !A ? `
      <section class="brief on-ink reveal"><div class="brief-main"><div class="brief-copy"><p class="kicker">Análisis comercial</p><h2 class="h2">Este mercado todavía no tiene análisis comercial.</h2><p class="body">La investigación documental está disponible. Las oportunidades, prospectos y pruebas aparecen cuando exista una revisión comercial compatible.</p></div></div></section>` : `
      <section class="brief on-ink reveal" aria-label="Recomendación y decisión pendiente">
        <div class="brief-main">
          <div class="brief-copy">
            <p class="kicker">Recomendación comercial condicionada</p>
            <h2 class="h2">Validar primero:<br><span class="red-word">${esc(lead?.title || '')}</span></h2>
            <p class="body">${esc(firstSentence(A.strategy?.recommendation))}</p>
          </div>
          <figure class="brief-scene loop" aria-hidden="false">${matchScene()}<figcaption>Cotejar dos registros y aislar la excepción que queda abierta antes de invertir.</figcaption></figure>
          <div class="brief-actions">
            ${lead ? `<button class="btn on-ink-btn" data-open="${esc(lead.id)}">Abrir la oportunidad ${arrow()}</button>` : ''}
            <a class="link" href="${ctx.href('validacion', { tab: 'estrategia' })}">Recomendación completa ${icon('arrow')}</a>
          </div>
        </div>
        <div class="brief-side">
                    <h3 class="h3">Qué necesita decidir Dirección</h3>
          <div class="yellow-fact"><span class="big" data-count="${human}">${human}</span><span class="small">resultados de validación humana sobre <b class="num" style="color:#fff">${fmt(tasks)}</b> pruebas previstas. No hay necesidad, pago ni rentabilidad comprobados.</span></div>
          <ul class="decision-list">
            ${lead ? `<li><span>Autorizar o no la prueba de <b style="color:#fff">${esc(lead.title.toLowerCase())}</b>${leadSeq ? `, la primera de ${fmt(M.seq.length)} en la secuencia` : ''}.</span></li>` : ''}
            <li><span>Comparaciones CR-1 concluyentes: <b class="num" style="color:#fff">${conclusive} de ${cmp.length}</b>. Ninguna alternativa se impone por puntaje.</span></li>
            <li><span>Actos de autorización activos: <b class="num" style="color:#fff">${acts}</b>. El cierre documental no autoriza contacto, venta ni inversión.</span></li>
          </ul>
          <a class="link" href="${ctx.href('validacion')}">Ver el plan de validación ${icon('arrow')}</a>
        </div>
      </section>`;

    const cell = (view, params, label, n, sub, i) => `
      <a class="ledger-cell reveal" style="--i:${i}" href="${ctx.href(view, params)}">
        <span class="label">${esc(label)}</span><span class="value" data-count="${n}">${fmt(n)}</span><span class="small">${esc(sub)}</span>
        <span class="go">Abrir ${icon('arrow')}</span>
      </a>`;
    const ledger = `<section class="section" style="padding-top:40px" aria-label="El mercado en cifras"><div class="ledger">
      ${cell('directorio', { tab: 'organizaciones' }, 'Organizaciones', M.organizations.length, 'Actores identificados en fuentes. No es un censo.', 0)}
      ${cell('directorio', { tab: 'establecimientos' }, 'Establecimientos', M.establishments.length, 'Registros de sede. No equivalen a empresas.', 1)}
      ${A ? cell('oportunidades', {}, 'Oportunidades', A.opportunities.length, `${nOptions} alternativas evaluadas con CR-1 y ${nBase} situaciones actuales.`, 2) : cell('tecnologia', {}, 'Tecnologías', M.domain.filter(x => x.kind === 'technology').length, 'Ofrecidas o documentadas.', 2)}
      ${A ? cell('prospectos', {}, 'Organizaciones prospecto', M.distinctProspectOrgs, `${A.prospects.length} fichas que las vinculan con oportunidades. No son clientes.`, 3) : cell('evidencias', {}, 'Evidencias', r.evidence.length, 'Afirmaciones con fuente.', 3)}
    </div></section>`;

    const step = (hrefOrOpen, t, s) => {
      const attr = hrefOrOpen.startsWith('#') ? `href="${hrefOrOpen}"` : `href="#" data-open="${esc(hrefOrOpen)}"`;
      return `<a class="role-step" ${attr}><span><span class="t">${esc(t)}</span><span class="s">${esc(s)}</span></span>${icon('arrow')}</a>`;
    };
    const roles = `<section class="section">
      ${sectionHead('Por dónde empezar', { sub: 'Tres recorridos sobre el mismo expediente.' })}
      <div class="roles">
        <div class="role reveal" style="--i:0"><p class="kicker">Dirección</p><p class="q">¿Qué conviene validar primero y qué falta para decidir?</p><div class="role-steps">
          ${A ? step(ctx.href('validacion', { tab: 'estrategia' }), 'Recomendación y cursos posibles', `${fmt(A.strategy?.courses?.length || 0)} cursos · ${fmt(A.strategy?.actions?.length || 0)} acciones condicionadas`) : ''}
          ${lead ? step(lead.id, lead.title, 'Oportunidad a validar primero') : ''}
          ${A ? step(ctx.href('validacion'), 'Pruebas pendientes', `${fmt(tasks)} previstas · ${fmt(human)} con resultado`) : ''}
        </div></div>
        <div class="role reveal" style="--i:1"><p class="kicker">Comercial</p><p class="q">¿Con qué organizaciones contrastar cada hipótesis?</p><div class="role-steps">
          ${A ? step(ctx.href('prospectos'), 'Cartera de prospectos', `${fmt(M.distinctProspectOrgs)} organizaciones · sin contacto autorizado`) : ''}
          ${firstProspect ? step(firstProspect.organization_ref.id, M.prospectName(firstProspect), 'Ficha, sedes, vínculos y fuentes') : ''}
          ${step(ctx.href('grafo'), 'Mapa de relaciones', `${fmt(M.relationships.length)} vínculos documentados`)}
        </div></div>
        <div class="role reveal" style="--i:2"><p class="kicker">Investigación</p><p class="q">¿Qué está documentado, qué se usa y de dónde sale?</p><div class="role-steps">
          ${step(ctx.href('tecnologia'), 'Tecnología y adopción', `${fmt(M.domain.filter(x => x.kind === 'technology').length)} tecnologías · ${fmt(M.sector.adoptions.length)} adopciones`)}
          ${step(ctx.href('evidencias'), 'Evidencias y fuentes', `${fmt(r.evidence.length)} evidencias · ${fmt(r.sources.length)} fuentes`)}
          ${step(ctx.href('evidencias', { tab: 'vacios' }), 'Lo que no sabemos', `${fmt(M.gaps.length)} grupos de vacíos documentados`)}
        </div></div>
      </div></section>`;

    const seq = A ? `<div>
      ${sectionHead('Qué validar primero', { sub: 'Secuencia del análisis. No es un ranking de atractivo.', action: `<a class="link" href="${ctx.href('oportunidades')}">Las ${fmt(A.opportunities.length)} ${icon('arrow')}</a>` })}
      <div class="sequence">${M.seq.slice(0, 4).map((s, i) => {
        const o = M.byId(s.opportunity_id);
        return `<button class="seq-row reveal" style="--i:${i}" data-open="${esc(s.opportunity_id)}"><span class="ord">${s.order}</span><span><span class="t">${esc(o?.title || s.opportunity_id)}</span><span class="small s">${fmt(M.prospectsOfOpp(s.opportunity_id).length)} prospectos · ${fmt(M.tasksOfOpp(s.opportunity_id).length)} pruebas previstas</span></span>${icon('arrow')}</button>`;
      }).join('')}</div></div>` : '';

    const pcfg = M.bundle.entry.highlights?.partition;
    const part = partition(M, pcfg);
    const right = part ? `<div>${sectionHead(pcfg.title, { action: `<a class="link" href="${ctx.href('indicadores')}">Indicadores ${icon('arrow')}</a>` })}${part}</div>` : '';

    const trust = `<section class="section">
      ${sectionHead('Confiabilidad y alcance', { sub: 'Qué respalda lo que se muestra y qué queda abierto.' })}
      <div class="trust">
        <a class="reveal" style="--i:0;color:inherit;text-decoration:none" href="${ctx.href('evidencias', { tab: 'fuentes' })}"><span class="small">Fuentes consultadas</span><div class="value" data-count="${r.sources.length}">${fmt(r.sources.length)}</div><span class="tiny">Con editor, fecha de consulta y enlace cuando existe.</span></a>
        <a class="reveal" style="--i:1;color:inherit;text-decoration:none" href="${ctx.href('evidencias')}"><span class="small">Evidencias</span><div class="value" data-count="${r.evidence.length}">${fmt(r.evidence.length)}</div><span class="tiny">Cada una con alcance, período y límite de interpretación.</span></a>
        <a class="reveal" style="--i:2;color:inherit;text-decoration:none" href="${ctx.href('evidencias', { tab: 'vacios' })}"><span class="small">Vacíos documentados</span><div class="value" data-count="${M.gaps.length}">${fmt(M.gaps.length)}</div><span class="tiny">La suficiencia parcial limita conclusiones sobre adopción, capacidad y demanda.</span></a>
      </div></section>`;

    const compat = M.compat.state === 'incompatible' ? `<div class="notice" role="alert" style="margin-bottom:24px">${icon('warn')}<div><b>Revisión comercial incompatible.</b> ${esc(M.compat.reason)} Los datos comerciales se muestran por separado y no se mezclan con esta investigación.</div></div>` : '';

    return head + compat + brief + ledger + roles + `<section class="section split">${seq}${right}</section>` + trust;
  },
  mount(ctx, root) {
    root.querySelectorAll('a[data-open][href="#"]').forEach(a => a.setAttribute('role', 'button'));
  },
};
