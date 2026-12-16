// Fuente: un paquete ZIP publicado (tal como llega en 03-datos-reales).
// Se descomprime en el navegador y se verifica su huella SHA-256 si el catálogo la registra.
import { ZipArchive, ZipError, sha256Hex } from '../../lib/zip.js';
import { DataError } from '../io.js';

export class ZipSource {
  /**
   * @param {{zip:string, sha256?:string}} ref  entrada del catálogo
   * @param {{io: import('../io.js').IO, file?: File|Blob, label: string}} opts
   */
  constructor(ref, { io, file, label }) {
    this.ref = ref; this.io = io; this.file = file; this.label = label;
    this.zip = null; this.root = '';
    this.info = null;
  }

  async open() {
    let buffer;
    if (this.file) buffer = await this.file.arrayBuffer();
    else {
      buffer = await this.io.bytes(this.ref.zip);
      if (!buffer) throw new DataError(`No se encontró el paquete ${this.label}`, `${this.ref.zip} no existe.`);
    }
    const actual = await sha256Hex(buffer);
    const expected = this.ref.sha256;
    let integrity;
    if (!expected) integrity = { state: 'unlisted', actual };
    else if (actual == null) integrity = { state: 'unverifiable', expected };
    else if (actual === expected) integrity = { state: 'verified', expected, actual };
    else throw new DataError(`La huella del paquete ${this.label} no coincide`,
      `Esperada ${expected}\nObtenida ${actual}\nNo se muestran datos de un paquete alterado o distinto al registrado.`);

    try { this.zip = new ZipArchive(buffer, `Paquete ${this.label}`); }
    catch (err) { throw new DataError(`No se pudo leer el paquete ${this.label}`, err.message); }

    this.info = {
      kind: 'zip', integrity, bytes: buffer.byteLength,
      name: this.file?.name || decodeURIComponent(String(this.ref.zip).split('/').pop()),
    };
    return this;
  }

  /** Raíz del paquete: carpeta que contiene el documento ancla (los ZIP suelen traer una carpeta envolvente). */
  anchor(path) {
    const found = this.zip.find(path);
    if (found) this.root = found.slice(0, found.length - path.length);
    return found;
  }

  /** @returns {Promise<any|null>} null si el documento no está en el paquete */
  async json(path) {
    const found = this.zip.has(this.root + path) ? this.root + path : this.zip.find(path);
    if (!found) return null;
    try { return await this.zip.json(found); }
    catch (err) { throw new DataError(`Documento ilegible en el paquete ${this.label}`, err instanceof ZipError ? err.message : `${path}: ${err.message}`); }
  }

  /** Documentos originales (Markdown) del paquete, para la biblioteca. */
  async documents() {
    return this.zip.list()
      .filter(n => n.startsWith(this.root) && /\.md$/i.test(n) && !n.includes('/revisions/'))
      .map(n => ({ path: n, name: n.slice(this.root.length) }));
  }

  async text(path) { return this.zip.text(path); }

  /** ¿Qué tipo de paquete es este archivo? Para el ingreso manual por arrastre. */
  static async sniff(file, markers) {
    try {
      const z = new ZipArchive(await file.arrayBuffer(), file.name);
      for (const [kind, path] of Object.entries(markers)) if (z.find(path)) return kind;
    } catch { /* no es un ZIP legible */ }
    return null;
  }
}
