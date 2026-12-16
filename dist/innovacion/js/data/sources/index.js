// Registro de fuentes de datos.
//
// Una fuente es cualquier objeto con esta forma (ver zip-source.js y json-source.js):
//   open()            → Promise<this>; deja en `info` { kind, integrity, bytes, name }
//   anchor(path)      → ubica la raíz del paquete a partir del documento ancla
//   json(path)        → Promise<objeto | null>   (null = el documento no está)
//   documents()       → Promise<[{ path, name }]> documentos originales para la biblioteca
//   text(path)        → Promise<string>
//
// El adaptador de Vertical Intelligence se registra con registerSource('vi', Clase)
// y se usa desde el catálogo con { "type": "vi", ... }. Las pantallas no cambian.
import { DataError } from '../io.js';
import { ZipSource } from './zip-source.js';
import { JsonSource } from './json-source.js';

const TYPES = new Map([['zip', ZipSource], ['json', JsonSource]]);

export function registerSource(type, SourceClass) { TYPES.set(type, SourceClass); }

/** Tipo de una referencia del catálogo: explícito o deducido de sus campos. */
export function sourceType(ref) {
  return ref?.type || (ref?.zip ? 'zip' : ref?.base ? 'json' : null);
}

export async function openSource(ref, { io, file, label }) {
  const type = file ? 'zip' : sourceType(ref);
  const Source = TYPES.get(type);
  if (!Source) throw new DataError(`Fuente de datos desconocida para el paquete ${label}`, `Tipo "${type}". Tipos registrados: ${[...TYPES.keys()].join(', ')}.`);
  return new Source(ref, { io, file, label }).open();
}

export { ZipSource, JsonSource };
