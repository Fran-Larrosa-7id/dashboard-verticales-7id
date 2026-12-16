import {icon} from './art.js'
import {array,unique,label,date,fmt} from './service.js'
import {esc,button,empty,kicker} from './views.js'

const section = (title,html)=>`<section><h3>${esc(title)}</h3>${html || empty()}</section>`
const fold = (title,html)=>`<details><summary>${esc(title)}</summary>${html || empty()}</details>`
const p = t=>`<p>${esc(t || 'Sin dato')}</p>`
const field = (name,t)=>`<div class="field"><b>${esc(name)}</b>${p(t)}</div>`
const items = xs=>array(xs).length?'<ul>'+xs.map(v=>'<li>'+esc(v?.text || v?.label || v)+'</li>').join('')+'</ul>':empty()
const notes = (name,values)=>array(values).length?section(name,items(values)):''
const pending = {severity:'Gravedad',payment:'Disposición a pagar',differentiation:'Diferenciación'}

function axes(a) {
  if (!a) return empty('Evaluación CR-1 no disponible.')
  return Object.entries({A:'Atractivo',E:'Encaje',V:'Viabilidad'}).map(([k,title])=>{
    const axis=a.axes?.[k], lo=axis?.lower_bound, hi=axis?.upper_bound
    if (![lo,hi].every(Number.isFinite) || lo<0 || hi>100 || lo>hi) return field(title,'Intervalo sin dato')
    const value = lo===hi ? fmt(lo) : fmt(lo)+'–'+fmt(hi)
    return `<div class="axis"><b>${k} · ${title}</b><strong>${value}</strong>
      <svg viewBox="0 0 504 16" aria-hidden="true"><path d="M2 8H502" stroke="#e0e0e0" stroke-width="2"/>
      <path class="draw" pathLength="1" stroke="#191919" stroke-width="6" d="M${2+lo*5} 8H${2+hi*5}"/>
      ${[lo,hi].map(n=>`<path d="M${2+n*5} 1v14" stroke="#191919" stroke-width="3"/>`).join('')}</svg>
      <small>Peso abierto · ${esc(axis.open_weight)}${axis.missing_criteria?.length?' · '+esc(axis.missing_criteria.map(m=>pending[m] || label(m)).join(', ')):''}</small></div>`
  }).join('')
}

