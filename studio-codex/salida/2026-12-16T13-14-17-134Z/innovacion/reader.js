import {button,esc,kicker,empty} from './views.js'
import {icon} from './art.js'
import {date,label,norm} from './service.js'

function provenance(doc) {
  return `<details class="provenance"><summary>${icon('coverage')} Datos del archivo original</summary>
    <dl><dt>Archivo</dt><dd>${esc(doc.name)}</dd><dt>Huella SHA-256</dt><dd>${esc(doc.sha256)}</dd></dl></details>`
}

function technical(doc) {
  let source
  try { source=JSON.parse(doc.text.replace(/^\uFEFF/,'')) }
  catch {return empty('No se pudo leer la ficha técnica.')+provenance(doc)}
  const files=source.files || source.documents_sha256 || source.documents || {}
  const facts=[
    ['Fecha de corte',source.as_of && date(source.as_of)],
    ['Mercado',source.market_id],['Revisión',source.revision_id],
    ['Estado documental',source.publication_status && label(source.publication_status)],
    ['Destinatarios',source.audience],['Versión del contrato',source.contract_version || source.schema_version],
    ['Archivos declarados',Object.keys(files).length || null]
  ]
  return `<p class="lead">Esta ficha identifica la entrega y permite comprobar qué incluye. El original conserva las referencias técnicas para auditoría.</p>
    <dl class="facts">${facts.filter(([,v])=>v!=null).map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
    ${Object.keys(files).length?`<details><summary>${icon('index')} Ver archivos declarados</summary><ul>${Object.keys(files).map(t=>`<li>${esc(t)}</li>`).join('')}</ul></details>`:''}${provenance(doc)}`
}

const slug = s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const equivalents=new Map([
  ['cartera.html','prospectos.md'],['estrategia.html','estrategia-acciones.md'],
  ['evaluacion-piloto.html','Evaluacion-final-del-piloto.md']
])

