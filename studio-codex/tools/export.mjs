import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { join, dirname, basename } from 'node:path'
import { context } from '../app/service.js'

export const root = dirname(dirname(fileURLToPath(import.meta.url)))
export const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const parse = bytes => JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/, ''))
const assert = (ok, reason) => { if (!ok) throw Error(reason) }
const safe = name => typeof name === 'string' && /^[\p{L}\d_.() -]+(?:\/[\p{L}\d_.() -]+)*$/u.test(name) && !name.split('/').includes('..')

// bsdtar solo escribe en stdout. Ninguna entrada del ZIP se extrae al disco.
function archive(folder, spec, marker) {
  assert(safe(spec.zip) && !spec.zip.includes('/') && spec.zip.endsWith('.zip'), 'Ruta de ZIP inválida')
  const file = join(typeof folder==='function' ? folder(spec) : folder, spec.zip)
  assert(hash(readFileSync(file)) === spec.sha256, 'Integridad del ZIP inválida')
  const tar = (...args) => execFileSync(process.env.BSDTAR || 'tar', args, { maxBuffer: 32e6, windowsHide: true })
  const paths = tar('-tf', file).toString().split(/\r?\n/)
  const matches = paths.filter(p => p === marker || p.endsWith('/' + marker) && p.split('/').length === marker.split('/').length + 1)
  assert(matches.length === 1, 'Manifiesto ausente o ambiguo')
  const prefix = matches[0].slice(0, -marker.length)
  function read(path, digest) {
    const key = prefix + path
    assert(safe(key) && paths.filter(p => p === key).length === 1, 'Entrada ausente o inválida: ' + path)
    const bytes = tar('-xOf', file, key)
    const isManifest = path === marker || (marker==='edicion/manifest.json' && path==='manifest-integridad.json')
    assert(isManifest || hash(bytes) === digest, 'Integridad inválida: ' + path)
    return bytes
  }
  return { read, manifest: parse(read(marker)), has: p => paths.includes(prefix + p), folder:dirname(file) }
}

// Nombres de los entregables del contrato. Las colecciones de cada mercado provienen de sus manifiestos.
const titles = new Map([
  ['informe-conocimiento-vertical.md','Informe de conocimiento vertical'],
  ['directorio-empresas-y-establecimientos.md','Directorio de empresas y establecimientos'],
  ['directorio-personas-y-contactos.md','Directorio de personas y contactos'],
  ['inventario-tecnologico.md','Inventario tecnológico'],
  ['indicadores-y-calculos.md','Indicadores y cálculos'],
  ['fuentes-evidencias-y-vacios.md','Fuentes, evidencias y vacíos'],
  ['diccionario-sectorial.md','Diccionario sectorial'],
  ['Informe-ejecutivo.md','Informe ejecutivo final'],
  ['inteligencia-comercial.md','Informe de inteligencia comercial'],
  ['prospectos.md','Cartera de prospectos'],
  ['plan-validacion.md','Plan de validación comercial'],
  ['estrategia-acciones.md','Estrategia y acciones'],
  ['Evaluacion-final-del-piloto.md','Evaluación final del piloto'],
  ['dictamen-independiente.md','Dictamen independiente'],
  ['guia-validacion-nivel-2.md','Guía de validación Nivel 2'],
  ['registro-consolidado-vacios.md','Registro consolidado de vacíos'],
  ['README.md','Guía de la edición documental'],
  ['prospectos-documentales.md','Directorio de prospectos documentales'],
  ['informe-ejecutivo.md','Informe ejecutivo de la edición comercial'],
  ['manifiesto-distribucion.json','Archivos de la investigación'],
  ['edicion-sectorial.json','Ficha de la edición documental'],
  ['manifest.json','Archivos del análisis comercial']
])

