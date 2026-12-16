import test from 'node:test'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {readFileSync} from 'node:fs'
import {root,build,hash} from '../tools/export.mjs'
import {context,repository} from '../app/service.js'
import {views,pages,types} from '../app/views.js'
import {detail} from '../app/detail.js'
import {spec} from './demo.mjs'

const folder=join(root,'test')
const pilot=JSON.parse(readFileSync(join(root,'catalog.json')))
const base=build()
const snapshot=()=>JSON.parse(base.get('data/0.json'))
const db=context(snapshot())
const state=page=>({page,type:Object.keys(types[page] || {})[0],q:'',group:'',limit:25,offset:0})

test('Segundo mercado agregado por configuración, sin modificar la interfaz',async t=>{
  const files=build([...pilot,spec],item=>item===spec.research ? folder : join(root,'../03-datos-reales'))
  for(const [path,content] of base) if(!path.endsWith('.json')) assert.deepEqual(files.get(path),content)
  t.mock.method(globalThis,'fetch',async path=>new Response(files.get(path.slice(2))))
  const entries=await repository.listMarkets()
  assert.equal(entries.length,2)
  const first=await repository.getContext(entries[0])
  const second=await repository.getContext(entries[1])
  assert.notEqual(first.id,second.id)
  assert.equal(second.market,'Transporte fluvial')
  assert.equal(second.commercial,undefined)
  assert.equal(second.count('source'),0)
  assert.equal(second.count('evidence'),null)
  assert.equal(second.pending,null)
  assert.equal(second.search('sintética')[0].id,'o')
  for (const page in pages) {
    const markup=views(second).page(state(page))
    assert.doesNotMatch(markup,/undefined|NaN|\[object Object\]|VI-002|45 pruebas/)
  }
  assert.match(views(second).page(state('validation')),/no tiene análisis comercial/)
})
test('Una revisión incompatible no filtra datos ni originales comerciales al mercado de prueba',()=>{
  const files=build([{...spec,commercial:pilot[0].commercial}],item=>item===spec.research ? folder : join(root,'../03-datos-reales'))
  const doc=JSON.parse(files.get('data/0.json'))
  assert.equal(doc.commercial,undefined)
  assert(doc.documents.every(x=>x.group==='Investigación'))
  assert.match(views(context(doc)).page(state('home')),/incompatible/)
})
test('Dos selecciones del mismo mercado conservan sus revisiones y el análisis es opcional',()=>{
  const files=build([pilot[0],{research:pilot[0].research}])
  const entries=JSON.parse(files.get('catalog.json')).entries
  assert.equal(entries[0].market,entries[1].market)
  assert.notEqual(entries[0].commercial,entries[1].commercial)
  assert.equal(context(JSON.parse(files.get(entries[1].path)),entries[1]).count('task'),null)
})
test('Datos y relaciones del piloto',()=>{
  for(const [k,n] of Object.entries({organization:89,establishment:155,person:83,relationship:213,metric:241,
    process:47,source:327,evidence:408,opportunity:9,option:27,prospect:27,task:45,result:0,course:7,action:17})) assert.equal(db.count(k),n,k)
  assert.equal(db.pending,45)
  assert.equal(db.commercial.comparisons.filter(x=>x.status==='inconclusive').length,8)
  assert.equal(new Set(db.all('prospect').map(t=>t.organization_ref.id)).size,18)
  assert.equal(db.filter('option',t=>t.assessment).length,18)
  assert.equal(db.ordered[0].id,'OP-ING')
  const org=db.get('O-CHAC')
  assert.equal(db.links(org).length,9)
  assert.equal(db.orgProspects(org).length,3)
  assert(db.links(org).some(t=>db.neighbor(org,t).typeName==='establishment'))
  assert(db.search('lamansys').length)
  assert.equal(db.get('ING-SERV').assessment.axes.A.score,null)
  for(const [k,lo,hi,open] of [['A',8,88,80],['E',48,48,0],['V',28,58,30]]) {
    const a=db.get('ING-SERV').assessment.axes[k]
    assert.deepEqual([a.lower_bound,a.upper_bound,a.open_weight],[lo,hi,open])
  }
})
test('Todas las fichas y grafos del piloto resuelven referencias',()=>{
  const v=views(db)
  for(const x of db.search('')) assert.doesNotMatch(detail(db,v,x),/undefined|NaN|\[object Object\]|Referencia sin resolver/,x.key)
  for(const x of db.all('organization')) assert.match(v.page({...state('graph'),node:x.key}),/Nodo central/)
})
test('Biblioteca del piloto separa las 17 entregas de los anexos y archivos técnicos',()=>{
  const docs=db.all('document'), view=views(db)
  for(const [shelf,n] of [['Investigación',7],['Comercial',6],['Gobierno',4],['Anexos',3],['Técnicos',3]]) {
    assert.equal(docs.filter(t=>t.shelf===shelf).length,n,shelf)
  }
  assert.equal(docs[0].heading,'Informe de conocimiento vertical')
  assert.equal(docs.find(t=>t.heading==='Informe ejecutivo final').size,20141)
  assert.equal(docs.find(t=>t.heading==='Informe ejecutivo de la edición comercial').size,28985)
  assert.equal(docs.find(t=>t.heading==='Acta de cierre documental interno').shelf,'Gobierno')
  assert.match(view.results(state('library')),/>17 documentos/)
  assert.doesNotMatch(view.results(state('library')),/Archivos de la investigación/)
  for (const doc of docs) {
    assert.equal(hash(doc.text),doc.sha256)
    const html=detail(db,view,doc)
    assert.doesNotMatch(html,/<pre>|&lt;a id|\]\(|\*\*|<script|<iframe/i,doc.name)
    if(doc.shelf==='Técnicos') {
      assert.match(html,/class="facts"/)
      assert(!html.includes('documents_sha256'))
    }
  }
})
test('El lector no convierte etiquetas, scripts o rutas del original en HTML activo',()=>{
  const doc={...db.all('document')[0],text:'# Ejemplo\n## Sección\n<img src=x onerror=alert(1)>\n[archivo](../../secreto)\n[web](javascript:alert)\n[seguro](https://example.org/)'}
  const html=detail(db,views(db),doc)
  assert.doesNotMatch(html,/<img|href="javascript:|href="\\.\\./)
  assert.match(html,/&lt;img/)
  assert.match(html,/href="https:\/\/example.org\/"/)
})
test('Bloquea hash, versión y cruces de identidad inválidos',()=>{
  assert.throws(()=>build([{research:{...spec.research,sha256:'0'.repeat(64)}}],folder),/Integridad/)
  assert.throws(()=>context({...snapshot(),schema:'desconocido'}),/Esquema/)
  const invalid=snapshot()
  invalid.commercial.analysis.inputs.publication.revision_id='otra'
  assert.throws(()=>context(invalid),/incompatible/)
  assert.equal(hash(base.get('data/0.json')),JSON.parse(base.get('catalog.json')).entries[0].sha256)
})
test('Referencias ausentes y textos externos no pasan por HTML confiable',()=>{
  const sample=snapshot()
  sample.research.sources[0].url='javascript:alert(1)'
  sample.research.sources[0].publisher='<img onerror=alert(1)>'
  sample.intelligence.organizations.records[0].source_ids=['sin-fuente']
  const d=context(sample), v=views(d)
  const html=detail(d,v,d.all('source')[0])
  assert.doesNotMatch(html,/<img|javascript:/)
  assert.match(html,/&lt;img/)
  assert.match(detail(d,v,d.all('organization')[0]),/Sin respaldo completo/)
})