// Solo se generan etiquetas propias. El HTML de entrada queda como texto salvo los destinos de índice.
function inlineRenderer(doc,d) {
  const docs=new Map(d.all('document').map(t=>[t.name,t]))
  const localAnchors=new Set(Array.from(doc.text.matchAll(/<a id="([\w-]+)"><\/a>/g),m=>m[1]))
  function link(caption,target) {
    const text=esc(caption)
    const url=target.replace(/^<|>$/g,'')
    if (/^https?:\/\//i.test(url)) {
      try {
        const u=new URL(url)
        if (!u.username && !u.password) return `<a href="${esc(u.href)}" target="_blank" rel="noreferrer noopener">${text} ${icon('up',14)}</a>`
      } catch {return text}
      return text
    }
    const [path,anchor='']=url.split('#')
    const name=path.replace(/^edicion\//,'')
    if (name==='evidencias.html') {
      const ref=d.citation(anchor)
      return ref ? button('open:'+ref.key,text,'citation','Ver respaldo de '+caption) : text
    }
    const file=path ? docs.get(equivalents.get(name) || name.replace(/\.html$/,'.md')) : doc
    if (!file || !/^[\w-]*$/.test(anchor)) return text
    if(!path && anchor && !localAnchors.has(anchor)) {
      const ref=d.get(caption)
      if(ref) return button('open:'+ref.key,text,'citation','Consultar '+ref.heading)
    }
    return button('read:'+file.id+'#'+anchor,text,/^\d+$/.test(caption)?'citation':'doc-link')
  }
  return function inline(line) {
    let html='',i=0
    const tokens=/\[([^\[\]]*)\]\((<https?:\/\/[^>]+>|[^()\s]+)\)|\*\*([^*]+)\*\*|\x60([^\x60]+)\x60|\*([^*]+)\*/g
    for (const m of line.matchAll(tokens)) {
      html+=esc(line.slice(i,m.index))
      if(m[2]) html+=link(m[1],m[2])
      else if(m[3]) html+='<strong>'+esc(m[3])+'</strong>'
      else if(m[4]) html+='<span class="identifier">'+esc(m[4])+'</span>'
      else html+='<em>'+esc(m[5])+'</em>'
      i=m.index+m[0].length
    }
    return html+esc(line.slice(i))
  }
}

function article(doc,d) {
  const lines=doc.text.replace(/^\uFEFF/,'').split(/\r?\n/).map(l=>l.trim())
  const inline=inlineRenderer(doc,d)
  const blocks=[], headings=[]
  function listItem(line) {
    const mark=line.match(/^<a id="([\w-]+)"><\/a>/)
    const attr=mark?` data-anchor="${esc(mark[1])}" tabindex="-1"`:''
    const text=mark?line.slice(mark[0].length):line
    const tail=text.match(/(?:\[[^\]]+\]\((?:edicion\/)?evidencias\.html#[\w-]+\)(?: · |$)){2,}$/)
    if (tail) {
      const refs=Array.from(tail[0].matchAll(/#([\w-]+)\)/g),m=>d.citation(m[1]))
      if (refs.every(Boolean)) return `<li${attr}>${inline(text.slice(0,tail.index))}<details class="proofs">
        <summary>Consultar respaldo · ${refs.length} referencias</summary>
        ${refs.map(x=>button('open:'+x.key,esc(x.heading)+icon('up',15),'ref')).join('')}</details></li>`
    }
    return `<li${attr}>${inline(text)}</li>`
  }
  const cells=line=>line.slice(1,-1).split(/(?<!\\)\|/).map(c=>c.trim().replaceAll('\\|','|'))
  const tableRow=(line,tag,columns)=>'<tr>'+cells(line).map((c,i)=>
    `<${tag}${columns?' data-label="'+esc(columns[i] || '')+'"':' scope="col"'}>${inline(c)}</${tag}>`).join('')+'</tr>'
  let anchor=''
  for(let i=0;i<lines.length;i++) {
    const l=lines[i]
    if(!l || /^\[Volver [^\]]+\]\([^)]+\)$/.test(l)) continue
    const dest=l.match(/^<a id="([\w-]+)"><\/a>$/)
    if(dest) {anchor=dest[1];continue}
    const title=l.match(/^(#{1,5})\s+(.+)/)
    if(title) {
      const level=title[1].length
      if (level===1) continue
      const id='part-'+headings.length
      headings.push({level,id,text:title[2]})
      const tag='h'+(level+1)
      blocks.push(`<${tag} id="${id}" data-anchor="${esc(anchor||slug(title[2]))}" tabindex="-1">${inline(title[2])}</${tag}>`)
      anchor=''
    } else if(l.startsWith('|') && /^\|\s*:?-{2,}/.test(lines[i+1])) {
      const columns=cells(l)
      let content=`<table><thead>${tableRow(l,'th')}</thead><tbody>`
      i++
      while(lines[i+1]?.startsWith('|')) content+=tableRow(lines[++i],'td',columns)
      blocks.push(content+'</tbody></table>')
    } else if(/^[-*] /.test(l)) {
      const list=[]
      do {list.push(listItem(lines[i].slice(2)));i++} while(/^[-*] /.test(lines[i]))
      i--
      blocks.push('<ul>'+list.join('')+'</ul>')
    } else if(l.startsWith('>')) {
      blocks.push('<blockquote>'+inline(l.slice(1).trim())+'</blockquote>')
    } else if(l.startsWith('```')) {
      const values=[]
      while(i+1<lines.length && !lines[++i].startsWith('```')) values.push(esc(lines[i]))
      blocks.push('<p class="lead">'+values.join(' · ')+'</p>')
    } else if (/^---+$/.test(l)) blocks.push('<hr>')
    else blocks.push('<p>'+inline(l)+'</p>')
  }
  const level=headings.reduce((min,h)=>Math.min(min,h.level),6)
  const sections=headings.filter(x=>x.level===level)
  const index=sections.length?`<div class="contents">
      ${kicker('En este documento')}
      <div class="chapters">${sections.map(x=>button('part:'+x.id,esc(x.text))).join('')}</div>
      <select id="chapter" aria-label="Ir a una sección"><option value="">Ir a una sección</option>${sections.map(x=>`<option value="${x.id}">${esc(x.text)}</option>`).join('')}</select>
    </div>`:''
  return {index,html:blocks.join('')+provenance(doc)}
}

export function reader(doc,d) {
  const tech=doc.shelf==='Técnicos'
  const {index,html}=tech ? {index:'',html:technical(doc)} : article(doc,d)
  return `<div class="reading${index?' indexed':''}">${index}
    <article>${kicker(doc.group+' · '+(tech?'Ficha técnica':doc.shelf==='Anexos'?'Anexo':'Informe'))}
      <h2 id="panel-title" tabindex="-1">${esc(doc.heading)}</h2>
      ${html}
    </article></div>`
}
