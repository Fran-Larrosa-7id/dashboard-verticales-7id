import {icon,network,illustration} from './art.js'
import {array,unique,fmt,date,label,norm} from './service.js'

export const pages = {
  home:'Resumen', panorama:'Panorama', directory:'Directorio', tech:'Tecnología y procesos', metrics:'Indicadores',
  opportunities:'Oportunidades',prospects:'Prospectos',validation:'Validación y estrategia',
  graph:'Grafo de relaciones',evidence:'Evidencias',library:'Biblioteca'
}
export const types = {
  panorama:{segment:'Segmentos',business_model:'Modelos',problem:'Problemas',regulation:'Normas'},
  directory:{organization:'Organizaciones',establishment:'Establecimientos',person:'Personas'},
  tech:{adoption:'Adopción',offering:'Oferta',technology:'Tecnologías',process:'Procesos',concept:'Conceptos'},
  metrics:{metric:'Mediciones',calculation:'Cálculos',indicator:'Definiciones',unit:'Unidades'},
  opportunities:{opportunity:'Oportunidades',option:'Alternativas'},
  prospects:{prospect:'Fichas por oportunidad'},
  validation:{task:'Pruebas',sequence:'Secuencia',course:'Cursos',action:'Acciones',result:'Resultados humanos'},
  evidence:{evidence:'Evidencias',source:'Fuentes',gap:'Vacíos',coverage:'Cobertura'},
  library:{document:'Informes'}
}
export const esc = s => String(s ?? 'Sin dato').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const button = (action,html,cls='',aria='') => `<button class="${cls}" data-action="${esc(action)}"${aria?' aria-label="'+esc(aria)+'"':''}>${html}</button>`
const number = n=>String(n+1).padStart(2,'0')
export const kicker = s => `<div class="kicker">${esc(s)}</div>`
export const empty = msg => `<p class="empty">${esc(msg || 'Sin datos disponibles para esta edición.')}</p>`
const blank = n=>n==null?'Sin dato':fmt(n)
const list = items=>array(items).length?`<ul>${items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:empty()
const notices = {
  panorama:'Explorá cómo se organiza el mercado. Una organización puede aparecer en varios segmentos. Las cifras cubren solo los casos estudiados.',
  directory:'Buscá una organización, sede o persona para ver con quién se relaciona y qué fuentes lo respaldan.',
  tech:'Distinguí lo que vende cada proveedor de lo que se usa en la práctica. Revisá la fecha para saber si el uso sigue vigente.',
  metrics:'Leé cada valor con su unidad, período y alcance. Abrí la ficha para revisar fuentes y limitaciones.',
  opportunities:'Las oportunidades aparecen en el orden sugerido para investigarlas. CR-1 evalúa por separado el atractivo, el encaje con la empresa y la viabilidad.',
  prospects:'Cada ficha vincula una organización con una hipótesis. Ser prospecto no implica compra, interés ni permiso de contacto.',
  graph:'Elegí una organización, sede o persona. Abrí un vínculo para ver cómo se relacionan y qué fuentes lo documentan.',
  evidence:'Seguí cada afirmación hasta su fuente. Revisá a qué casos se aplica, de qué período es y qué falta confirmar.',
  library:'Leé los informes por sección o descargá los originales. En Gobierno están las revisiones, los acuerdos y los límites de la investigación.'
}
export function navigation(active) {
  const groups = [['',['home']],['Investigación',['panorama','directory','tech','metrics']],['Análisis comercial',['opportunities','prospects','validation']],['Conocimiento',['graph','evidence','library']]]
  return `<button class="brand" data-action="go:home"><img width="34" height="34" src="./mark.svg" alt=""><span>Vertical Intelligence<small>Studio</small></span></button>
    <nav aria-label="Secciones">${groups.map(([name,ids])=>(name?kicker(name):'')+ids.map(p=>
    `<button data-action="go:${p}" ${p===active?'aria-current="page"':''}>${icon(p,19)}${pages[p]}</button>`).join('')).join('')}</nav>
    <div class="internal">${icon('lock',17)} <span>Uso interno <small>Solo lectura</small></span></div>`
}
export const corporate = `<a class="corporate" href="https://sieteideas.com/" rel="noreferrer" target="_blank">${icon('back',16)} 7iDeas</a>`
export function themeToggle(dark) {
  const name=dark?'Activar modo claro':'Activar modo oscuro'
  return `<button class="theme" data-action="theme" title="${name}" aria-label="${name}">${icon(dark?'sun':'moon',20)}</button>`
}
export function toolbar(d,dark) {
  return `${button('menu',icon('menu',23),'mobile','Abrir menú')}${corporate}
  ${button('go:home','<img src="./mark.svg" width="25" height="25" alt="">','mobile logo','Vertical Intelligence Studio · Resumen')}
  ${button('catalog',icon('layers',18)+'<b>'+esc(d.id)+'</b><span>Mercado y revisión</span>'+icon('down',15),'selector','Seleccionar mercado y revisión')}
  ${button('search',icon('search',19)+'<span>Buscar en el mercado</span><kbd>Ctrl K</kbd>','global','Buscar en el mercado')}
  ${themeToggle(dark)}
  ${button('help',icon('help',21),'help','Ayuda y metodología')}`
}

export function views(d) {
  const {all,get,count,filter,related,links,neighbor,orgProspects,systems,name,ordered,sequence,commercial:c} = d
  const rec = all('recommendation')[0]
  const focus = sequence[0]?.opportunities?.length===1 ? get(sequence[0].opportunities[0],'opportunity') : null
  const noAnalysis = d.warning || 'Esta revisión no tiene análisis comercial. Podés consultar la investigación y sus fuentes.'
  const permissions = c?.acts?.length === 0 ? 'Sin autorización de contacto, venta o inversión.' : 'Consultá las autorizaciones en el sistema de origen.'
  const stats = () => `<span>${blank(d.pending)} pruebas pendientes</span><span>${blank(count('result'))} resultados humanos</span>`
  const jump = (x,txt,cls='inline')=>x?button('open:'+x.key,esc(txt || x.heading)+icon('up',15),cls):empty('Referencia no disponible')
  const refs = (items,kind) => `<div class="refs">${unique(array(items)).map(t=>{
    const x = get(t,kind)
    return x ? jump(x,null,'ref') : `<span class="missing">${esc(t?.id || t)} · Referencia sin resolver</span>`
  }).join('') || empty()}</div>`
  const seqRows = (n) => sequence.slice(0,n).map((s,j)=>button('open:'+(s.opportunities.length===1?get(s.opportunities[0],'opportunity')?.key || s.key:s.key),
    `<span class="num">${number(j)}</span><strong>${esc(s.heading)}</strong>${icon('arrow')}`,'line')).join('')
  function bars(n) {
    const total=count('organization')
    return all('segment').slice(0,n).map(s=>{
      const qty=members(s), width=total && qty ? qty.length*100/total:0
      return button('open:'+s.key,`<span>${esc(s.heading)}</span><b>${qty?qty.length:'—'}</b><svg width="100%" height="4" aria-hidden="true"><rect width="100%" height="4" fill="#e0e0e0"/><rect class="grow" width="${width}%" height="4" fill="#191919"/></svg>`,'bar')
    }).join('')
  }
  function members(s) {
    return all('organization').some(x=>x.segment_ids) ? filter('organization',x=>x.segment_ids?.includes(s.id)) : null
  }
  function hero() {
    return `<div class="hero"><div class="intro">
      ${kicker('Resumen ejecutivo')}
      <h1>${esc(d.market)}</h1>
      <p class="location">${icon('pin',18)}${esc(d.region)}</p>
      <div class="metadata">${icon('date',16)} Corte ${esc(date(d.cutoff))}<i></i>Nivel ${esc(d.level)}<i></i>Suficiencia ${esc(label(d.edition.documentary_sufficiency).toLowerCase())}</div>
    </div>
    <button class="city" data-action="go:graph" aria-label="Explorar el grafo de relaciones">
      ${network(d.art==='hospital')}
      <span>${icon('graph',15)} ${blank(count('relationship'))} vínculos documentados ${icon('up',14)}</span></button></div>`
  }
  function home() {
    const summary = [
      ['organization','Organizaciones','directory','directory'],['establishment','Establecimientos','site','directory'],
      ...(c?[['opportunity','Oportunidades','opportunities','opportunities'],['prospect','Fichas de prospectos','prospects','prospects']]:
        [['evidence','Evidencias','evidence','evidence'],['source','Fuentes','book','evidence']])
    ]
    return hero()+`<section class="priority">
      <div><div class="kicker">${icon(c?'target':'book',18)}${focus?'Primera validación':c?'Análisis comercial':'Investigación documental'}</div>
      <h2>${esc(focus?.heading || rec?.heading || (c?'Validación y estrategia':noAnalysis))}</h2>
      <div class="progress">${c?stats():'<span>Solo lectura</span>'}${c?.acts?.length===0?'<span class="permission">Sin permiso de actuación</span>':''}</div></div>
      <div class="cta">${button(focus?'open:'+focus.key:c?'go:validation':'go:panorama',(focus?'Ver oportunidad':c?'Ver validación':'Ver panorama')+icon('arrow',19),'solid')}
      ${rec?jump(rec,'Leer recomendación'):''}</div></section>
      <div class="totals">${summary.map(([k,title,ico,page])=>button('go:'+page+':'+k,`<span>${icon(ico,21)} ${esc(title)}</span><strong>${blank(count(k))}</strong>${icon('up',17)}`,'stat')).join('')}</div>
      <div class="columns"><section><div class="sectionhead"><h2>${c?'Secuencia de validación':'Límites del estudio'}</h2>
      ${button(c?'go:validation:sequence':'go:evidence:gap','Ver todo '+icon('arrow',16),'inline')}</div>
      ${c?seqRows(5) || empty():list(d.limits)}
      ${c?'<p class="note">'+permissions+'</p>':''}</section>
      <section><div class="sectionhead"><h2>Segmentos</h2>${button('go:panorama','Ver panorama '+icon('arrow',16),'inline')}</div>
      <p class="note">Sobre ${blank(count('organization'))} organizaciones · Segmentos no excluyentes</p>
      ${bars(5) || empty()}</section></div>`
  }
  function heading(page) {
    const commercialPage=['opportunities','prospects','validation'].includes(page)
    let desc = notices[page]
    if (page==='validation') desc = 'Revisá qué falta comprobar y qué cambiaría con cada resultado. '+permissions
    return `<div class="pagehead"><div>${kicker(d.market)}<h1>${pages[page]}</h1>
      <p>${esc(commercialPage&&!c?noAnalysis:desc)}</p></div>
      ${illustration(page)}</div>
      ${page==='panorama'?`<details><summary>${icon('book')} Alcance y limitaciones · ${esc(date(d.cutoff))}</summary><p>${esc(d.region)}</p>${list(d.limits)}</details>`:''}
      ${commercialPage&&c?`<div class="strip">${page==='prospects'?`<span>${blank(count('prospect'))} fichas</span><span>${count('prospect')==null?'Sin dato':unique(all('prospect').map(p=>get(p.organization_ref)?.key)).length} organizaciones vinculadas</span>`:stats()}${rec?jump(rec,'Leer recomendación'):''}</div>`:''}`
  }
  const metadata = () => `<footer>${esc(d.id)} · ${esc(label(d.edition.publication_status))} · ${c?'Comercial '+esc(c.revision):'Sin análisis compatible'} ${button('catalog','Ver edición '+icon('up',14),'inline')}<b>7iDeas</b></footer>`
  function collection(type) {
    return type==='opportunity' ? unique([...ordered,...all(type)]) : all(type)
  }
  function category(x) {
    switch(x.typeName) {
      case 'organization':return label(x.classification)
      case 'establishment':return x.location?.geography
      case 'person':return label(x.verification_status)
      case 'adoption':case 'coverage':case 'evidence':return label(x.status)
      case 'document':return x.group
      case 'metric':return name(x.unit_id,'unit')
      case 'source':return x.publisher
      case 'option':return label(x.kind)
      case 'prospect':case 'task':return name(x.opportunity_id,'opportunity')
    }
  }
  function measure(x) {
    const m=x.result || x
    return fmt(m.value)+' '+name(m.unit_id,'unit')
  }
  function row(x,compact=false) {
    let title=x.heading, sub=category(x),meta='',k=x.typeName,prefix=icon(k,20)
    if (compact) sub = label(k)+(k==='prospect'?' · '+sub:'')
    else switch(k) {
      case 'segment': sub=x.description;meta=blank(members(x)?.length)+' organizaciones';break
      case 'organization':sub=[sub,x.geography].filter(Boolean).join(' · ');meta=orgProspects(x).length?'Con prospectos':'';break
      case 'establishment':sub=[x.facility_type,x.location?.public_address,sub].filter(Boolean).join(' · ');break
      case 'person':sub=x.professional_context;break
      case 'metric':case 'calculation':meta=measure(x);sub=[x.period?.label || 'Período sin dato',x.scope?.label || 'Alcance sin dato',x.source_ids?.map(id=>name(id,'source')).join(' · ') || 'Ver insumos'].join(' · ');break
      case 'opportunity':case 'sequence': {
        const i=k==='sequence'?sequence.indexOf(x):sequence.findIndex(s=>s.opportunities.includes(x.id))
        prefix='<span class="num">'+(i<0?'—':number(i))+'</span>'
        sub=x.segment?.label || x.uncertainty;break
      }
      case 'task':meta=label(x.status);break
      case 'evidence':sub=[name(x.source_id,'source'),x.period,x.scope].filter(Boolean).join(' · ');break
      case 'source':meta=date(x.accessed_at);break
      case 'offering':sub=x.claim;break
      case 'regulation':sub=[x.jurisdiction,label(x.status)].filter(Boolean).join(' · ');break
      case 'document':return documentRow(x)
      default:sub ||= x.description || x.definition || x.condition || x.missing || x.proposed_owner
    }
    return button('open:'+x.key,`${prefix}<span class="rowtext"><strong>${esc(title)}</strong>${sub?'<small>'+esc(sub)+'</small>':''}</span>${meta?'<b>'+esc(meta)+'</b>':''}${icon('right',17)}`,'row')
  }
  const rows = xs => xs.length?xs.map(x=>row(x,true)).join(''):empty()
  const shelves = new Map([['Informes','library'],['Investigación','book'],['Comercial','metrics'],['Gobierno','regulation'],['Anexos','attachment'],['Técnicos','coverage']])
  function onShelf(x,shelf) {
    return !shelf ? !['Anexos','Técnicos'].includes(x.shelf) : x.shelf===shelf
  }
  function documentRow(x) {
    const technical=x.shelf==='Técnicos'
    const size=x.size?Math.max(1,Math.round(x.size/1024))+' KB':''
    const subtitle=[x.group,technical?'Ficha técnica':x.shelf==='Anexos'?'Anexo':'',size].filter(Boolean).join(' · ')
    return `<div class="document-row">${button('open:'+x.key,`<span class="doc-symbol">${icon(shelves.get(x.shelf)||'file',23)}</span><span class="rowtext"><strong>${esc(x.heading)}</strong><small>${esc(subtitle)}</small></span><span class="read">${technical?'Ver ficha':'Leer'} ${icon('arrow',17)}</span>`,'row')}
      ${button('download:'+x.key,icon('download',19),'get-file','Descargar original de '+x.heading)}</div>`
  }
  function library(s) {
    const docs=all('document')
    const tabs=[...shelves].map(([title,glyph],i)=>{
      const key=i?title:'', n=docs.filter(x=>onShelf(x,key)).length
      return n || !i ? `<button data-action="shelf:${key}" ${s.group===key?'aria-current="true"':''}>${icon(glyph)}${title} <small>${n}</small></button>` : ''
    })
    return `<div class="tabs">${tabs.join('')}</div><div class="filters"><label>${icon('search')}<input id="query" aria-label="Buscar documentos por título" placeholder="Buscar por título o nombre de archivo" value="${esc(s.q)}"></label></div>
      <div id="results">${results(s)}</div>`
  }
  function page(state) {
    const p=state.page
    if (p==='home') return home()+metadata()
    if (p==='graph') return heading(p)+graph(state)+metadata()
    if (p==='library') return heading(p)+library(state)+metadata()
    if (['opportunities','prospects','validation'].includes(p)&&!c) return heading(p)+button('go:panorama','Ver panorama '+icon('arrow'),'solid')+metadata()
    const tabs = Object.entries(types[p]), choices = unique(collection(state.type).map(category)).sort((a,b)=>a.localeCompare(b,'es'))
    return heading(p)+`<div class="tabs">${tabs.map(([k,t])=>`<button data-action="tab:${k}" ${state.type===k?'aria-current="true"':''}>${icon(k)}${t} <small>${count(k)??'—'}</small></button>`).join('')}</div>
      <div class="filters"><label>${icon('search')}<input id="query" aria-label="Filtrar registros" placeholder="Buscar en esta sección" value="${esc(state.q)}"></label>
      ${choices.length>1?select('category',({organization:'Todos los tipos',establishment:'Todas las localidades',source:'Todas las fuentes',metric:'Todas las unidades',prospect:'Todas las oportunidades',task:'Todas las oportunidades',option:'Todos los tipos'})[state.type]||'Todos los estados',choices.map(t=>[t,t]),state.group):''}</div>
      <div id="results">${results(state)}</div>`+metadata()
  }
  function results(s) {
    if (s.page==='library') {
      const xs=all('document').filter(x=>onShelf(x,s.group)&&x.search.includes(norm(s.q)))
      const description=s.group==='Técnicos'?'Archivos para comprobar el contenido y la versión de las entregas.':
        s.group==='Anexos'?'Material complementario. El informe ejecutivo final se encuentra en Comercial.':''
      return `<p class="note" role="status">${xs.length} ${xs.length===1?'documento':'documentos'} ${description}</p>`+
        (xs.length?xs.map(documentRow).join(''):empty(s.q?'Sin coincidencias en esta sección.':null))
    }
    const xs=collection(s.type).filter(x=>(!s.group || category(x)===s.group)&&x.search.includes(norm(s.q)))
    return `<p class="note" role="status">${count(s.type)==null?'Sin datos':xs.length+' registros'}</p>`+
      (xs.length?xs.slice(0,s.limit).map(x=>row(x)).join(''):empty(s.q||s.group?'Sin coincidencias. Probá con otro filtro.':count(s.type)===0?'No hay registros en esta edición.':null))+
      (xs.length>s.limit?button('more','Mostrar más '+icon('down'),'outline'):'')
  }
  function select(id,placeholder,opts,value) {
    return `<select id="${id}" aria-label="${placeholder}">${id==='node'?'':'<option value="">'+placeholder+'</option>'}${opts.map(([v,t])=>`<option value="${esc(v)}" ${value===v?'selected':''}>${esc(t)}</option>`).join('')}</select>`
  }
  function graph(s) {
    const nodes = unique([...all('organization'),...all('relationship').flatMap(t=>[get(t.subject),get(t.object)])])
    const x=get(s.node) || nodes[0]
    if (!x) return empty()
    const edges = links(x), filtered=edges.filter(t=>!s.group || t.type===s.group)
    const visible=filtered.slice(s.offset,s.offset+6)
    const controls=select('node','Nodo central',nodes.map(t=>[t.key,t.heading]),x.key)+
      select('relation','Todos los vínculos',unique(edges.map(t=>t.type)).map(v=>[v,label(v)]),s.group)
    const h=visible.length*84
    const lines=visible.map((t,i)=>`<path class="draw" pathLength="1" d="M0 ${h/2} C60 ${h/2} 40 ${i*84+42} 100 ${i*84+42}"/>`).join('')
    return `<div class="filters">${controls}</div>
      <div class="map">${jump(x,x.heading,'solid')}<svg width="100%" height="${h}" viewBox="0 0 100 ${h||1}" preserveAspectRatio="none" stroke="#636363" stroke-width="1.6" fill="none" aria-hidden="true">${lines}</svg>
      <div>${visible.map(t=>{const y=neighbor(x,t);return `<div class="edge"><div>${y?jump(y):'Referencia sin resolver'}${button('open:'+t.key,esc(t.relation)+icon('up',13),'relation')}</div>${y?button('center:'+y.key,icon('target',20),'','Centrar en '+y.heading):''}</div>`}).join('') || empty('Sin vínculos registrados.')}</div></div>
      <div class="pager">${s.offset?button('prev',icon('back')+' Anterior','inline'):''}${filtered.length?`${s.offset+1}–${s.offset+visible.length} de ${filtered.length} vínculos`:''}${filtered.length>s.offset+6?button('next','Siguiente '+icon('arrow'),'inline'):''}</div>`
  }
  return {page,results,row,rows,refs,jump,permissions,stats,rec,measure,members}
}

