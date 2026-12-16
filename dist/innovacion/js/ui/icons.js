// Íconos de línea propios: 1.5px, geometría recta, sin redondeos.
const P = {
  home: '<path d="M3 10.5 12 4l9 6.5"/><path d="M5.5 9v11h13V9"/><path d="M10 20v-6h4v6"/>',
  market: '<path d="M4 4h16v16H4z"/><path d="M4 10h16M10 10v10"/>',
  directory: '<path d="M4 5h16M4 12h16M4 19h16"/><path d="M4 5h2v14H4z"/>',
  tech: '<path d="M7 4h10v6H7zM4 14h7v6H4zM13 14h7v6h-7z"/><path d="M12 10v4M7.5 14v-2h9v2"/>',
  metrics: '<path d="M4 20h16"/><path d="M6 20v-6h3v6M11 20V8h3v12M16 20v-9h3v9"/>',
  opportunities: '<path d="M12 3 21 12 12 21 3 12z"/><path d="M12 8v8M8 12h8"/>',
  prospects: '<path d="M4 4h16v16H4z"/><path d="M9 9h6v6H9z"/>',
  validation: '<path d="M5 4h14v16H5z"/><path d="m8.5 9 1.5 1.5L13 7.5M8.5 15h7"/>',
  graph: '<path d="M10 10h4v4h-4zM3 3h4v4H3zM17 3h4v4h-4zM3 17h4v4H3zM17 17h4v4h-4z"/><path d="M7 7l3 3M17 7l-3 3M7 17l3-3M17 17l-3-3"/>',
  evidence: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h5"/>',
  library: '<path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="m16 5 3.8-1 3 15.4-3.8 1z" transform="translate(-2.5 0)"/>',
  search: '<path d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z"/><path d="m15.5 15.5 5 5"/>',
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  back: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v6H4V6h6"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>',
  shield: '<path d="M12 3 20 6v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  warn: '<path d="M12 3 22 20H2z"/><path d="M12 10v4M12 16.5v1"/>',
  info: '<path d="M4 4h16v16H4z"/><path d="M12 11v6M12 7.5v1"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  cross: '<path d="m6 6 12 12M18 6 6 18"/>',
  doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/>',
  upload: '<path d="M12 20V9M7 14l5-5 5 5M4 4h16"/>',
};

export const icon = (name, cls = '') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true" focusable="false">${P[name] || ''}</svg>`;

/** Marca del producto: un marco con un cuadrado rojo desplazado (lo destacado dentro del mercado). */
export const productMark = () => `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <path d="M1.75 1.75h28.5v28.5H1.75z" fill="none" stroke="#fff" stroke-width="1.5"/>
  <path d="M8 8h16M8 14h10M8 20h6" stroke="#fff" stroke-width="1.5" opacity=".45"/>
  <path d="M19 19h7v7h-7z" fill="#FF0000"/></svg>`;
