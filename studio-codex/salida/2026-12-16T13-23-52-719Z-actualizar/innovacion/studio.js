import {repository,label,date} from './service.js'
import {icon} from './art.js'
import {views,navigation,toolbar,types,esc,button,kicker,empty,corporate,pages,themeToggle} from './views.js'
import {detail} from './detail.js'

const $ = id=>document.getElementById(id)
const panel=$('panel'), main=$('main')
const dark=()=>document.documentElement.dataset.theme==='dark'
function switchTheme() {
  const theme=dark()?'light':'dark'
  document.documentElement.dataset.theme=theme
  try { localStorage.setItem('studio.theme',theme) } catch {}
  for(const control of document.querySelectorAll('.theme')) {
    const focused=control===document.activeElement
    const node=control.parentElement
    control.outerHTML=themeToggle(dark())
    if(focused) node.querySelector('.theme').focus({preventScroll:true})
  }
}
let catalog=[], data, view, selected=0, state, previous, stack=[], request=0
let chapters=[]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const watcher=new IntersectionObserver(entries=>{
  for (const e of entries) {
    if (e.isIntersecting) e.target.classList.add('play')
    else e.target.classList.remove('play')
  }
})
function watch() {
  watcher.disconnect()
  document.querySelectorAll('.scene,.map svg,.bar svg,.axis svg').forEach(svg=>{
    if (!reduced.matches) watcher.observe(svg)
  })
}
reduced.addEventListener('change',watch)
function render(focus=true) {
  $('side').innerHTML=navigation(state.page)
  $('bar').innerHTML=toolbar(data,dark())
  main.innerHTML=(previous?button('return',icon('back',16)+' Volver a la ficha','inline return'):'')+view.page(state)
  document.title=pages[state.page]+' · '+data.market+' | Vertical Intelligence Studio'
  if (focus) {main.focus({preventScroll:true}); window.scrollTo(0,0)}
  watch()
}
function go(page='home',type,node) {
  dismiss()
  previous=null
  state={page,type:type || Object.keys(types[page] || {})[0],limit:25,q:'',group:'',offset:0,node}
  render()
}
// Al cambiar pestañas solo cambia la colección. El encabezado conserva su animación y el botón su foco.
function changeCollection(button,change) {
  Object.assign(state,{q:'',group:'',limit:25},change)
  const template=document.createElement('template')
  template.innerHTML=view.page(state)
  main.querySelector('.tabs [aria-current]')?.removeAttribute('aria-current')
  button.setAttribute('aria-current','true')
  for(const selector of ['.filters','#results']) main.querySelector(selector).replaceWith(template.content.querySelector(selector))
}
async function load(index) {
  const token=++request
  dismiss()
  $('side').replaceChildren()
  $('bar').replaceChildren()
  main.innerHTML='<p role="status">Verificando la edición…</p>'
  try {
    const d=await repository.getContext(catalog[index])
    if (token!==request) return
    data=d
    view=views(d)
    selected=index
    go()
  } catch {
    data=null
    main.innerHTML='<h1>No se pudo abrir esta edición</h1>'+empty('Revisá el esquema, la identidad y la integridad de los archivos. No se cargaron sus registros.')+button('catalog','Elegir otra revisión','solid')
  }
}
function dismiss() {
  stack=[]
  chapters=[]
  if (panel.open) panel.close()
  panel.replaceChildren()
  document.body.classList.remove('locked')
}
function find(q) {
  const hits=q.trim()?data.search(q):[]
  return q.trim()?`<p role="status" class="note">${hits.length} coincidencias${hits.length>50?' · Se muestran las primeras 50':''}</p>`+view.rows(hits.slice(0,50)):
    '<p class="note">Buscá por nombre, tema o identificador.</p>'+kicker('Accesos directos')+
    ['directory','opportunities','evidence'].map(k=>button('go:'+k,icon(k)+pages[k]+icon('arrow'),'line')).join('')
}
function editions() {
  const e=data?.edition, c=data?.commercial
  return catalog.map((item,i)=>button('choose:'+i,`<span class="rowtext"><strong>${esc(item.name || item.market)}</strong>
    <small>${esc(item.market)} · Corte ${esc(date(item.cutoff))} · ${item.incompatible?'Comercial incompatible':item.commercial?'Comercial '+esc(item.commercial):'Sin análisis comercial'}</small>
    <small>${esc(item.revision)}</small></span>${icon(i===selected&&data?'check':'right')}`,'row')).join('')+
    (data?`<h3>Edición en consulta</h3>
    <p>${esc(label(e.publication_status))} · Contrato ${esc(e.contract_version)}</p>
    ${e.publication_status==='draft'?'<p>El paquete documental es una copia histórica de una candidata. No acredita por sí mismo una publicación canónica sellada.</p>':''}
    <p>Edición documental<br>${esc(e.edition_id)}</p>
    ${c?`<p>Análisis ${esc(c.id)} · ${esc(c.revision)} · ${esc(label(c.status))}</p><p>Perfil ${esc(c.profile?.profile_id)} · ${esc(c.profile?.revision_id)}</p><p>${esc(c.audience)}</p>`:empty(data.warning || 'Sin análisis comercial.')}`:'')
}
function open(id,anchor='') {
  const last=stack.at(-1)
  if (last) {
    last.scroll=panel.scrollTop
    last.focus=[...panel.querySelectorAll('button,input,summary,a')].indexOf(document.activeElement)
    last.folds=[...panel.querySelectorAll('details')].map(el=>el.open)
  }
  stack.push({id,q:'',anchor})
  drawPanel()
}
function drawPanel() {
  const current=stack.at(-1)
  const {id,q,scroll,focus,folds}=current
  const x=data?.get(id)
  let title,topic='Vertical Intelligence Studio',body
  switch(id) {
    case 'catalog':title='Mercados y revisiones';body=editions();break
    case 'menu':title='Navegación';body=corporate+navigation(state.page);break
    case 'search':title='Buscar en el mercado';body=`<label class="searchbox">${icon('search',21)}<input aria-label="Búsqueda global" id="globalQ" value="${esc(q)}" placeholder="Organizaciones, temas, evidencias…"></label><div id="hits">${find(q)}</div>`;break
    case 'help':title='Cómo leer el estudio';body=`<h3>Investigación</h3><p>Los registros describen lo documentado al corte. Una fuente acredita su propio alcance. Consultá sus salvedades y la vigencia de cada relación.</p>
      <h3>Análisis comercial</h3><p>Los prospectos son hipótesis de trabajo. El orden de las oportunidades sigue la secuencia de validación. CR-1 distingue atractivo, encaje y viabilidad. Los intervalos contienen criterios pendientes.</p>
      <h3>Decisión humana</h3><p>Esta consulta no concede permisos ni registra acciones. Los resultados ausentes no refutan la hipótesis.</p>
      <h3>Teclado</h3><p>Usá Ctrl K o ⌘ K para buscar, Tab para navegar, Intro para abrir y Escape para cerrar la ficha. Volver recupera la ficha anterior.</p>${button('catalog','Ver edición '+icon('arrow'),'solid')}`;break
    default:
      title=x?.heading || 'Registro no disponible'
      topic=label(x?.typeName)
      body=x?detail(data,view,x):empty()
  }
  const reading=x?.typeName==='document'
  panel.className=id==='menu'?'drawer':id==='search'?'finder':reading?'reader':''
  const tools=reading?`<div class="reader-tools">
    ${themeToggle(dark())}
    <button class="resize" aria-label="Ampliar texto" aria-pressed="${!!current.large}" data-action="resize" title="Ampliar texto">${icon('text',21)}</button>
    ${button('download:'+x.key,icon('download')+'<span>Descargar original</span>','inline','Descargar original')}
    </div>`:''
  panel.innerHTML=`<div class="panelbar">${stack.length>1?button('back',icon('back',18)+' Volver','inline'):kicker(reading?'Biblioteca':topic)}${tools}${button('close',icon('close',22),'close','Cerrar')}</div>
    ${reading ? body : `<div class="sheet">${stack.length>1?kicker(topic):''}<h2 tabindex="-1" id="panel-title">${esc(title)}</h2>${body}</div>`}`
  panel.classList.toggle('large',!!current.large)
  if (!panel.open) {
    document.body.classList.add('locked')
    panel.showModal()
  }
  folds?.forEach((on,i)=>{const el=panel.querySelectorAll('details')[i];if(el) el.open=on})
  const el=panel.querySelectorAll('button,input,summary,a')[focus] || $('globalQ') || $('panel-title')
  el.focus({preventScroll:true})
  panel.scrollTop=scroll || 0
  chapters=[...panel.querySelectorAll('.chapters button')].map(btn=>[btn,$(btn.dataset.action.slice(5))])
  if(reading && current.anchor) {
    const dest=panel.querySelector('[data-anchor="'+CSS.escape(current.anchor)+'"]')
    if(!dest) $('panel-title').insertAdjacentHTML('afterend','<p class="anchor-note">El enlace original no identifica una sección de esta copia. Se muestra el documento completo.</p>')
    else if(scroll==null) goToPart(dest)
  }
  updateProgress()
  watch()
}
function goToPart(element) {
  if(!element) return
  element.focus({preventScroll:true})
  element.scrollIntoView({block:'start'})
  if ($('chapter')) $('chapter').value=''
}
function updateProgress() {
  if(!panel.classList.contains('reader')) return
  const range=panel.scrollHeight-panel.clientHeight
  panel.style.setProperty('--progress',String(range>0?panel.scrollTop/range:1))
  const y=panel.getBoundingClientRect().top+110
  const active=chapters.findLast(([,el])=>el.getBoundingClientRect().top<=y)?.[0]
  const last=panel.querySelector('.chapters [aria-current]')
  if(last!==active) {
    last?.removeAttribute('aria-current')
    active?.setAttribute('aria-current','location')
  }
}
panel.addEventListener('scroll',updateProgress,{passive:true})
panel.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
panel.addEventListener('click',e=>{
  const r=panel.getBoundingClientRect()
  if(e.target===panel && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) dismiss()
})
document.addEventListener('input',e=>{
  if(e.target.id==='globalQ') {
    stack.at(-1).q=e.target.value
    $('hits').innerHTML=find(e.target.value)
  }
  if(e.target.id==='query') {
    state.q=e.target.value
    state.limit=25
    $('results').innerHTML=view.results(state)
  }
})
document.addEventListener('change',e=>{
  const {id,value}=e.target
  if(id==='chapter' && value) goToPart($(value))
  if(id==='category') {
    state.group=value
    state.limit=25
    $('results').innerHTML=view.results(state)
  }
  if(id==='node' || id==='relation') {
    if(id==='node'){state.node=value;state.group=''}
    else state.group=value
    state.offset=0
    render(false)
    $(id).focus({preventScroll:true})
  }
})
document.addEventListener('keydown',e=>{
  if(data && e.key.toLowerCase()==='k' && (e.metaKey || e.ctrlKey)) {
    e.preventDefault()
    if (!$('globalQ')) open('search')
    else $('globalQ').focus()
  }
})
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-action]')
  if (!btn) return
  const [cmd,...parts]=btn.dataset.action.split(':'), arg=parts.join(':')
  switch(cmd) {
    case 'theme':switchTheme();break
    case 'resize':{
      const large=panel.classList.toggle('large')
      stack.at(-1).large=large
      btn.setAttribute('aria-pressed',String(large))
      btn.setAttribute('aria-label',large?'Restaurar tamaño de texto':'Ampliar texto')
      break
    }
    case 'part':goToPart($(arg));break
    case 'read':{
      const [id,anchor]=arg.split('#')
      const doc=data.get(id,'document')
      if (doc) open(doc.key,anchor)
      break
    }
    case 'shelf':
      changeCollection(btn,{group:arg})
      break
    case 'go':go(...parts);break
    case 'tab':
      changeCollection(btn,{type:arg})
      break
    case 'map':{
      const saved={stack,state,y:window.scrollY}
      Object.assign(stack.at(-1),{scroll:panel.scrollTop,focus:[...panel.querySelectorAll('button,input,summary,a')].indexOf(btn),
        folds:[...panel.querySelectorAll('details')].map(el=>el.open)})
      go('graph',null,arg)
      previous=saved
      render()
      break
    }
    case 'return': {
      const {y}=previous
      dismiss()
      state=previous.state
      stack=previous.stack
      previous=null
      render(false)
      window.scrollTo(0,y)
      const trigger=[...document.querySelectorAll('button[data-action]')].find(el=>el.dataset.action==='open:'+stack[0].id)
      trigger?.focus({preventScroll:true})
      drawPanel()
      break
    }
    case 'center':state.node=arg;state.group='';state.offset=0;render();break
    case 'next':case 'prev':state.offset+=cmd==='next'?6:-6;render(false);main.querySelector('.pager button')?.focus();break
    case 'choose':if (data && +arg===selected) dismiss(); else load(+arg);break
    case 'open':open(arg);break
    case 'help':case 'catalog':case 'search':case 'menu':open(cmd);break
    case 'close':dismiss();break
    case 'back':stack.pop();drawPanel();break
    case 'more':{
      const n=state.limit
      state.limit+=25
      $('results').innerHTML=view.results(state)
      $('results').querySelectorAll('.row')[n]?.focus({preventScroll:true})
      break
    }
    case 'download':{
      const doc=data.get(arg)
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob([doc.text],{type:'text/plain;charset=utf-8'}))
      a.download=doc.name.replace(/[^a-zA-Z0-9-_.]/g,'_')
      a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),2000)
      break
    }
  }
})
try {
  catalog=await repository.listMarkets()
  await load(0)
} catch {
  main.innerHTML='<h1>Catálogo no disponible</h1>'+empty('Verificá el formato del catálogo y abrí la aplicación desde su servidor local o por HTTPS.')
}
