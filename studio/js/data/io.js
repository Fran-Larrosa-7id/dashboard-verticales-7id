// Entrada/salida de bajo nivel. Es lo único que toca la red; en las pruebas
// (Node) se reemplaza por una implementación que lee del disco.

export class DataError extends Error {
  constructor(message, detail = '') { super(message); this.detail = detail; }
}

/**
 * @typedef {Object} IO
 * @property {(url:string) => Promise<ArrayBuffer|null>} bytes  null = no existe (404)
 * @property {(url:string) => Promise<string|null>} text        null = no existe (404)
 */

/** @param {string} url @param {'arrayBuffer'|'text'} as */
async function get(url, as) {
  let res;
  try { res = await fetch(encodeURI(url), { cache: 'no-store' }); }
  catch {
    throw new DataError('El navegador no pudo leer los datos',
      `No se pudo abrir ${url}. Si abriste el Studio con doble clic, iniciá el servidor local (node studio/serve.mjs).`);
  }
  if (res.status === 404) return null;
  if (!res.ok) throw new DataError('Error al leer los datos', `${url} respondió ${res.status}.`);
  return res[as]();
}

/** @type {IO} */
export const browserIO = {
  bytes: url => get(url, 'arrayBuffer'),
  text: url => get(url, 'text'),
};

/** Une una ruta base (carpeta) con una ruta relativa. */
export function joinPath(base, path) {
  if (!base) return path;
  return base.replace(/\/+$/, '') + '/' + path.replace(/^\/+/, '');
}
