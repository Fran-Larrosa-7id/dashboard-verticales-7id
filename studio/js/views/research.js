import { esc, fmt, fmtDate, matches, statusTag, statusLabel, tag } from '../lib/dom.js';
import { icon } from '../ui/icons.js';
import { pageHead, sectionHead, tabs, listShell, wireList, table, openBtn } from './common.js';

const titleCell = (id, text, sub = '') => `${openBtn(id, text)}${sub ? `<div class="row-sub small clamp">${esc(sub)}</div>` : ''}<div class="id row-sub">${esc(id)}</div>`;

function hbars(rows, total, { open = false } = {}) {
  const max = Math.max(...rows.map(r => r.n), 1);
  return `<div class="hbars">${rows.map((r, i) => `<div class="hbar" title="${esc(r.label)}: ${fmt(r.n)} de ${fmt(total)}">
    <span class="name">${r.href ? `<a class="textlink" style="font-weight:500" href="${r.href}">${esc(r.label)}</a>` : esc(r.label)}</span>
    <span class="track"><i class="grow grow-wait" style="width:${(r.n / max) * 100}%;--i:${i}"></i></span>
    <span class="v">${fmt(r.n)}</span></div>`).join('')}</div>
    <p class="tiny" style="margin-top:10px">Denominador: ${fmt(total)} registros.</p>`;
}

/* ───────── Panorama ───────── */
export const panorama = {
  title: 'Panorama', icon: 'market', group: 'Investigación',
  render(ctx) {
    const { M } = ctx;
    const r = M.research;
    const segs = r.segments.map(s => ({ ...s, n: M.orgsInSegment(s.id) }));
    const maxSeg = Math.max(...segs.map(s => s.n), 1);
    const byClass = Object.entries(M.count(M.organizations, o => o.classification)).sort((a, b) => b[1] - a[1]);
    const byType = Object.entries(M.count(M.establishments, e => e.facility_type || 'Sin tipo')).sort((a, b) => b[1] - a[1]);
    const top = byType.slice(0, 8), rest = byType.slice(8).reduce((a, [, n]) => a + n, 0);
    const cov = M.sector.coverage || [];
    const covByStatus = Object.entries(M.count(cov, c => c.status)).sort((a, b) => b[1] - a[1]);
    const openQs = cov.filter(c => c.material && c.status !== 'verified').slice(0, 5);

    return pageHead({ title: 'Cómo se organiza el mercado', lede: 'Segmentos, actores y sedes según las fuentes consultadas, con lo que falta saber a la vista.', meta: tag(`Corte ${fmtDate(r.as_of)}`, 'plain') }) +
      `<section class="section" style="padding-top:8px">${sectionHead('Segmentos', { sub: `${fmt(segs.length)} segmentos de la clasificación documental. Una organización puede pertenecer a más de uno.` })}
        <div class="segments">${segs.map((s, i) => `<a class="segment reveal" style="--i:${i % 3}" href="${ctx.href('directorio', { tab: 'organizaciones', f: s.id })}">
          <div class="top"><h3 class="h3">${esc(s.name)}</h3><span class="n">${fmt(s.n)}</span></div>
          <p class="small">${esc(s.description)}</p>
          <div><div class="bar"><i class="grow grow-wait" style="width:${(s.n / maxSeg) * 100}%;--i:${i % 3}"></i></div><p class="tiny" style="margin-top:8px">organizaciones · ver en el directorio</p></div>
        </a>`).join('')}</div></section>
      <section class="section split">
        <div>${sectionHead('Organizaciones por forma')}${hbars(byClass.map(([k, n]) => ({ label: statusLabel(k), n })), M.organizations.length)}</div>
        <div>${sectionHead('Establecimientos por tipo', { sub: 'Registros de sede; una organización puede operar varias.' })}${hbars([...top.map(([k, n]) => ({ label: k, n })), ...(rest ? [{ label: `Otros ${byType.length - 8} tipos`, n: rest }] : [])], M.establishments.length)}</div>
      </section>
      <section class="section split">
        <div>${sectionHead('Cobertura de la investigación', { sub: 'Estado de cada pregunta de investigación.' })}
          ${hbars(covByStatus.map(([k, n]) => ({ label: statusLabel(k), n })), cov.length)}
          ${openQs.length ? `<div class="block" style="margin-top:28px"><div class="block-h">Preguntas materiales sin verificar</div><ul class="bullets">${openQs.map(c => `<li><span>${esc(c.question)} <span class="tiny">· ${esc(statusLabel(c.status))}</span></span></li>`).join('')}</ul></div>` : ''}
        </div>
        <div>${sectionHead('Lo que no sabemos', { action: `<a class="link" href="${ctx.href('evidencias', { tab: 'vacios' })}">Los ${fmt(M.gaps.length)} ${icon('arrow')}</a>` })}
          <div class="gap-list">${M.gaps.slice(0, 6).map(g => `<button class="gap-row" data-open="${esc(g.id)}"><span class="id">${esc(g.id)}</span><span><b>${esc(g.topic)}</b><span class="small clamp" style="display:-webkit-box;margin-top:2px">${esc(g.missing)}</span></span>${icon('arrow')}</button>`).join('')}</div>
        </div>
      </section>`;
  },
};

