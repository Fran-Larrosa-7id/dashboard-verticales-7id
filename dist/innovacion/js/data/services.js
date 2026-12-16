// Capa de servicios. Es la única puerta de entrada a los datos para la aplicación:
//
//   CatalogService   qué mercados y revisiones hay (studio/catalog.json)
//   ResearchService  carga y normaliza una investigación publicada
//   CommercialService carga y normaliza un análisis comercial (opcional)
//   loadMarket()     arma el paquete completo de una revisión de un mercado
//   readDocument()   lee un documento original para la biblioteca
//
// Las fuentes concretas (ZIP, JSON locales, adaptador de Vertical Intelligence)
// viven en ./sources. Las pantallas reciben siempre la misma forma de datos,
// venga de donde venga, y saben qué secciones faltan (availability).
import { DataError, browserIO } from './io.js';
import { RESEARCH_DOCS, COMMERCIAL_DOCS, PACKAGE_MARKERS } from './contract.js';
import { openSource, ZipSource } from './sources/index.js';

const SUPPORTED_CATALOGS = ['studio-catalog-1', 'studio-catalog-2'];

/* ───────────── Catálogo ───────────── */

/**
 * Forma normalizada del catálogo:
 * { company_url, markets: [{ id, label, highlights, attachments, revisions: [{ id, label, research, commercial, highlights, attachments }] }] }
 * studio-catalog-1 (una publicación por mercado) se lee como un mercado con una sola revisión.
 */
export function normalizeCatalog(raw) {
  if (!raw || !Array.isArray(raw.markets)) throw new DataError('Esquema desconocido en catalog.json', 'Falta la lista "markets".');
  if (!SUPPORTED_CATALOGS.includes(raw.schema)) throw new DataError('Versión de catálogo no soportada', String(raw.schema));
  const markets = raw.markets.map((m, i) => {
    if (!m.id) throw new DataError('Mercado sin identificador en catalog.json', `Entrada ${i + 1}.`);
    const revs = Array.isArray(m.revisions) && m.revisions.length
      ? m.revisions
      : [{ id: m.revision || 'actual', label: m.revision_label || '', research: m.research, commercial: m.commercial }];
    const revisions = revs.map((r, j) => {
      if (!r.research) throw new DataError(`La revisión ${r.id || j + 1} de ${m.id} no tiene investigación`, 'Cada revisión necesita al menos el paquete de investigación.');
      return {
        id: String(r.id || `r${j + 1}`), label: r.label || '', research: r.research, commercial: r.commercial || null,
        highlights: r.highlights || m.highlights || null,
        attachments: [...(m.attachments || []), ...(r.attachments || [])],
      };
    });
    return { id: String(m.id), label: m.label || '', revisions };
  });
  return { company_url: raw.company_url || '', markets };
}

export const CatalogService = {
  async load(io = browserIO, url = 'catalog.json') {
    const text = await io.text(url);
    if (text == null) throw new DataError('No se encontró el catálogo de mercados', `${url} no existe.`);
    let raw;
    try { raw = JSON.parse(text); } catch (err) { throw new DataError('catalog.json no es JSON válido', err.message); }
    return normalizeCatalog(raw);
  },

  /** Mercado y revisión pedidos (o los primeros). Las revisiones se listan de la más reciente a la más antigua. */
  pick(catalog, marketId, revisionId) {
    const market = catalog.markets.find(m => m.id === marketId) || catalog.markets[0];
    if (!market) return null;
    const revision = market.revisions.find(r => r.id === revisionId) || market.revisions[0];
    return { market, revision };
  },
};

/* ───────────── Normalización ───────────── */

const arr = v => (Array.isArray(v) ? v : []);
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});

function requireFields(o, keys, where) {
  const missing = keys.filter(k => o?.[k] == null || o[k] === '');
  if (missing.length) throw new DataError(`Esquema desconocido en ${where}`, `Faltan los campos: ${missing.join(', ')}.`);
}

function normalizeResearch(r) {
  requireFields(r, ['market_id', 'market_name'], RESEARCH_DOCS.research.path);
  return {
    ...r,
    region: r.region || '', as_of: r.as_of || '', level: r.level ?? '',
    segments: arr(r.segments), sources: arr(r.sources), evidence: arr(r.evidence), limitations: arr(r.limitations),
  };
}

const records = d => ({ ...obj(d), records: arr(d?.records) });

function normalizeSector(s) {
  const o = obj(s);
  return { ...o, entity_details: arr(o.entity_details), relationship_details: arr(o.relationship_details), adoptions: arr(o.adoptions), offerings: arr(o.offerings), problems: arr(o.problems), coverage: arr(o.coverage) };
}

