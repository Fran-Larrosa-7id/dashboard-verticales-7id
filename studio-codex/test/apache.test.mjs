import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, writeFileSync, mkdirSync, mkdtempDisposableSync } from 'node:fs'
import { join } from 'node:path'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { setTimeout as delay } from 'node:timers/promises'
import { randomBytes, createHash } from 'node:crypto'
import { root,forUpload } from '../tools/export.mjs'

const apache=process.env.APACHE_HOME || 'C:/xampp/apache'
const binary=join(apache,'bin/httpd.exe')
const rules=readFileSync(join(root,'app/.htaccess'))
const sample=new Map([['.htaccess',rules],['index.html','Ejemplo'],['catalog.json','{}'],['data/0.json','{"demo":true}']])
test('Solo el paquete inicial incluye reglas de acceso',()=>{
  assert.deepEqual(forUpload(sample,'inicial'),sample)
  assert.deepEqual([...forUpload(sample,'actualizar').keys()],['index.html','catalog.json','data/0.json'])
  assert.throws(()=>forUpload(sample,'otra'))
})

test('Apache aislado en loopback con documentos sintéticos y autenticación temporal',
  {skip:!existsSync(binary) && 'No hay Apache de Windows disponible'},async t=>{
  const temp=mkdtempDisposableSync(join(root,'test','apache-'))
  const site=join(temp.path,'web','innovacion')
  const path=s=>s.replaceAll('\\','/')
  const write=(name,data)=>writeFileSync(join(temp.path,name),data)
  const deploy=mode=>{
    for (const [file,data] of forUpload(sample,mode)) writeFileSync(join(site,file),data)
  }
  let child
  try {
    mkdirSync(join(site,'data'),{recursive:true})
    mkdirSync(join(temp.path,'logs'))
    deploy('inicial')
    const listener=createServer().listen(0,'127.0.0.1')
    await once(listener,'listening')
    const {port}=listener.address()
    await new Promise(done=>listener.close(done))
    const modules=['authn_core','authn_file','authz_core','authz_user','auth_basic','dir','headers','mime']
    write('mime.types','text/html html\napplication/json json\n')
    write('test.conf',`
ServerName localhost
Listen 127.0.0.1:${port}
${modules.map(n=>`LoadModule ${n}_module "${path(join(apache,'modules','mod_'+n+'.so'))}"`).join('\n')}
TypesConfig mime.types
ErrorLog logs/error.log
PidFile logs/test.pid
DocumentRoot "web"
<Directory />
  AllowOverride None
  Require all denied
</Directory>
<Directory "${path(join(temp.path,'web'))}">
  AllowOverride All
  Require all granted
</Directory>
`)
    child=spawn(binary,['-X','-d',path(temp.path),'-f','test.conf'],{cwd:temp.path,windowsHide:true,stdio:'pipe'})
    let startup=''
    child.stderr.on('data',chunk=>{startup+=chunk})
    const url='http://127.0.0.1:'+port+'/innovacion/'
    for(let step=0;step<80;step++){
      if(child.exitCode!==null) throw Error('No inició Apache de prueba. '+startup.slice(-500))
      try{await fetch(url);break}catch{await delay(100)}
    }
    const paths=['','index.html','catalog.json','data/0.json']
    async function verify(expected,headers={}) {
      for(const file of paths) {
        const r=await fetch(url+file,{headers,redirect:'manual'})
        assert.equal(r.status,expected,file || '/innovacion/')
        if(expected===401) assert.match(r.headers.get('www-authenticate'),/^Basic /i)
        if(expected===200) assert.match(r.headers.get('cache-control'),/no-store/)
        await r.text()
      }
    }
    await verify(403)
    t.diagnostic('Paquete inicial: 403 en la carpeta, el HTML y los dos JSON')
    // Únicamente para esta prueba efímera. No se empaqueta ni se usa una cuenta del hosting.
    const value=randomBytes(32).toString('hex')
    write('mock-users','demo:{SHA}'+createHash('sha1').update(value).digest('base64')+'\n')
    const protectedRules=rules.toString().replace('Require all denied',`AuthType Basic
AuthName "Prueba local"
AuthUserFile "${path(join(temp.path,'mock-users'))}"
Require valid-user`)
    writeFileSync(join(site,'.htaccess'),protectedRules)
    deploy('actualizar')
    assert.equal(readFileSync(join(site,'.htaccess'),'utf8'),protectedRules)
    await verify(401)
    await verify(200,{Authorization:'Basic '+Buffer.from('demo:'+value).toString('base64')})
    t.diagnostic('Tras actualizar: 401 anónimo y 200 autorizado en las cuatro rutas')
  } finally {
    if(child && child.exitCode===null){const exit=once(child,'exit');child.kill();await exit}
    temp.remove()
  }
})
