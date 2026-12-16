// Modelo de lectura para la UI. Sólo indexa, resuelve referencias y cuenta;
// nunca recalcula puntuaciones ni infiere juicios comerciales.
import { RESEARCH_DOCS } from './contract.js';

export const KIND = {
  organization: 'Organización', establishment: 'Establecimiento', person: 'Persona',
  process: 'Proceso', technology: 'Tecnología', indicator: 'Indicador', concept: 'Concepto', unit: 'Unidad',
  evidence: 'Evidencia', source: 'Fuente', gap: 'Vacío', metric: 'Métrica', relationship: 'Vínculo',
  problem: 'Problema', adoption: 'Adopción', offering: 'Oferta', opportunity: 'Oportunidad', option: 'Alternativa',
  prospect: 'Prospecto', task: 'Prueba', action: 'Acción', course: 'Curso estratégico', calculation: 'Cálculo',
};

export function buildModel(bundle) {
  const R = bundle.research.data;
  const research = R.research;
  const sector = R.sector;
  const C = bundle.commercial?.data || null;
  const A = C?.analysis || null;
  const E = C?.evaluation || null;

  const index = new Map();
  const kindOf = new Map();
  const put = (list, kind) => { for (const x of list || []) { if (x?.id && !index.has(x.id)) { index.set(x.id, x); kindOf.set(x.id, typeof kind === 'function' ? kind(x) : kind); } } };

  // Vacíos: research.limitations es una lista de textos "V-01 · Tema. Detalle".
  const gaps = (research.limitations || []).map((t, i) => {
    const s = String(t);
    const m = s.match(/^(V-\d+)\s*·\s*(.*)$/);
    const id = m ? m[1] : `V-${String(i + 1).padStart(2, '0')}`;
    const body = m ? m[2] : s;
    const dot = body.indexOf('. ');
    return { id, topic: dot > 0 ? body.slice(0, dot) : body, missing: dot > 0 ? body.slice(dot + 2) : '' };
  });

  put(R.organizations.records, 'organization');
  put(R.establishments.records, 'establishment');
  put(R.people.records, 'person');
  put(R.domain.records, x => x.kind in KIND ? x.kind : 'concept');
  put(research.evidence, 'evidence');
  put(research.sources, 'source');
  put(gaps, 'gap');
  put(R.metrics.records, 'metric');
  put(R.calculations.records, 'calculation');
  put(R.relationships.records, 'relationship');
  put(sector.problems, 'problem');
  put(sector.adoptions, 'adoption');
  put(sector.offerings, 'offering');

  const options = new Map();
  if (A) {
    put(A.opportunities, 'opportunity');
    put(A.prospects, 'prospect');
    put(A.validation_tasks, 'task');
    put(A.strategy?.actions, 'action');
    put(A.strategy?.courses, 'course');
    for (const o of A.opportunities) for (const x of o.options || []) {
      const rec = { ...x, opportunity_id: o.id };
      options.set(x.id, rec);
      if (!index.has(x.id)) { index.set(x.id, rec); kindOf.set(x.id, 'option'); }
    }
  }

  const byId = id => index.get(id);
  const label = x => x?.name || x?.public_name || x?.label || x?.title || x?.topic || x?.hypothesis || x?.task || x?.claim || x?.id || '';
  const prospectName = p => C?.directory?.[p.id]?.organization || label(byId(p.organization_ref?.id)) || p.organization_ref?.id;
  const name = id => {
    const x = byId(id);
    if (!x) return id;
    if (kindOf.get(id) === 'prospect') return prospectName(x);
    if (kindOf.get(id) === 'metric') return label(byId(x.indicator_id)) || id;
    if (kindOf.get(id) === 'adoption') return `${label(byId(x.technology_id))} · ${label(byId(x.entity?.id))}`;
    if (kindOf.get(id) === 'relationship') return `${label(byId(x.subject?.id)) || x.subject?.id} → ${label(byId(x.object?.id)) || x.object?.id}`;
    return label(x);
  };

  // Secuencia de validación: orden cualitativo del análisis (no ranking).
  const seq = (A?.validation_sequence || []).map((s, i) => ({
    ...s, order: i + 1,
    opportunity_id: E?.assessments?.[s.option_ids?.[0]]?.opportunity_id || options.get(s.option_ids?.[0])?.opportunity_id,
  }));
  const seqByOpp = new Map(seq.map(s => [s.opportunity_id, s]));
  const opportunities = A ? [...A.opportunities].sort((a, b) => (seqByOpp.get(a.id)?.order ?? 99) - (seqByOpp.get(b.id)?.order ?? 99)) : [];

  const relsOf = id => R.relationships.records.filter(r => r.subject?.id === id || r.object?.id === id);
  const prospectsOfOpp = id => (A?.prospects || []).filter(p => p.opportunity_id === id);
  const prospectsOfOrg = id => (A?.prospects || []).filter(p => p.organization_ref?.id === id);
  const tasksOfOpp = id => (A?.validation_tasks || []).filter(t => t.opportunity_id === id);
  const segmentsOf = id => sector.entity_details.filter(d => d.entity?.id === id).flatMap(d => d.segment_ids || []);
  const orgsInSegment = segId => sector.entity_details.filter(d => d.entity?.kind === 'organization' && (d.segment_ids || []).includes(segId)).length;

  // Compatibilidad entre la publicación documental y el análisis comercial.
  const pub = A?.inputs?.publication;
  const compat = !A ? { state: 'absent' } :
    pub?.market_id !== research.market_id ? { state: 'incompatible', reason: `El análisis corresponde a ${pub?.market_id}, la investigación a ${research.market_id}.` } :
    pub?.as_of !== research.as_of ? { state: 'incompatible', reason: `El análisis usa el corte ${pub?.as_of}; la investigación cargada tiene corte ${research.as_of}.` } :
    { state: 'compatible' };

  // Secciones presentes en la publicación. Una sección ausente no es una sección vacía.
  const availability = bundle.research.availability || {};
  const has = key => key === 'commercial' ? !!A : availability[key] !== false;
  const missingSections = () => Object.entries(RESEARCH_DOCS).filter(([k]) => availability[k] === false).map(([, d]) => d.label);

  const count = (list, f) => (list || []).reduce((acc, x) => { const k = f(x); acc[k] = (acc[k] || 0) + 1; return acc; }, {});

  return {
    bundle, research, sector, gaps, A, E, C, options, seq, seqByOpp, opportunities, compat,
    organizations: R.organizations.records,
    establishments: R.establishments.records,
    people: R.people.records,
    relationships: R.relationships.records,
    relationshipTypes: R.relationships.custom_types || [],
    domain: R.domain.records,
    metrics: R.metrics.records,
    calculations: R.calculations.records,
    has, missingSections, sectionLabel: key => RESEARCH_DOCS[key]?.label || key,
    index, kindOf, byId, label, name, prospectName,
    relsOf, prospectsOfOpp, prospectsOfOrg, tasksOfOpp, segmentsOf, orgsInSegment, count,
    distinctProspectOrgs: new Set((A?.prospects || []).map(p => p.organization_ref?.id)).size,
    kindLabel: id => KIND[kindOf.get(id)] || 'Registro',
  };
}
