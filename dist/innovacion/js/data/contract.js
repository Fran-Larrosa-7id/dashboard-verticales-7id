// Contrato de datos del Studio.
//
// Las pantallas no conocen archivos, ZIP ni endpoints: piden documentos lógicos
// por clave ("organizations", "analysis"…). Cada fuente (ZIP, carpeta de JSON
// locales y, más adelante, el adaptador de Vertical Intelligence) resuelve esas
// claves a su manera. Esta tabla es la única que sabe dónde vive cada documento
// dentro de un paquete publicado.

/** Documentos de una investigación publicada. Sólo `research` es obligatorio. */
export const RESEARCH_DOCS = {
  research:       { path: 'data/research.json', required: true, label: 'Investigación' },
  organizations:  { path: 'data/intelligence/organizations.json', label: 'Organizaciones' },
  establishments: { path: 'data/intelligence/establishments.json', label: 'Establecimientos' },
  people:         { path: 'data/intelligence/people.json', label: 'Personas' },
  relationships:  { path: 'data/intelligence/relationships.json', label: 'Vínculos' },
  domain:         { path: 'data/intelligence/domain.json', label: 'Dominio (tecnologías, procesos, indicadores)' },
  sector:         { path: 'data/intelligence/sector.json', label: 'Sector (segmentos, adopciones, ofertas, problemas)' },
  metrics:        { path: 'data/intelligence/metrics.json', label: 'Valores de indicadores' },
  calculations:   { path: 'data/intelligence/calculations.json', label: 'Cálculos' },
};

/** Documentos de un análisis comercial. Es opcional por completo. */
export const COMMERCIAL_DOCS = {
  analysis: { path: 'edicion/analysis.json', required: true, label: 'Análisis comercial' },
};

/** Clave del documento que identifica a cada tipo de paquete (para clasificar archivos soltados). */
export const PACKAGE_MARKERS = {
  research: RESEARCH_DOCS.research.path,
  commercial: COMMERCIAL_DOCS.analysis.path,
};
