const check = (ok, message='Esquema o identidad de edición inválida') => { if (!ok) throw Error(message) }
export const array = x => Array.isArray(x) ? x : []
export const unique = xs => [...new Set(xs.filter(Boolean))]
export const norm = s => String(s ?? '').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()
export const fmt = n => typeof n === 'number' ? n.toLocaleString('es-AR',{maximumFractionDigits:10}) : n ?? 'Sin dato'
export const date = x => /^\d{4}-\d\d-\d\d/.test(x) ? x.slice(0,10).split('-').reverse().join('/') : x || 'Sin fecha'

export const labels = {
  profile:'Perfil empresarial', assumption:'Supuesto', own_product:'Producto propio', integration:'Integración',
  partnership:'Alianza', consulting:'Consultoría', recurring_service:'Servicio recurrente', custom_development:'Desarrollo a medida', automation:'Automatización',
  organization:'Organización', establishment:'Establecimiento', person:'Persona', relationship:'Vínculo',
  segment:'Segmento', technology:'Tecnología', process:'Proceso', indicator:'Indicador', unit:'Unidad',
  metric:'Medición', calculation:'Cálculo', concept:'Concepto', adoption:'Adopción', offering:'Oferta',
  evidence:'Evidencia', source:'Fuente', gap:'Vacío', opportunity:'Oportunidad', prospect:'Prospecto',
  option:'Alternativa', task:'Prueba', action:'Acción', course:'Curso de acción', document:'Documento',
  problem:'Problema', coverage:'Cobertura', regulation:'Norma', business_model:'Modelo', sequence:'Secuencia',
  result:'Resultado humano', recommendation:'Recomendación', baseline:'Situación actual', proposal:'Propuesta',
  alternative:'Alternativa', planned:'Pendiente', hypothesis:'Hipótesis', interpretation:'Interpretación',
  documented:'Documentado', inferred:'Inferido', historical:'Histórico', unknown:'Desconocido', verified:'Verificado',
  partial:'Parcial', sufficient:'Suficiente', draft:'Candidata histórica', inconclusive:'Inconcluyente',
  documented_unknown_validity:'Documentada · vigencia desconocida', contact_authorization:'Autorización de contacto',
  none:'Sin requisito registrado', public_body:'Organismo público', company:'Empresa', other:'Otra',
  association:'Asociación', chamber:'Cámara', cooperative:'Cooperativa', operator:'Operador', founder:'Fundador',
  member_of_association:'Miembro de asociación', director:'Director', hybrid:'Híbrido', service:'Servicio',
  high:'Alta', medium:'Media', low:'Baja', observed:'Observado', derived:'Derivado', current:'Vigente',
  interview:'Entrevista', ready_for_review:'Para revisión', internal:'Interno', announced_feature:'Función anunciada'
}
export const label = s => Object.hasOwn(labels,s) ? labels[s] : String(s || 'Sin dato').replace(/^x_/,'').replaceAll('_',' ')
async function json(path, digest) {
  const response = await fetch(path,{cache:'no-store',redirect:'error'})
  check(response.ok,'No se pudo leer la entrega local')
  const bytes = await response.arrayBuffer()
  if (digest) {
    const sha = await crypto.subtle.digest('SHA-256',bytes)
    check(Array.from(new Uint8Array(sha),x=>x.toString(16).padStart(2,'0')).join('') === digest,'Falló la integridad de la entrega')
  }
  return JSON.parse(new TextDecoder().decode(bytes))
}

export const repository = {
  async listMarkets() {
    const c = await json('./catalog.json')
    check(c.schema === 'studio-1' && Array.isArray(c.entries) && c.entries.length &&
      c.entries.every(e=>e.market && e.edition && e.revision && /^data\/\d+\.json$/.test(e.path) && /^[a-f0-9]{64}$/.test(e.sha256)),
      'El catálogo está vacío o no es compatible')
    return c.entries
  },
  async getContext(entry) {
    return context(await json('./'+entry.path,entry.sha256),entry)
  }
}

