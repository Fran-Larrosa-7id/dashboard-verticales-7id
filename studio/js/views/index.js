import { home } from './home.js';
import { panorama, directorio, tecnologia, indicadores } from './research.js';
import { oportunidades, prospectos, validacion } from './commercial.js';
import { grafo, evidencias, biblioteca } from './knowledge.js';

export const VIEWS = {
  inicio: home, panorama, directorio, tecnologia, indicadores,
  oportunidades, prospectos, validacion, grafo, evidencias, biblioteca,
};

export const NAV = [
  ['', ['inicio']],
  ['Investigación', ['panorama', 'directorio', 'tecnologia', 'indicadores']],
  ['Análisis comercial', ['oportunidades', 'prospectos', 'validacion']],
  ['Conocimiento', ['grafo', 'evidencias', 'biblioteca']],
];

// Secciones de la publicación que necesita cada vista (según la pestaña).
// Si alguna no vino en el paquete, la vista avisa que no está incluida en lugar de mostrar ceros.
export const NEEDS = {
  panorama: () => ['organizations', 'sector'],
  directorio: p => ({ establecimientos: ['establishments'], personas: ['people'] }[p.get('tab')] || ['organizations', 'sector']),
  tecnologia: p => ({ adopciones: ['sector', 'domain'], ofertas: ['sector'], problemas: ['sector'] }[p.get('tab')] || ['domain']),
  indicadores: p => (p.get('tab') === 'calculos' ? ['calculations'] : ['metrics', 'domain']),
  grafo: () => ['relationships', 'organizations'],
};
