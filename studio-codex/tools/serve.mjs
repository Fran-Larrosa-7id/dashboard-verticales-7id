import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { build, root } from './export.mjs'

export const policy = "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
export function server(files, live=false) {
  const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.json':'application/json','.svg':'image/svg+xml'}
  return createServer((req,res)=>{
    let path = req.url.split('?')[0]
    if (path === '/' || path === '/innovacion') return res.writeHead(302,{Location:'/innovacion/'}).end()
    if (!path.startsWith('/innovacion/')) return res.writeHead(404).end()
    path = path.slice('/innovacion/'.length) || 'index.html'
    if (!files.has(path) || path.startsWith('.')) return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':types[extname(path)] || 'text/plain','Cache-Control':'private, no-store',
      'Referrer-Policy':'no-referrer','Content-Security-Policy':policy,'X-Content-Type-Options':'nosniff'})
    res.end(live && !path.endsWith('.json') ? readFileSync(join(root,'app',path)) : files.get(path))
  })
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] || 4173)
  server(build(),true).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/innovacion/'))
}
