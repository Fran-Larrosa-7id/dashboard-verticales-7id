// Lector ZIP mínimo, sin dependencias. Lee el directorio central y
// descomprime cada entrada bajo demanda con DecompressionStream('deflate-raw').
// Soporta los métodos 0 (store) y 8 (deflate). No soporta ZIP64 ni cifrado:
// en esos casos falla de forma explícita.

const SIG_EOCD = 0x06054b50;
const SIG_CEN = 0x02014b50;
const SIG_LOC = 0x04034b50;

export class ZipError extends Error {}

export class ZipArchive {
  /** @param {ArrayBuffer} buffer */
  constructor(buffer, label = 'ZIP') {
    this.buffer = buffer;
    this.label = label;
    this.view = new DataView(buffer);
    this.entries = new Map();
    this.#readDirectory();
  }

  #readDirectory() {
    const v = this.view;
    const len = v.byteLength;
    // El EOCD está en los últimos 22 bytes + comentario (máx. 65535).
    let eocd = -1;
    for (let i = len - 22; i >= Math.max(0, len - 22 - 0xffff); i--) {
      if (v.getUint32(i, true) === SIG_EOCD) { eocd = i; break; }
    }
    if (eocd < 0) throw new ZipError(`${this.label}: no es un ZIP válido (falta el directorio central).`);
    const count = v.getUint16(eocd + 10, true);
    const cdOffset = v.getUint32(eocd + 16, true);
    if (count === 0xffff || cdOffset === 0xffffffff) throw new ZipError(`${this.label}: formato ZIP64 no soportado.`);

    const utf8 = new TextDecoder('utf-8');
    const cp437 = new TextDecoder('latin1');
    let p = cdOffset;
    for (let i = 0; i < count; i++) {
      if (v.getUint32(p, true) !== SIG_CEN) throw new ZipError(`${this.label}: directorio central dañado.`);
      const flags = v.getUint16(p + 8, true);
      const method = v.getUint16(p + 10, true);
      const compressedSize = v.getUint32(p + 20, true);
      const size = v.getUint32(p + 24, true);
      const nameLen = v.getUint16(p + 28, true);
      const extraLen = v.getUint16(p + 30, true);
      const commentLen = v.getUint16(p + 32, true);
      const localOffset = v.getUint32(p + 42, true);
      const nameBytes = new Uint8Array(this.buffer, p + 46, nameLen);
      const name = ((flags & 0x800) ? utf8 : cp437).decode(nameBytes).replaceAll('\\', '/');
      if (!name.endsWith('/')) {
        this.entries.set(name, { name, method, compressedSize, size, localOffset, encrypted: !!(flags & 1) });
      }
      p += 46 + nameLen + extraLen + commentLen;
    }
  }

  /** Nombres de archivo, sin carpetas. */
  list() { return [...this.entries.keys()]; }

  has(name) { return this.entries.has(name); }

  /** Devuelve la ruta más corta que termina en `suffix` (evita copias dentro de revisions/). */
  find(suffix) {
    let best = null;
    for (const name of this.entries.keys()) {
      if ((name === suffix || name.endsWith('/' + suffix)) && (!best || name.length < best.length)) best = name;
    }
    return best;
  }

  /** @returns {Promise<Uint8Array>} */
  async bytes(name) {
    const e = this.entries.get(name);
    if (!e) throw new ZipError(`${this.label}: falta el archivo «${name}».`);
    if (e.encrypted) throw new ZipError(`${this.label}: «${name}» está cifrado.`);
    const v = this.view;
    if (v.getUint32(e.localOffset, true) !== SIG_LOC) throw new ZipError(`${this.label}: cabecera local dañada en «${name}».`);
    const nameLen = v.getUint16(e.localOffset + 26, true);
    const extraLen = v.getUint16(e.localOffset + 28, true);
    const start = e.localOffset + 30 + nameLen + extraLen;
    const raw = new Uint8Array(this.buffer, start, e.compressedSize);
    if (e.method === 0) return raw.slice();
    if (e.method !== 8) throw new ZipError(`${this.label}: método de compresión ${e.method} no soportado en «${name}».`);
    if (typeof DecompressionStream === 'undefined') throw new ZipError('Este navegador no puede descomprimir ZIP (falta DecompressionStream). Usá Chrome, Edge, Firefox o Safari actuales.');
    const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    const out = new Uint8Array(await new Response(stream).arrayBuffer());
    if (out.byteLength !== e.size) throw new ZipError(`${this.label}: tamaño inesperado al descomprimir «${name}».`);
    return out;
  }

  async text(name) { return new TextDecoder('utf-8').decode(await this.bytes(name)); }

  async json(name) {
    const t = await this.text(name);
    try { return JSON.parse(t); } catch (err) { throw new ZipError(`${this.label}: «${name}» no es JSON válido (${err.message}).`); }
  }
}

export async function sha256Hex(buffer) {
  if (!globalThis.crypto?.subtle) return null; // contexto no seguro: no se puede verificar
  const h = await crypto.subtle.digest('SHA-256', buffer);
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
}
