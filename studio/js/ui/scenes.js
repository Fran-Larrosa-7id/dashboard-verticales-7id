// Escenas SVG explicativas (manual 7iDeas §6). Línea 1.5–2px, geometría recta,
// documentos como rectángulos con barras grises, rojo sólo en el resultado.
// Todas tienen un fotograma estático legible (prefers-reduced-motion).

const bars = (x, y, widths, gap = 9) => widths.map((w, i) => `<rect class="bar-txt" x="${x}" y="${y + i * gap}" width="${w}" height="3"/>`).join('');

/** Arranque: los paquetes llegan, se leen y quedan ordenados como registros. */
export function bootScene() {
  const recs = ['Investigación', 'Directorio', 'Relaciones', 'Indicadores', 'Comercial', 'Evaluación CR-1'];
  return `<svg class="scene sc-boot" viewBox="0 0 520 300" role="img" aria-label="Los paquetes ZIP se abren, se leen y se ordenan como registros consultables">
    <g style="color:#fff">
      <g class="doc-in" style="--n:0;--r:-20deg"><path class="st" d="M24 52h96v124H24z"/><path class="st" d="M24 52h96v18H24z"/><rect x="66" y="56" width="12" height="10" fill="currentColor" opacity=".5"/>${bars(36, 86, [70, 56, 64, 44, 60, 50, 66, 38, 58])}</g>
      <g class="doc-in" style="--n:1;--r:16deg"><path class="st" d="M44 128h96v124H44z" fill="#191919"/><path class="st" d="M44 128h96v18H44z"/><rect x="86" y="132" width="12" height="10" fill="currentColor" opacity=".5"/>${bars(56, 162, [64, 52, 70, 46, 58, 40, 62, 48])}</g>
      <rect class="scan" x="40" y="128" width="104" height="2" fill="#FFC400"/>
      <path class="st2 march flow" d="M156 150h70" stroke="currentColor" opacity=".7"/>
      <path class="st" d="M222 143l8 7-8 7"/>
      ${recs.map((r, i) => `<g class="rec" data-rec="${i}"><path class="st" d="M250 ${28 + i * 42}h246v32H250z"/><rect x="262" y="${40 + i * 42}" width="8" height="8" fill="currentColor"/><text x="282" y="${48 + i * 42}" fill="currentColor" font-size="13" font-weight="600" font-family="Inter, sans-serif">${r}</text></g>`).join('')}
    </g></svg>`;
}

/**
 * Inicio: dos registros se cotejan fila a fila; una fila no coincide,
 * sigue de largo, dobla y queda marcada para revisión (el resultado, en rojo).
 */
export function matchScene() {
  const rows = [0, 1, 2, 3, 4];
  const wa = [58, 46, 62, 50, 54], wb = [52, 60, 44, 56, 48];
  const y = i => 30 + i * 30;
  return `<svg class="scene sc-match" viewBox="0 0 290 214" role="img" aria-label="Dos registros se cotejan: cuatro filas coinciden y una excepción se aparta para revisarla">
    <g style="color:#fff">
      <path class="st" d="M1 6h96v170H1z" opacity=".55"/><path class="st" d="M193 6h96v170h-96z" opacity=".55"/>
      ${rows.map(i => `<g class="row-a" style="--n:${i}"><rect x="12" y="${y(i) - 4}" width="8" height="8" fill="currentColor" opacity="${i === 3 ? 1 : .55}"/><rect class="bar-txt" x="26" y="${y(i) - 1.5}" width="${wa[i]}" height="3"/></g>`).join('')}
      ${rows.map(i => i === 3 ? '' : `<g class="row-b" style="--n:${i}"><rect x="204" y="${y(i) - 4}" width="8" height="8" fill="currentColor" opacity=".55"/><rect class="bar-txt" x="218" y="${y(i) - 1.5}" width="${wb[i]}" height="3"/></g>`).join('')}
      ${rows.map(i => i === 3 ? '' : `<path class="st draw link-ok" pathLength="1" style="--n:${i}" d="M97 ${y(i)}h96"/>`).join('')}
      <g class="exc"><path class="st march" d="M204 ${y(3) - 4}h8v8h-8z" opacity=".5"/></g>
      <path class="st2 draw exc-path" pathLength="1" d="M97 ${y(3)}h44v${200 - y(3) - 4}h20"/>
      <rect class="hit" fill="#fff" x="161" y="190" width="14" height="14"/>
    </g></svg>`;
}

/** Validación: las preguntas están preparadas; falta que una persona decida. */
export function humanScene() {
  return `<svg class="scene sc-human loop" viewBox="0 0 260 170" role="img" aria-label="Las pruebas están preparadas; la decisión de ejecutarlas es humana">
    <g style="color:#fff">
      <path class="st" d="M1 1h170v168H1z" opacity=".55"/>
      ${[0, 1, 2, 3].map(i => `<g class="q-row" style="--n:${i}"><path class="st" d="M16 ${22 + i * 26}h10v10H16z"/><rect class="bar-txt" x="36" y="${25.5 + i * 26}" width="${[104, 86, 112, 70][i]}" height="3"/></g>`).join('')}
      <g class="press"><path class="st2" d="M16 132h140v24H16z"/><rect class="bar-txt" x="56" y="142.5" width="60" height="3" style="opacity:.6"/></g>
      <g class="cursor" transform="translate(0 0)"><path d="M120 140l0 22 6-6 4 9 4-2-4-9h8z" fill="#fff" stroke="#191919" stroke-width="1.2"/></g>
    </g></svg>`;
}

/** Evidencias: una afirmación se conecta con su evidencia y su fuente. */
export function chainScene() {
  const nodes = [['Afirmación', 0], ['Evidencia', 1], ['Fuente', 2]];
  return `<svg class="scene sc-chain" viewBox="0 0 420 90" role="img" aria-label="Cada afirmación se conecta con su evidencia y su fuente">
    <g style="color:#191919">
      ${nodes.map(([t, i]) => `<g class="node" style="--n:${i}"><path class="st" d="M${1 + i * 150} 13h118v64H${1 + i * 150}z"/>
        ${bars(14 + i * 150, 50, i === 2 ? [50] : [70, 48], 9)}
        <text x="${14 + i * 150}" y="38" font-size="12" font-weight="700" fill="currentColor" font-family="Inter, sans-serif">${t}</text></g>`).join('')}
      <path class="st draw edge" pathLength="1" style="--n:0" d="M119 45h32"/>
      <path class="st draw edge" pathLength="1" style="--n:1" d="M269 45h32"/>
      <rect class="node red-fill" style="--n:2.6" x="402" y="22" width="9" height="9"/>
    </g></svg>`;
}