/* ───────── Directorio ───────── */
const DIR_TABS = { organizaciones: 'organizations', establecimientos: 'establishments', personas: 'people' };
export const directorio = {
  title: 'Directorio', icon: 'directory', group: 'Investigación',
  count: M => (M.has('organizations') ? M.organizations.length : null),
  render(ctx) {
    const { M } = ctx;
    const tab = DIR_TABS[ctx.params.get('tab')] ? ctx.params.get('tab') : 'organizaciones';
    const opts = tab === 'organizaciones' ? M.research.segments.map(s => [s.id, s.name])
      : tab === 'establecimientos' ? Object.entries(M.count(M.establishments, e => e.facility_type || 'Sin tipo')).sort((a, b) => b[1] - a[1]).map(([k, n]) => [k, `${k} (${n})`]) : [];
    return pageHead({ title: 'Directorio del mercado', lede: 'Organizaciones, sedes y personas documentadas. Abrí una ficha para ver vínculos, fuentes y si aparece como prospecto.' }) +
      tabs(ctx, [['organizaciones', 'Organizaciones', M.has('organizations') ? M.organizations.length : null], ['establecimientos', 'Establecimientos', M.has('establishments') ? M.establishments.length : null], ['personas', 'Personas', M.has('people') ? M.people.length : null]], tab) +
      listShell(ctx, { placeholder: tab === 'personas' ? 'Buscar por nombre o cargo…' : 'Buscar por nombre, actividad o localidad…', options: opts, optionLabel: tab === 'organizaciones' ? 'Todos los segmentos' : 'Todos los tipos' });
  },
  mount(ctx, root) {
    const { M } = ctx;
    const tab = DIR_TABS[ctx.params.get('tab')] ? ctx.params.get('tab') : 'organizaciones';
    wireList(ctx, root, ({ q, f, limit }) => {
      if (tab === 'organizaciones') {
        const arr = M.organizations.filter(x => matches(q, x.name, x.activity, x.geography, x.id) && (!f || M.segmentsOf(x.id).includes(f)));
        return { total: arr.length, unit: 'organizaciones', html: table(
          [{ label: 'Organización' }, { label: 'Forma' }, { label: 'Ubicación' }, { label: 'Vínculos', num: true }, { label: 'Estado' }],
          arr.slice(0, limit).map(x => ({ id: x.id, cells: [titleCell(x.id, x.name, x.activity), esc(statusLabel(x.classification)), esc(x.geography || '—'), `<span class="num">${fmt(M.relsOf(x.id).length)}</span>`, statusTag(x.verification_status) + (M.prospectsOfOrg(x.id).length ? `<div style="margin-top:6px">${tag('Prospecto', 'hypothesis')}</div>` : '')] }))) };
      }
      if (tab === 'establecimientos') {
        const arr = M.establishments.filter(x => matches(q, x.name, x.activity, x.facility_type, x.location?.geography, x.location?.public_address, x.id) && (!f || (x.facility_type || 'Sin tipo') === f));
        return { total: arr.length, unit: 'establecimientos', html: table(
          [{ label: 'Establecimiento' }, { label: 'Tipo' }, { label: 'Ubicación' }, { label: 'Estado' }],
          arr.slice(0, limit).map(x => ({ id: x.id, cells: [titleCell(x.id, x.name, x.activity), esc(x.facility_type || '—'), esc([x.location?.public_address, x.location?.geography].filter(Boolean).join(' · ') || '—'), statusTag(x.verification_status)] }))) };
      }
      const arr = M.people.filter(x => matches(q, x.public_name, x.professional_context, x.id));
      return { total: arr.length, unit: 'personas', html: table(
        [{ label: 'Persona' }, { label: 'Contexto profesional documentado' }, { label: 'Estado' }],
        arr.slice(0, limit).map(x => ({ id: x.id, cells: [titleCell(x.id, x.public_name), `<span class="clamp">${esc(x.professional_context)}</span>`, statusTag(x.verification_status)] }))) };
    });
  },
};