function project(spec, folder) {
  const zip = archive(folder, spec.research, 'manifiesto-distribucion.json')
  const manifest = zip.manifest
  const read = p => zip.read(p, manifest.documents_sha256?.[p])
  const edition = parse(read(manifest.formal_manifest))
  const research = parse(read('data/research.json'))
  assert(edition.contract_version === '1.4' && edition.edition_id && edition.revision_id &&
    research.market_id && research.market_id === manifest.market_id &&
    ['market_id','edition_id','revision_id','as_of'].every(k => manifest[k] === edition[k]) &&
    research.as_of === edition.as_of, 'Contrato o identidad documental incompatible')
  const intelligence = {}
  for (const k of ['organizations','establishments','people','relationships','sector','domain','metrics','calculations']) {
    const p = 'data/intelligence/' + k + '.json'
    if (!zip.has(p) && !Object.hasOwn(manifest.documents_sha256, p)) continue
    const data = parse(read(p))
    assert(data.market_id === research.market_id, 'Mercado incompatible en ' + k)
    intelligence[k] = data
  }
  const gaps = 'analysis/registro-consolidado-vacios.json'
  const documents = []
  function document(group, name, bytes, title=titles.get(name)) {
    const shelf = name.endsWith('.json') ? 'Técnicos' :
      ['README.md','prospectos-documentales.md','informe-ejecutivo.md'].includes(name) ? 'Anexos' : group
    documents.push({id:'doc-'+documents.length, group, shelf, name, title, size:bytes.length,
      text:bytes.toString('utf8'), sha256:hash(bytes)})
  }
  const group = 'Investigación'
  document(group, 'manifiesto-distribucion.json', zip.read('manifiesto-distribucion.json'))
  document(group, basename(manifest.formal_manifest), read(manifest.formal_manifest))
  for (const [name,digest] of Object.entries(edition.documents || {})) {
    if (!name.endsWith('.md')) continue
    const dir = dirname(manifest.formal_manifest).replaceAll('\\','/')
    const bytes = read(dir==='.' ? name : dir + '/' + name)
    assert(hash(bytes) === digest, 'Documento incompatible')
    document(group, name, bytes)
  }
  for (const name of ['dictamen-independiente.md','guia-validacion-nivel-2.md','registro-consolidado-vacios.md']) {
    const path='analysis/'+name
    if (manifest.documents_sha256[path]) document('Gobierno',name,read(path))
  }
  const snapshot = {
    schema:'studio-1', illustration:spec.illustration, research, intelligence, documents,
    gaps:zip.has(gaps) || manifest.documents_sha256[gaps] ? parse(read(gaps)).groups : undefined,
    edition:Object.fromEntries(['edition_id','revision_id','documentary_sufficiency','publication_status','contract_version'].map(k=>[k,edition[k]]))
  }
  if (spec.commercial) {
    const commercial = archive(folder, spec.commercial, 'edicion/manifest.json')
    const m = commercial.manifest
    const load = name => commercial.read('edicion/' + name, m.files?.[name])
    const c = parse(load('analysis.json'))
    const a = c.analysis
    assert(m.schema_version === '1.0' && a?.schema_version === '1.0' && c.visibility === 'internal' &&
      m.visibility === c.visibility && c.audience === m.audience && m.analysis_id && m.revision_id &&
      ['analysis_id','revision_id'].every(k => c[k] === m[k] && a[k] === m[k]) &&
      ['profile_id','revision_id','sha256'].every(k=>m.profile?.[k] && m.profile[k] === a.inputs?.profile?.[k]) &&
      m.documentary_edition_id && m.documentary_edition_id === a.inputs.publication?.edition_id &&
      a.inputs.rubric?.rubric_id === 'CR-1', 'Manifiesto, perfil o contrato comercial inválido')
    if (!['market_id','edition_id','revision_id','as_of','contract_version'].every(k => a.inputs.publication[k] === edition[k])) {
      snapshot.incompatibility = 'Revisión comercial incompatible con esta edición. Solo se muestra la investigación.'
    } else {
      snapshot.commercial = c
      document('Comercial','manifest.json', commercial.read('edicion/manifest.json'))
      for (const name of Object.keys(m.files).filter(n=>n.endsWith('.md'))) document('Comercial',name,load(name))
      if (commercial.has('manifest-integridad.json')) {
        const outer=parse(commercial.read('manifest-integridad.json'))
        assert(outer.analysis_id===m.analysis_id && outer.revision_id===m.revision_id &&
          outer.canonical_edition_id===m.edition_id && outer.documentary_edition_id===m.documentary_edition_id &&
          outer.visibility==='internal' && outer.files?.['edicion/manifest.json']===hash(commercial.read('edicion/manifest.json')),
          'Los dos manifiestos comerciales no coinciden')
        for (const name of ['Informe-ejecutivo.md','Evaluacion-final-del-piloto.md']) {
          if (outer.files[name]) document('Comercial',name,commercial.read(name,outer.files[name]))
        }
      }
      const act=spec.commercial.minutes
      if (act) {
        assert(act.analysis===m.analysis_id && act.revision===m.revision_id && safe(act.name) &&
          !act.name.includes('/') && act.name.endsWith('.md'),'Acta incompatible')
        const bytes=readFileSync(join(commercial.folder,act.name))
        assert(hash(bytes)===act.sha256,'Integridad del acta inválida')
        document('Gobierno',act.name,bytes,'Acta de cierre documental interno')
      }
    }
  }
  const rank = new Map([...titles.keys()].map((name,i)=>[name,i]))
  const order = doc => doc.title==='Acta de cierre documental interno'?12.5:rank.get(doc.name)??titles.size
  documents.sort((a,b)=>order(a)-order(b))
  return snapshot
}

