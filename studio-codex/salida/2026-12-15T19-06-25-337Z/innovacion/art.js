const paths = {
 home:'M3 10 12 3l9 7v11h-6v-7H9v7H3z',
 panorama:'M3 20V10h4v10zm7 0V4h4v16zm7 0v-7h4v7z',
 directory:'M3 21V5l11-2v18M14 9h7v12M1 21h22M7 8h3M7 12h3M7 16h3M17 13h1M17 17h1',
 tech:'M6 6h12v12H6zM10 10h4v4h-4zM9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4',
 metrics:'M3 3v17h18M6 15l5-6 4 3 6-8m-5 0h5v5',
 opportunities:'M12 2 22 12 12 22 2 12zM8 12h8m-4-4v8',
 prospects:'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM16 4a3.5 3.5 0 0 1 0 7m1 3a5 5 0 0 1 5 5v2',
 validation:'M9 4H5v18h14V4h-4M9 2h6v5H9zM8 14l3 3 5-6',
 graph:'M10 5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0M2 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0m15 0a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0M6 16l5-9m3 0 4.5 9M7 18h10',
 evidence:'M14 18H4V3h12v6M7 7h6m-6 4h3m9 4a4 4 0 1 1-8 0 4 4 0 1 1 8 0m-1 3 4 4',
 library:'M3 4h4v16H3zm4 0h4v16H7zm6 1 4-1 5 15-4 1z',
 pin:'M20 10q0 5-8 12-8-7-8-12a8 8 0 0 1 16 0m-5 0a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
 date:'M3 5h18v16H3zM3 10h18M8 2v6m8-6v6',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 lock:'M5 10h14v11H5zm3 0V7a4 4 0 0 1 8 0v3m-4 4v3',
 down:'m6 9 6 6 6-6', right:'m9 6 6 6-6 6', arrow:'M3 12h18m-7-7 7 7-7 7',
 up:'M5 19 19 5M6 5h13v13', back:'M21 12H3m7-7-7 7 7 7', close:'m5 5 14 14M19 5 5 19',
 menu:'M2 5h20M2 12h20M2 19h20',layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5L22 2m-1 5h-4V3',
 site:'M3 21V8h5V3h8v5h5v13zm6 0v-5h6v5M12 6v7m-3-3.5h6',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 2v2',
 file:'M5 2h9l5 5v15H5zm9 0v6h5M8 12h8m-8 4h6', download:'M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5',
 split:'M2 4h20v16H2zm7 0v16', clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 5v7l5 3',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 check:'m4 12 5 5L20 6'
}
export const icon = (name,size=18) => `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`

const repeat = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
// Cada fachada se dibuja en su propio plano. Las líneas de la red se trazan detrás.
function block(x,y,w,d,h,left='',right='',roof='') {
  const top = -h
  return `<g transform="translate(${x} ${y})">
    <path fill="#e0e0e0" stroke="none" d="M0 0l35 1 ${d} ${-d/2} -35 -1Z"/>
    <g transform="matrix(1 .5 0 1 ${-w} ${top-w/2})"><rect width="${w}" height="${h}" fill="white"/>${left}</g>
    <g transform="matrix(1 -.5 0 1 0 ${top})"><rect width="${d}" height="${h}" fill="#e0e0e0"/>${right}</g>
    <path fill="white" d="M0 ${top}l${-w} ${-w/2} ${d} ${-d/2} ${w} ${w/2}Z"/>${roof}</g>`
}
const windows = (cols,rows,step=12,height=12,wide=6,offset=7) =>
  `<g fill="#191919" stroke="none">${repeat(rows,j=>repeat(cols,i=>`<rect x="${offset+i*step}" y="${8+j*height}" width="${wide}" height="${height-5}"/>`))}</g>`