export function context(data, entry) {
  const { research:r, intelligence:i={}, edition:e, commercial:c, documents } = data
  check(data.schema === 'studio-1' && e?.contract_version === '1.4' && r?.market_id &&
    e.edition_id && e.revision_id && (!entry || (entry.market === r.market_id && entry.edition === e.edition_id &&
    entry.revision === e.revision_id && entry.commercial === c?.revision_id && entry.analysis === c?.analysis_id &&
    entry.cutoff === r.as_of && entry.name === r.market_name)))
  const a = c?.analysis
  const pub = a?.inputs?.publication
  check(!c || (c.visibility === 'internal' && a?.schema_version === '1.0' && a.analysis_id === c.analysis_id &&
    a.revision_id === c.revision_id && pub?.market_id === r.market_id && pub.edition_id === e.edition_id &&
    pub.revision_id === e.revision_id && pub.as_of === r.as_of), 'Revisión comercial incompatible')
  const sector = i.sector || {}
  const byKey = new Map(), byId = new Map(), groups = new Map(), known = new Set()
  function add(type, list) {
    if (list == null) return
    check(Array.isArray(list))
    known.add(type)
    for (const row of list) {
      check(row && typeof row.id === 'string' && row.id)
      const key = type + ':' + row.id
      check(!byKey.has(key),'Identificador duplicado en la edición')
      const item = {...row, typeName:type, key}
      byKey.set(key,item)
      byId.set(row.id,byId.has(row.id) ? null : item)
      if (!groups.has(type)) groups.set(type,[])
      groups.get(type).push(item)
    }
  }
  function get(ref,kind) {
    if (!ref) return
    if (typeof ref === 'object') {
      if (ref.origin === 'profile') {
        const profile=a?.inputs?.profile
        return profile && ref.profile_id===profile.profile_id && ref.revision_id===profile.revision_id ? get(ref.id,'profile') : undefined
      }
      if (ref.edition_id && ref.edition_id !== e.edition_id || ref.origin && ref.origin !== 'market') return
      return get(ref.id,ref.kind || kind)
    }
    return kind ? byKey.get(kind+':'+ref) : byId.get(ref) || byKey.get(ref)
  }
  const all = type => groups.get(type) || []
  const count = type => known.has(type) ? all(type).length : null
  const filter = (type,predicate) => all(type).filter(predicate)
  const details = (list,id,k) => array(list).find(x=>x[k] === id)
  add('segment',r.segments)
  add('source',r.sources)
  add('evidence',r.evidence)
  add('gap',data.gaps)
  for (const type of ['organization','establishment','person','relationship','metric','calculation']) {
    const records = i[type === 'person' ? 'people' : type+'s']?.records
    add(type,records?.map(x=>{
      const detail = type === 'relationship' ? details(sector.relationship_details,x.id,'relationship_id') :
        array(sector.entity_details).find(t=>t.entity?.kind === type && t.entity.id === x.id)
      return {...x,evidence_ids:detail?.evidence_ids ?? x.evidence_ids, segment_ids:detail?.segment_ids,
        relation:type==='relationship' ? details(i.relationships?.custom_types,x.type,'name')?.description || label(x.type) : undefined}
    }))
  }
  const domain = i.domain?.records
  for (const k of ['technology','process','indicator','unit','concept']) {
    add(k,domain?.filter(x=>x.kind === k).map(x=>({...x,evidence_ids:details(sector.technology_details,x.id,'technology_id')?.evidence_ids ?? x.example_evidence_ids})))
  }
  for (const k of ['adoption','offering','business_model','problem','regulation','coverage']) add(k,sector[k==='coverage'?k:k+'s'])
  add('document',documents)
  add('profile',Object.values(c?.citations || {}).filter(t=>!t.source_id && t.scope && t.scope===a?.inputs?.profile?.revision_id).map(t=>({...t,title:t.text})))
  add('assumption',all('calculation').flatMap(x=>array(x.assumptions).filter(t=>t.id).map(t=>({...t,title:t.description}))))
  add('opportunity',a?.opportunities)
  add('prospect',a?.prospects)
  add('task',a?.validation_tasks)
  add('result',a?.human_results)
  add('course',a?.strategy?.courses)
  add('action',a?.strategy?.actions)
  if (a?.strategy?.recommendation) add('recommendation',[{id:'strategy',title:'Recomendación comercial',text:a.strategy.recommendation}])
  const assessments = c?.evaluation?.assessments
  for (const op of all('opportunity')) {
    add('option',op.options?.map(x=>{
      const assessment = Object.hasOwn(assessments || {},x.id) ? assessments[x.id] : null
      check(!assessment || assessment.option_id === x.id && assessment.opportunity_id === op.id,'Evaluación incompatible')
      return {...x,opportunity_id:op.id,assessment}
    }))
  }
  add('sequence',a?.validation_sequence?.map(x=>({...x, opportunities:unique(array(x.option_ids).map(id=>get(id,'option')?.opportunity_id))})))
  const related = (type,id) => filter(type,x=>x.opportunity_id===id)
  const links = x => filter('relationship',t=>get(t.subject)===x || get(t.object)===x)
  const neighbor = (x,t) => get(t.subject)===x ? get(t.object) : get(t.subject)
  const orgProspects = x => filter('prospect',p=>get(p.organization_ref)===x || get(p.site_ref)===x)
  const systems = x => [...all('adoption'),...all('offering')].filter(t=>get(t.entity)===x || get(t.provider_id,'organization')===x ||
    get(t.technology_id,'technology')===x || array(t.process_ids).includes(x.id))
  const sequence = all('sequence')
  const ordered = unique(sequence.flatMap(s=>s.opportunities).map(id=>get(id,'opportunity')))
  const title = x => x?.title || x?.name || x?.public_name || x?.label || x?.topic || x?.claim || x?.hypothesis || x?.question || x?.task || x?.id || 'Sin dato'
  const name = (ref,kind) => title(get(ref,kind))
  for (const x of byKey.values()) {
    switch (x.typeName) {
      case 'adoption': case 'offering': x.title = name(x.technology_id,'technology') + ' · ' + name(x.entity || x.provider_id); break
      case 'metric': case 'calculation': x.title = name(x.indicator_id,'indicator'); break
      case 'relationship': x.title = name(x.subject)+' → '+name(x.object); break
      case 'prospect': x.title = name(x.organization_ref); break
      case 'sequence': x.title = x.opportunities.map(id=>name(id,'opportunity')).join(' · ') || 'Oportunidad sin resolver'; break
      case 'document':
        x.title ||= x.name.replace(/\.(md|json)$/,'').replaceAll('-',' ').replace(/^./,l=>l.toUpperCase())
        x.shelf ||= x.name.endsWith('.json') ? 'Técnicos' : x.group
        break
    }
    x.heading = title(x)
    x.search = norm([x.id,x.heading,x.name,x.shelf,label(x.typeName),x.activity,x.definition,x.description,x.scope?.label,x.period?.label,
      x.note,x.publisher,x.professional_context,x.relation,x.opportunity_id && name(x.opportunity_id,'opportunity')].join(' '))
  }
  const pending = count('task') == null || all('task').some(t=>!t.status) ? null : filter('task',t=>t.status==='planned').length
  const citations=new Map(Object.values(c?.citations || {}).map(t=>[t.anchor,get(t.id,t.source_id?'evidence':'profile')]))
  return {market:r.market_name || r.market_id, id:r.market_id, region:r.region, level:r.level, cutoff:r.as_of,
    citation:anchor=>citations.get(anchor),
    limits:r.limitations, edition:e, art:data.illustration, commercial:c && {id:c.analysis_id,revision:c.revision_id,
      profile:a.inputs?.profile,status:a.status,audience:c.audience,acts:c.active_act_ids, comparisons:c.evaluation?.comparisons,
      questions:a.open_questions,limits:a.accepted_limits}, warning:data.incompatibility, pending,
    all,get,count,filter,related,links,neighbor,orgProspects,systems,name,ordered,sequence,
    search:q=>[...byKey.values()].filter(x=>x.search.includes(norm(q))).sort((a,b)=>Number(norm(b.heading).includes(norm(q)))-Number(norm(a.heading).includes(norm(q))))}
}