export function detail(d,v,x) {
  const {all,filter,get,links,neighbor,related,systems,orgProspects,commercial:c}=d
  const {refs,rows,jump}=v
  const id=x.id,kind=x.typeName
  const to=(ref,k)=>refs([ref],k)
  const backToOp=()=>to(x.opportunity_id,'opportunity')
  const citations = (xs,k,title)=>xs?.length ? fold(title+' · '+xs.length,refs(xs,k)):''
  const claim = z=>z?`${kicker(label(z.class))}${p(z.text)}${z.limits?.length?items(z.limits):''}${citations(z.refs,null,'Referencias')}`:empty()
  const records = (title,xs)=>xs.length ? section(title,rows(xs)):''
  const showState = status=>field('Estado',label(status))
  function body() {
    switch (kind) {
      case 'profile':return field('Origen',x.source)+field('Revisión',x.scope)+field('Fecha',date(x.date))+showState(x.status)
      case 'assumption':return field('Cantidad',v.measure(x.quantity || {}))
      case 'recommendation':return p(x.text)+`<div class="warning">${esc(v.permissions)}</div>`+
        records('Secuencia de validación',d.sequence)+records('Cursos posibles',all('course'))+
        fold('Preguntas abiertas',array(c.questions).map(q=>field(q.question,q.effect)+field('Siguiente paso',q.next_step)).join(''))
      case 'opportunity': {
        const options=related('option',id), seq=d.sequence.filter(s=>s.opportunities.includes(id))
        const comparisons=array(c.comparisons).filter(o=>o.options?.some(t=>options.some(u=>u.id===t)))
        const proofs=unique([x.need,...array(x.claims)].flatMap(z=>array(z?.refs)).filter(t=>t.kind==='evidence' && get(t)).map(t=>get(t)))
        return p(x.segment?.label)+p(x.need?.text)+
          section('Alternativas y situación actual',options.map(o=>button('open:'+o.key,`<span class="rowtext">${kicker(label(o.kind))}<strong>${esc(o.heading)}</strong></span>${icon('right')}`,'row')).join(''))+
          section('Comparación CR-1',comparisons.map(z=>field(label(z.status),label(z.reason))).join('') || empty('Sin comparación registrada.'))+
          fold('Ver los tres ejes de cada alternativa',options.filter(o=>o.kind!=='baseline').map(o=>section(o.heading,axes(o.assessment))).join(''))+
          records('Qué falta validar',seq)+section('Prospectos vinculados',rows(related('prospect',id)))+
          section('Pruebas',rows(related('task',id)))+fold('Evidencias · '+proofs.length,rows(proofs))+
          fold('Segmento y necesidad',p(x.segment?.criterion)+p(x.segment?.scope)+refs(x.segment?.refs)+claim(x.need))+
          fold('Afirmaciones y respaldo',array(x.claims).map(claim).join(''))+
          fold('Competencia y sustitutos',array(x.competition).map(z=>section(z.label,p(z.scope)+field('Adopción',label(z.adoption))+claim(z.positioning)+items(z.unknowns)+refs(z.refs))).join(''))+
          notes('Riesgos',x.risks)+notes('Límites',x.limits)+citations(x.problem_refs,null,'Problemas')+citations(x.tech_refs,null,'Tecnologías')+citations(x.process_refs,null,'Procesos')
      }
      case 'option':return kicker(label(x.kind))+
        (x.kind==='baseline'?p('Línea de base para la comparación.'):section('Evaluación CR-1',p('Escala de 0 a 100 por eje. El peso abierto refleja criterios pendientes. No es una probabilidad de éxito.')+axes(x.assessment)))+
        (x.assessment?section('Conclusión',p(x.assessment.conclusion)):'')+
        array(x.assessment?.potential_blocks).map(z=>section('Posible impedimento',p(z.reason)+p(z.resolution)+refs(z.refs))).join('')+
        field('Alcance',x.scope)+section('Propuesta de valor',claim(x.value))+notes('Modelos',x.models?.map(label))+
        fold('Costos e ingresos',claim(x.cost)+claim(x.income))+notes('Barreras',x.barriers)+notes('Dependencias',x.dependencies)+notes('Supuestos',x.assumptions)+
        records('Pruebas asociadas',filter('task',t=>t.option_id===id))+backToOp()
      case 'prospect':return p('Hipótesis comercial. El vínculo no implica compra ni permiso de contacto.')+backToOp()+
        section('Organización y sede',refs([x.organization_ref,x.site_ref].filter(Boolean)))+
        records('Próximas pruebas',filter('task',t=>t.prospect_id===id))+field('Próxima validación',x.next_validation)+
        section('Roles',array(x.roles).map(z=>field(z.label,label(z.status))+p(z.reason)+p(z.validity)+citations(z.refs,null,'Referencias')).join(''))+
        notes('Necesidades',x.needs)+section('Acceso',claim(x.access))
      case 'task':return showState(x.status)+field('Permiso requerido',label(x.permission))+p(v.permissions)+
        field('Rol',x.role)+field('Período',x.period)+field('Denominador',x.denominator)+notes('Preguntas',x.questions)+
        field('Evidencia esperada',x.expected_evidence)+field('Aceptación',x.acceptance)+field('Descarte',x.rejection)+
        field('Selección',x.selection)+refs([x.prospect_id,x.option_id,x.opportunity_id].filter(Boolean))
      case 'sequence':return field('Incertidumbre',x.uncertainty)+field('Por qué ahora',x.why_now)+field('Acción',x.action)+field('Evidencia necesaria',x.evidence_needed)+field('Esfuerzo',x.effort)+field('Efecto en la decisión',x.decision_effect)+
        refs(x.opportunities,'opportunity')+refs(x.option_ids,'option')+records('Pruebas',filter('task',t=>x.opportunities.includes(t.opportunity_id)))
      case 'course':return field('Condición',x.condition)+field('Ventajas y costos',x.tradeoff)+notes('Riesgos',x.risks)+
        records('Acciones',filter('action',t=>t.course_id===id))+refs(x.option_ids,'option')
      case 'action':return field('Responsable propuesto',x.proposed_owner)+field('Plazo',x.when)+field('Revisión',x.review)+
        notes('Recursos',x.resources)+field('Indicador',x.indicator?.name)+field('Objetivo',x.indicator?.target)+
        field('Avanzar',x.advance)+field('Reformular',x.reformulate)+field('Suspender',x.suspend)+field('Descartar',x.discard)+
        citations(x.dependencies,'action','Dependencias')+to(x.course_id,'course')
      case 'organization':case 'establishment':case 'person': {
        const edges=links(x),near=unique(edges.map(t=>neighbor(x,t)))
        const sites=near.filter(n=>n.typeName==='establishment')
        return p(x.activity || x.professional_context)+p([x.facility_type || (x.classification?label(x.classification):''),x.geography || x.location?.geography,x.location?.public_address].filter(Boolean).join(' · '))+
          button('map:'+x.key,icon('graph')+' Explorar vínculos','solid')+
          records('Prospectos por oportunidad',orgProspects(x))+records('Sedes vinculadas',sites)+
          records('Personas vinculadas',near.filter(n=>n.typeName==='person'))+records('Organizaciones vinculadas',near.filter(n=>n.typeName==='organization'))+
          records('Tecnología y oferta',unique([x,...sites].flatMap(systems)))+citations(x.segment_ids,'segment','Segmentos')+
          fold('Vínculos y fuentes · '+edges.length,edges.map(t=>jump(t,t.heading+' · '+t.relation,'ref')).join(''))
      }
      case 'relationship':return field('Tipo de vínculo',x.relation)+to(x.subject)+to(x.object)
      case 'segment':return p(x.description)+section('Organizaciones en este segmento',rows(v.members(x)||[]))
      case 'metric':case 'calculation':return section(v.measure(x),field('Período',x.period?.label)+field('Alcance',x.scope?.label)+field('Clasificación',label(x.classification)))+
        to(x.indicator_id,'indicator')+citations(x.inputs,null,'Insumos del cálculo')+notes('Supuestos',x.assumptions?.map(t=>t.description || t))+notes('Limitaciones',x.limitations)
      case 'indicator':return p(x.definition)+records('Mediciones',filter('metric',t=>t.indicator_id===id))
      case 'technology':case 'process':return p(x.definition)+records('Oferta y adopción',systems(x))
      case 'adoption':case 'offering':return showState(x.status || x.kind)+p(x.note || x.claim)+field('Observación',date(x.observed_at))+
        to(x.technology_id,'technology')+to(x.entity || x.provider_id)+citations(x.integrations?.map(t=>t.technology_id),'technology','Integraciones')
      case 'gap':return field('Dato faltante',x.missing)+field('Consecuencia',x.consequence)+field('Cómo resolverlo',x.route)+refs(x.sources,'source')
      case 'evidence':return showState(x.status)+field('Período',x.period)+field('Alcance',x.scope)+field('Salvedad',x.caveat)+field('Confianza',label(x.confidence))+
        section('Fuente',to(x.source_id,'source')+field('Consulta',date(get(x.source_id,'source')?.accessed_at)))
      case 'source':{
        let url
        try {const u=new URL(x.url); if (['https:','http:'].includes(u.protocol)&&!u.username&&!u.password) url=u.href} catch {}
        return p(x.publisher)+field('Publicación',date(x.published_at))+field('Consulta',date(x.accessed_at))+
          (url?`<a href="${esc(url)}" target="_blank" rel="noreferrer noopener" class="solid">Abrir fuente externa ${icon('up')}</a>`:empty('Sin enlace web válido.'))+
          records('Evidencias relacionadas',filter('evidence',t=>t.source_id===id))
      }
      case 'document':return field(x.group,x.name)+button('download:'+x.key,'Descargar original '+icon('download'),'solid')+field('SHA-256',x.sha256)+`<pre>${esc(x.text)}</pre>`
      default:return p(x.description || x.definition || x.note || x.text || x.jurisdiction)+(x.status?showState(x.status):'')
    }
  }
  return body()+citations(x.process_ids,'process','Procesos')+
    (x.evidence_ids?.length?section('Evidencias',refs(x.evidence_ids,'evidence')):'')+
    (x.source_ids?.length?section('Fuentes',refs(x.source_ids,'source')):'')+
    (x.verification_status?field('Verificación de origen',x.source_ids?.length && x.source_ids.every(s=>get(s,'source'))?label(x.verification_status):'Sin respaldo completo'):'')+
    field('Identificador',id)
}