function normalizeAnalysis(a) {
  const doc = obj(a);
  if (!doc.analysis || typeof doc.analysis !== 'object') throw new DataError(`Esquema desconocido en ${COMMERCIAL_DOCS.analysis.path}`, 'Falta el bloque "analysis".');
  const an = doc.analysis, st = obj(an.strategy), ev = obj(doc.evaluation);
  return {
    ...doc,
    analysis: {
      ...an,
      inputs: obj(an.inputs),
      opportunities: arr(an.opportunities).map(o => ({ ...o, options: arr(o.options) })),
      prospects: arr(an.prospects), validation_sequence: arr(an.validation_sequence),
      validation_tasks: arr(an.validation_tasks), human_results: arr(an.human_results),
      strategy: { ...st, actions: arr(st.actions), courses: arr(st.courses) },
    },
    evaluation: { ...ev, assessments: obj(ev.assessments), comparisons: arr(ev.comparisons) },
    directory: obj(doc.directory), citations: obj(doc.citations),
    active_act_ids: arr(doc.active_act_ids),
  };
}

/* ───────────── Servicios ───────────── */

export const ResearchService = {
  /** @returns {{ data, availability: Record<string, boolean>, info, docs, source }} */
  async load(ref, { io = browserIO, file, step } = {}) {
    step?.('research:open');
    const source = await openSource(ref, { io, file, label: 'de investigación' });
    step?.('research:read');
    source.anchor(RESEARCH_DOCS.research.path);
    const data = {}, availability = {};
    for (const [key, d] of Object.entries(RESEARCH_DOCS)) {
      const doc = await source.json(d.path);
      availability[key] = doc != null;
      if (doc == null && d.required) throw new DataError('Falta la investigación', `No está ${d.path} en ${source.info.name}.`);
      data[key] = doc;
    }
    data.research = normalizeResearch(data.research);
    for (const k of ['organizations', 'establishments', 'people', 'relationships', 'domain', 'metrics', 'calculations']) {
      data[k] = records(data[k]);
      if (data[k].market_id && data[k].market_id !== data.research.market_id)
        throw new DataError('Paquete de investigación incoherente', `${RESEARCH_DOCS[k].path} pertenece a ${data[k].market_id}, no a ${data.research.market_id}.`);
    }
    data.sector = normalizeSector(data.sector);
    const docs = (await source.documents()).map(d => ({ ...d, pkg: 'research' }));
    return { data, availability, info: source.info, pkg: source.info, docs, source };
  },
};

export const CommercialService = {
  /** null cuando la revisión no tiene análisis comercial: ausencia explícita, no error. */
  async load(ref, { io = browserIO, file, step } = {}) {
    if (!ref && !file) return null;
    step?.('commercial:open');
    const source = await openSource(ref || {}, { io, file, label: 'comercial' });
    step?.('commercial:read');
    source.anchor(COMMERCIAL_DOCS.analysis.path);
    const raw = await source.json(COMMERCIAL_DOCS.analysis.path);
    if (raw == null) throw new DataError('Falta el análisis comercial', `No está ${COMMERCIAL_DOCS.analysis.path} en ${source.info.name}.`);
    const docs = (await source.documents()).map(d => ({ ...d, pkg: 'commercial' }));
    return { data: normalizeAnalysis(raw), info: source.info, pkg: source.info, docs, source };
  },
};

/**
 * Carga una revisión de un mercado. `files` permite abrir ZIP elegidos a mano.
 * @returns {Promise<{entry, research, commercial}>}
 */
export async function loadMarket({ market, revision, catalog, files = {}, io = browserIO, step }) {
  const research = await ResearchService.load(revision.research, { io, file: files.research, step });
  const commercial = await CommercialService.load(revision.commercial, { io, file: files.commercial, step });
  step?.('model');
  return {
    entry: {
      id: market.id, label: market.label, revision: { id: revision.id, label: revision.label },
      revisions: market.revisions.map(r => ({ id: r.id, label: r.label })),
      highlights: revision.highlights, attachments: revision.attachments,
    },
    catalog, research, commercial,
  };
}

/** Clasifica ZIP soltados en la pantalla de inicio. */
export async function classifyFiles(files) {
  const out = {};
  for (const f of files) { const kind = await ZipSource.sniff(f, PACKAGE_MARKERS); if (kind && !out[kind]) out[kind] = f; }
  return out;
}

/** Lee un documento original (Markdown) para la biblioteca. */
export async function readDocument(bundle, doc, io = browserIO) {
  if (doc.pkg === 'attachment') {
    const t = await io.text(doc.path);
    if (t == null) throw new DataError('No se encontró el documento', doc.path);
    return t;
  }
  const part = doc.pkg === 'research' ? bundle.research : bundle.commercial;
  return part.source.text(doc.path);
}