function tree(x,y,s=1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
  <path fill="#e0e0e0" stroke="none" d="M-2 0 15-5 22-4 2 2Z"/>
  <path fill="white" d="M0-37Q-6-37-8-17C-10-1 10-1 8-17Q6-37 0-37Z"/>
  <path d="M0 0V-26m0 15-5-6m5 2 4-6"/></g>`
}

export function network(hospital) {
  const cross = hospital ? '<path d="M42 12h15v15h15v15H57v15H42V42H27V27h15z" fill="#ff0000" stroke="none"/>' :
    '<path d="M30 15h40v40H30z" fill="#ff0000" stroke="none"/><path d="M38 45V34m12 11V25m12 20V30" stroke="white" stroke-width="5"/>'
  return `<svg class="scene" viewBox="0 -16 560 313" fill="none" stroke="#191919" stroke-width="1.6" aria-hidden="true">
    <g stroke="#e0e0e0" stroke-width="1.5">
      <path d="M9 141 241 25m-207 121L234 46m109-13 207 103M369 65l165 82M21 202l159 79m-58-15 54 27m10-5 45-23m83 22 236-118M357 285l169-84M72 222l328-164M131 72l346 173M150 62l361 181M162 224l224-112M95 197l229-115"/>
      <path fill="#fafafa" d="m140 156 140-70 146 73-140 70zM8 166l74-37 73 36-74 37zm361-24 85-43 86 43-86 43zM307 239l89-44 70 35-89 44zM96 233l78-39 79 39-78 39z"/>
    </g>
    <g stroke-dasharray="4 4" stroke-width="2">
      <path class="route" d="M83 164 194 109 278 151 172 204 245 240 350 187 446 139M137 178l-49 24 75 38M281 171l107 54m-28-76 59 30 45-23"/>
    </g>
    ${tree(126,132,.8)}${tree(144,136)}${tree(388,104,.85)}${tree(403,109,.65)}
    ${block(78,184,49,61,51,windows(4,3,10,14,5),windows(4,3,13,14,8))}
    ${block(78,111,20,23,9)}
    ${block(59,188,28,25,23,'<path fill="#191919" d="M8 23V7h12v16"/>')}
    ${tree(27,178,.72)}${tree(101,187,.91)}
    ${block(458,162,52,54,78,windows(4,5,11,14,6),windows(3,5,15,14,10))}
    ${block(456,66,32,26,11)}
    <path d="M458 39V16m-4 22V25"/>
    ${block(478,174,36,45,28,windows(2,1,14,19,8),windows(3,1,11,19,7))}
    ${tree(526,151,.95)}${tree(438,176,.78)}
    ${block(274,206,99,94,117,cross+'<g transform="translate(0 56)">'+windows(7,3,13,15,7)+'</g>',windows(6,7,14,15,9))}
    ${block(275,56,45,40,13,windows(4,1,9,9,5,5))}
    ${block(288,40,18,16,6)}
    <path d="M242 34V9m6 27V22M237 14h10"/>
    ${block(299,207,31,75,35,windows(2,2,11,12,6),windows(5,2,13,12,8))}
    ${block(233,213,60,31,31,'<path fill="#191919" d="M6 10h12v10H6zm35 0h12v10H41zm-19 0h14v21H22z"/><path stroke="white" d="M29 10v21"/>',windows(2,1,11,14,6))}
    ${block(215,197,28,12,4)}
    ${tree(160,179,.98)}${tree(173,192,.76)}${tree(312,215,.94)}${tree(326,209,.7)}
    ${block(386,254,53,60,35,windows(3,2,15,12,10),windows(4,2,13,12,7))}
    ${block(395,208,43,38,22,windows(3,1,11,13,6),windows(2,1,14,13,9))}
    ${tree(456,228)}${tree(471,220,.75)}
    ${block(170,253,41,45,28,windows(3,1,11,16,6),windows(3,1,11,16,6))}
    ${tree(120,242,.9)}${tree(205,252,.8)}
    <g class="spots" fill="#191919">${[[88,202],[245,240],[149,131]].map(([cx,cy])=>`<circle cx="${cx}" cy="${cy}" r="3.5"/>`).join('')}</g>
    <path stroke="#636363" d="M64 73h12m-6-6v12m310-35h10m-5-5v10M284 269h12m-6-6v12M508 203h10m-5-5v10"/>
  </svg>`
}

export function trace() {
  return `<svg class="scene" viewBox="0 0 330 116" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true">
  <path class="draw" pathLength="1" d="M57 24h20l30 34h151M57 92h20l30-34"/>
  ${[6,73].map(y=>`<g transform="translate(20 ${y})"><path fill="white" d="M0 0h37v36H0z"/><path stroke="#636363" d="M7 10h21M7 17h21M7 24h12"/></g>`).join('')}
  <path fill="white" d="M133 27h49l17 17v46h-66zM182 27v17h17M144 57h44m-44 9h38m-38 9h22"/>
  <g class="spots"><circle cx="276" cy="53" r="21" fill="white"/><path d="m291 68 15 15m-41-30h22m-11-11v22"/></g></svg>`
}