/* ───────── Tecnología y procesos ───────── */
const TECH_TABS = ['tecnologias', 'adopciones', 'ofertas', 'procesos', 'problemas'];
export const tecnologia = {
  title: 'Tecnología y procesos', icon: 'tech', group: 'Investigación',
  render(ctx) {
    const { M } = ctx;
    const tab = TECH_TABS.includes(ctx.params.get('tab')) ? ctx.params.get('tab') : 'tecnologias';
    const S = M.sector;
    return pageHead({ title: 'Tecnología y procesos', lede: 'Qué se ofrece, qué uso está documentado y qué vigencia no está confirmada. Son tres cosas distintas y se muestran por separado.' }) +
      `<div class="notice" style="margin-bottom:8px">${icon('info')}<div><b>Oferta no es adopción.</b> Que un proveedor anuncie una función no prueba que un prestador la use. Una adopción documentada puede no estar vigente: su estado lo indica.</div></div>` +
      tabs(ctx, [['tecnologias', 'Tecnologías', M.has('domain') ? M.domain.filter(x => x.kind === 'technology').length : null], ['adopciones', 'Adopciones', M.has('sector') ? S.adoptions.length : null], ['ofertas', 'Ofertas', M.has('sector') ? S.offerings.length : null], ['procesos', 'Procesos', M.has('domain') ? M.domain.filter(x => x.kind === 'process').length : null], ['problemas', 'Problemas', M.has('sector') ? S.problems.length : null]], tab) +
      listShell(ctx, { placeholder: 'Buscar por nombre, descripción o ID…', options: tab === 'adopciones' ? Object.keys(M.count(S.adoptions, a => a.status)).map(k => [k, statusLabel(k)]) : [], optionLabel: 'Todos los estados' });
  },
  mount(ctx, root) {
    const { M } = ctx, S = M.sector;
    const tab = TECH_TABS.includes(ctx.params.get('tab')) ? ctx.params.get('tab') : 'tecnologias';
    wireList(ctx, root, ({ q, f, limit }) => {
      if (tab === 'tecnologias' || tab === 'procesos') {
        const kind = tab === 'tecnologias' ? 'technology' : 'process';
        const arr = M.domain.filter(x => x.kind === kind && matches(q, x.label, x.definition, x.synonyms, x.id));
        return { total: arr.length, html: table(
          [{ label: tab === 'tecnologias' ? 'Tecnología' : 'Proceso' }, { label: 'Definición' }, { label: tab === 'tecnologias' ? 'Adopciones' : 'Fuentes', num: true }],
          arr.slice(0, limit).map(x => ({ id: x.id, cells: [titleCell(x.id, x.label), `<span class="clamp">${esc(x.definition)}</span>`, `<span class="num">${fmt(kind === 'technology' ? S.adoptions.filter(a => a.technology_id === x.id).length : (x.source_ids || []).length)}</span>`] }))) };
      }
      if (tab === 'adopciones') {
        const arr = S.adoptions.filter(x => matches(q, M.name(x.technology_id), M.name(x.entity?.id), x.note, x.id) && (!f || x.status === f));
        return { total: arr.length, html: table(
          [{ label: 'Tecnología · usuario' }, { label: 'Nota' }, { label: 'Estado' }],
          arr.slice(0, limit).map(x => ({ id: x.id, cells: [titleCell(x.id, `${M.name(x.technology_id)} · ${M.name(x.entity?.id)}`), `<span class="clamp">${esc(x.note)}</span>`, statusTag(x.status)] }))) };
      }
      if (tab === 'ofertas') {
        const arr = S.offerings.filter(x => matches(q, M.name(x.technology_id), M.name(x.provider_id), x.claim, x.id));
        return { total: arr.length, html: table(
          [{ label: 'Oferta' }, { label: 'Lo que declara' }, { label: 'Tipo' }],
          arr.slice(0, limit).map(x => ({ id: x.id, cells: [titleCell(x.id, `${M.name(x.technology_id)}${x.provider_id ? ' · ' + M.name(x.provider_id) : ''}`), `<span class="clamp">${esc(x.claim)}</span>`, tag(statusLabel(x.kind), 'hypothesis')] }))) };
      }
      const arr = S.problems.filter(x => matches(q, x.label, x.description, x.id));
      return { total: arr.length, html: table(
        [{ label: 'Problema' }, { label: 'Descripción' }, { label: 'Clasificación' }],
        arr.slice(0, limit).map(x => ({ id: x.id, cells: [titleCell(x.id, x.label), `<span class="clamp">${esc(x.description)}</span>`, tag(statusLabel(x.classification), 'documented')] }))) };
    });
  },
};

