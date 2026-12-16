// Fuente: una carpeta con los JSON del paquete ya descomprimidos.
// Mismo árbol que dentro del ZIP (data/research.json, data/intelligence/*.json,
// edicion/analysis.json). Un archivo ausente es un dato ausente, no un error.
import { DataError, joinPath } from '../io.js';

export class JsonSource {
  /**
   * @param {{base:string, documents?:string[], label?:string}} ref
   * @param {{io: import('../io.js').IO, label: string}} opts
   */
  constructor(ref, { io, label }) {
    this.ref = ref; this.io = io; this.label = label; this.info = null;
  }

  async open() {
    if (!this.ref.base) throw new DataError(`Falta la carpeta del paquete ${this.label}`, 'La entrada del catálogo necesita "base".');
    this.info = {
      kind: 'json', integrity: { state: 'unlisted' }, bytes: null,
      name: this.ref.base.replace(/\/+$/, '').split('/').pop(),
    };
    return this;
  }

  anchor(path) { return path; }

  async json(path) {
    const url = joinPath(this.ref.base, path);
    const text = await this.io.text(url);
    if (text == null) return null;
    try { return JSON.parse(text); }
    catch (err) { throw new DataError(`Documento ilegible en el paquete ${this.label}`, `${url}: ${err.message}`); }
  }

  /** Los documentos Markdown se declaran en el catálogo (una carpeta servida no se puede listar). */
  async documents() {
    return (this.ref.documents || []).map(p => ({ path: p, name: p }));
  }

  async text(path) {
    const t = await this.io.text(joinPath(this.ref.base, path));
    if (t == null) throw new DataError('No se encontró el documento', path);
    return t;
  }
}
