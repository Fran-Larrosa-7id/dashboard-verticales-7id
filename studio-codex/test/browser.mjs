import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { readFileSync,readdirSync } from 'node:fs'
import { resolve,join } from 'node:path'
import { server } from '../tools/serve.mjs'
import { build,root } from '../tools/export.mjs'
import { pages } from '../app/views.js'
import { demo } from './demo.mjs'

const {chromium}=createRequire(import.meta.url)('playwright')
const target=process.argv[2]
let files
if(target) {
  const folder=resolve(target)
  files=new Map(readdirSync(folder,{recursive:true,withFileTypes:true}).filter(f=>f.isFile())
    .map(f=>[join(f.parentPath,f.name).slice(folder.length+1).replaceAll('\\','/'),readFileSync(join(f.parentPath,f.name))]))
  if (process.argv.includes('--actualizar')) assert(!files.has('.htaccess'))
  else assert.match(files.get('.htaccess').toString(),/Require all denied/)
} else {
  files=build()
}
const http=server(files)
await new Promise(done=>http.listen(0,'127.0.0.1',done))
const url='http://127.0.0.1:'+http.address().port+'/innovacion/'
const errors=[]
let browser
try {
  browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{channel:'chrome'})
  console.log('Chromium',browser.version())
  for(const width of [1440,390]) {
    const mobile=width===390
    const p=await browser.newPage({viewport:{width,height:mobile?844:900},reducedMotion:mobile?'reduce':'no-preference',isMobile:mobile,hasTouch:mobile})
    p.setDefaultTimeout(6000)
    await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,80))})
    p.on('response',r=>{if(!r.ok())errors.push(r.status())})
    const act=(key,el=p)=>el.locator('[data-action="'+key+'"]').first()
    const click=async key=>act(key).click()
    const panel=p.locator('dialog[open]')
    const inside=async key=>act(key,panel).click()
    const close=async()=>{await p.keyboard.press('Escape');await panel.waitFor({state:'hidden'})}
    const check=async name=>{
      assert(await p.evaluate(()=>[document.documentElement,document.querySelector('dialog[open]')].every(el=>!el||el.scrollWidth<=el.clientWidth)),name+' desborda '+width)
      if (mobile) assert.equal(await p.evaluate(()=>document.getAnimations().length),0)
      assert.deepEqual(errors,[])
    }
    const shot=async name=>{if(process.env.SHOTS) await p.screenshot({path:join(root,name+(mobile?'-mobile':'')+'.png')})}
    const nav=async k=>{
      const menu=mobile?panel:p.locator('#side')
      if (mobile) await click('menu')
      await act('go:'+k,menu.locator('nav')).click()
    }
    await p.goto(url)
    await p.locator('.hero').waitFor()
    await p.evaluate(()=>document.fonts.ready)
    if(!mobile) {
      assert(await p.locator('.city').evaluate(el=>el.getAnimations({subtree:true}).length>0))
      await p.waitForTimeout(2600)
    }
    await check('Resumen')
    await shot('inicio')
    await click('theme')
    assert.equal(await p.locator('html').getAttribute('data-theme'),'dark')
    await p.reload()
    await p.locator('.hero').waitFor()
    assert.equal(await p.locator('html').getAttribute('data-theme'),'dark')
    await check('Resumen oscuro')
    assert.match(await p.locator('.priority').innerText(),/45 pruebas pendientes/)
    assert.match(await p.locator('.priority').innerText(),/0 resultados humanos/)
    const opportunity=p.locator('.priority .solid')
    await opportunity.focus()
    await p.keyboard.press('Enter')
    await inside('open:option:ING-SERV')
    await check('CR-1')
    assert.deepEqual(await panel.locator('.axis strong').allTextContents(),['8–88','48','28–58'])
    await shot('intervalos')
    await inside('back')
    await inside('open:prospect:PR-ING-CHAC')
    await inside('open:task:VAL-ING-CH')
    await check('Prueba')
    await close()
    assert(await opportunity.evaluate(el=>document.activeElement===el))
    await p.keyboard.press('Control+k')
    await p.locator('#globalQ').fill('Lamansys')
    await p.keyboard.press('Tab')
    await p.keyboard.press('Enter')
    await panel.locator('#panel-title').filter({hasText:/Lamansys/i}).waitFor()
    await close()
    for(let i=0;i<2;i++) {
      await p.keyboard.press('Control+k')
      await p.locator('#globalQ').waitFor()
      await close()
    }
    for(const k of Object.keys(pages)) {
      await nav(k)
      await check(k)
      assert.equal(await p.locator('.tabs button:not(:has(svg))').count(),0)
      for(const btn of await p.locator('.tabs button').all()) {
        await btn.click()
        await check(k+' filtro')
      }
    }
    await nav('directory')
    await p.locator('#query').fill('Chacabuco')
    await click('open:organization:O-CHAC')
    await inside('map:organization:O-CHAC')
    await check('Grafo')
    if(!mobile) await p.waitForTimeout(1300)
    await check('Grafo cargado')
    await click('return')
    await inside('open:prospect:PR-ING-CHAC')
    await close()
    assert.equal(await p.locator('#query').inputValue(),'Chacabuco')
    await nav('tech')
    await p.locator('.row').first().click()
    await panel.locator('[data-action^="open:evidence:"]').first().click()
    await panel.locator('[data-action^="open:source:"]').first().click()
    await check('Fuente')
    await close()
    await nav('library')
    assert.equal(await p.locator('.document-row').count(),17)
    await p.locator('.row').first().click()
    await check('Documento')
    assert.equal(await panel.locator('pre').count(),0)
    assert.equal(await panel.locator('article h3').count(),15)
    await inside('resize')
    assert.equal(await panel.locator('article').evaluate(el=>getComputedStyle(el).fontSize),'19px')
    await inside('theme')
    assert.equal(await p.locator('html').getAttribute('data-theme'),'light')
    if(mobile) await p.locator('#chapter').selectOption('part-0')
    else await inside('part:part-0')
    await panel.locator('article .citation').first().click()
    assert.match(await panel.locator('#panel-title').innerText(),/Fuentes, evidencias/)
    assert(await panel.evaluate(el=>el.scrollTop>0))
    await check('Referencia de informe')
    await inside('back')
    await check('Retorno al documento')
    const [download]=await Promise.all([p.waitForEvent('download'),panel.locator('[data-action^="download:"]').click()])
    assert.equal(await download.failure(),null)
    assert.equal(download.suggestedFilename(),'informe-conocimiento-vertical.md')
    await close()
    await click('shelf:Comercial')
    assert.equal(await p.locator('.document-row').count(),6)
    await p.locator('.row').first().click()
    await panel.locator('.proofs summary').first().click()
    await panel.locator('.proofs .ref').first().click()
    await check('Respaldo comercial')
    await inside('back')
    assert.equal(await panel.locator('.proofs[open]').count(),1)
    await close()
    await click('shelf:Gobierno')
    await p.locator('.row').first().click()
    assert.equal(await panel.locator('article table').count(),2)
    await check('Acta y tabla')
    await close()
    await click('shelf:Técnicos')
    await p.locator('.row').first().click()
    assert.equal(await panel.locator('article .facts').count(),1)
    await check('Ficha técnica')
    await close()
    for(const k of Object.keys(pages)) {
      await nav(k)
      await check('Modo claro '+k)
    }
    console.log(width,'OK: vistas, pestañas, ancho, movimiento, teclado, fichas, grafo, búsqueda, descarga')
    if(mobile) {
      const other=demo()
      const catalog=JSON.parse(files.get('catalog.json'))
      catalog.entries.push({...JSON.parse(other.get('catalog.json')).entries[0],path:'data/1.json'})
      files.set('catalog.json',Buffer.from(JSON.stringify(catalog)))
      files.set('data/1.json',other.get('data/0.json'))
      await p.reload()
      await click('catalog')
      await inside('choose:1')
      await p.getByRole('heading',{name:'Transporte fluvial'}).waitFor()
      await check('Otro mercado')
      await nav('opportunities')
      assert.match(await p.locator('main').innerText(),/no tiene análisis/)
      await nav('directory')
      await click('open:organization:o')
      await check('Sin análisis')
      await close()
      files.set('data/1.json',Buffer.from('{}'))
      await click('catalog')
      await inside('choose:0')
      await click('catalog')
      await inside('choose:1')
      await p.getByRole('heading',{name:'No se pudo abrir esta edición'}).waitFor()
      console.log('Segundo mercado y bloqueo de integridad OK')
    }
    await p.close()
  }
  assert.deepEqual(errors,[])
} finally {
  await browser?.close()
  http.close()
}