/* ───────── Indicadores ───────── */
export const indicadores = {
  title: 'Indicadores', icon: 'metrics', group: 'Investigación',
  render(ctx) {
    const { M } = ctx;
    const tab = ctx.params.get('tab') === 'calculos' ? 'calculos' : 'valores';
    return pageHead({ title: 'Indicadores y cálculos', lede: 'Cada valor viaja con su unidad, período, universo y fuente. No se suman magnitudes de universos distintos.' }) +
      tabs(ctx, [['valores', 'Valores publicados', M.has('metrics') ? M.metrics.length : null], ['calculos', 'Cálculos derivados', M.has('calculations') ? M.calculations.length : null]], tab) +
      listShell(ctx, { placeholder: 'Buscar indicador, unidad, período o universo…', options: tab === 'valores' ? Object.keys(M.count(M.metrics, m => m.classification)).map(k => [k, statusLabel(k)]) : [], optionLabel: 'Todas las clases' });
  },
  mount(ctx, root) {
    const { M } = ctx;
    const tab = ctx.params.get('tab') === 'calculos' ? 'calculos' : 'valores';
    wireList(ctx, root, ({ q, f, limit }) => {
      if (tab === 'calculos') {
        const arr = M.calculations.filter(x => matches(q, M.name(x.indicator_id), x.operation, x.id));
        return { total: arr.length, unit: 'cálculos', html: table(
          [{ label: 'Cálculo' }, { label: 'Resultado', num: true }, { label: 'Operación' }, { label: 'Clase' }],
          arr.slice(0, limit).map(x => ({ id: x.id, cells: [titleCell(x.id, M.name(x.indicator_id)), `<b class="num">${fmt(x.result?.value)}</b> <span class="small">${esc(M.name(x.result?.unit_id))}</span>`, esc(statusLabel(x.operation)), statusTag(x.classification)] }))) };
      }
      const arr = M.metrics.filter(x => matches(q, M.name(x.indicator_id), M.name(x.unit_id), x.period?.label, x.scope?.label, x.id) && (!f || x.classification === f));
      return { total: arr.length, unit: 'valores', html: table(
        [{ label: 'Indicador' }, { label: 'Valor', num: true }, { label: 'Período' }, { label: 'Universo' }],
        arr.slice(0, limit).map(x => ({ id: x.id, cells: [titleCell(x.id, M.name(x.indicator_id)), `<b class="num">${fmt(x.value)}</b><div class="small">${esc(M.name(x.unit_id))}</div>`, esc(x.period?.label || '—'), `<span class="clamp">${esc(x.scope?.label || '—')}</span>`] }))) };
    });
  },
};