export function build(catalog = parse(readFileSync(join(root,'catalog.json'))), folder = join(root,'../03-datos-reales')) {
  assert(Array.isArray(catalog) && catalog.length, 'Catálogo vacío')
  const files = new Map()
  const app = join(root,'app')
  for (const name of readdirSync(app)) {
    if (/\.(html|js|css|woff2|txt|svg)$/.test(name) || name === '.htaccess') files.set(name,readFileSync(join(app,name)))
  }
  const entries = catalog.map((spec,i)=>{
    const data = project(spec,folder)
    context(data)
    const {research:r,edition:e,commercial:c} = data
    const bytes = Buffer.from(JSON.stringify(data))
    const path = 'data/' + i + '.json'
    files.set(path,bytes)
    return { path, sha256:hash(bytes), market:r.market_id, name:r.market_name, cutoff:r.as_of,
      edition:e.edition_id, revision:e.revision_id, analysis:c?.analysis_id, commercial:c?.revision_id, incompatible:!!data.incompatibility }
  })
  files.set('catalog.json',Buffer.from(JSON.stringify({schema:'studio-1',entries})))
  return files
}

export function forUpload(files, mode) {
  assert(['inicial','actualizar'].includes(mode),'Usá node tools/export.mjs o node tools/export.mjs --actualizar')
  assert(files.get('.htaccess')?.toString().includes('Require all denied'),'Falta el bloqueo de acceso inicial')
  const upload=new Map(files)
  // Una actualización de contenido nunca debe sustituir la autenticación del hosting.
  if (mode==='actualizar') upload.delete('.htaccess')
  return upload
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args=process.argv.slice(2)
  assert(!args.length || (args.length===1 && args[0]==='--actualizar'),'Opción desconocida')
  const mode=args.length?'actualizar':'inicial'
  const files = forUpload(build(),mode)
  const target = join(root,'salida',new Date().toISOString().replace(/[:.]/g,'-')+'-'+mode,'innovacion')
  console.error(mode==='inicial'
    ? 'Instalación inicial bloqueada. Apache devolverá 403 hasta configurar la protección de carpeta. Para sitios ya protegidos usá --actualizar.'
    : 'Actualización sin .htaccess. Solo para una carpeta ya protegida y comprobada. Conservá el .htaccess del servidor.')
  mkdirSync(join(target,'data'),{recursive:true})
  for (const [name,content] of files) writeFileSync(join(target,name),content,{flag:'wx'})
  console.log(target)
}
