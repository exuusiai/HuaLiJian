// 从组件源码构建可独立使用的三个离线页面。主应用在这些页面上接入共用状态和纸张样式。
import {buildSync,transformSync} from 'esbuild'
import {gunzipSync,gzipSync} from 'node:zlib'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {brushes} from './airpaint-studio/brushes.js'

const path=name=>fileURLToPath(new URL(name,import.meta.url))
const read=name=>readFileSync(path(name),'utf8')
const license=name=>readFileSync(new URL('../LICENSE',import.meta.resolve(name)),'utf8')
const safe=s=>s.replace(/<\/(script|style)\b/gi,'<\\/$1')
const inline=(id,text)=>'<script type="application/json" id="'+id+'">'+text+'</script>'
const image=name=>{
  const mime={svg:'svg+xml',png:'png',jpg:'jpeg',jpeg:'jpeg',webp:'webp',avif:'avif'}[name.split('.').pop().toLowerCase()]
  assert(mime,'不支持的头像格式 '+name)
  return 'data:image/'+mime+';base64,'+readFileSync(path(name)).toString('base64')
}
const settings={target:'es2022',charset:'utf8',minify:true,legalComments:'inline'}
const script=entry=>buildSync({...settings,entryPoints:[path(entry)],write:false,bundle:true,format:'iife',platform:'browser'}).outputFiles[0].text
const loader=entry=>'/*\n'+license('fflate')+'*/\n'+script(entry)
const output=resolve(process.env.MUSEUM_OUTPUT||path('../dist'),'components')
mkdirSync(output,{recursive:true})
buildSync({
  ...settings,entryPoints:[path('tools/preact-entry.mjs')],outfile:path('citrus-atelier-walk/preact.js'),
  bundle:true,format:'esm',banner:{js:'/*! Preact 10.29.8\n'+license('preact')+'*/'}
})
const boot=loader('tools/book-gallery-loader.js')
function pack(value){
  const coded=gzipSync(JSON.stringify(value),{level:9}).toString('base64')
  assert.deepEqual(JSON.parse(gunzipSync(Buffer.from(coded,'base64'))),value)
  return coded
}
function emit(title,page,parts,extra='',template=null){
  const data='<script type="text/plain" id="codePack">'+pack([parts,template])+'</script>'
  const html=page.replace('<body>','<body hidden>').replace('</body>',()=>extra+data+'<script>'+safe(boot)+'</script></body>')
  assert(!/<script[^>]*\ssrc=|<link[^>]*rel="stylesheet"|\/cdn-cgi\//i.test(html))
  assert(html.includes('id="codePack"'))
  for(const [tag,text] of parts)if(tag==='script')new Function(text)
  writeFileSync(resolve(output,title+'.html'),html)
}
function book(){
  const name='little-picturebook-studio',dir=name+'/'
  const parts=[]
  let page=read(dir+'index.html')
  const shell=page.replace(/(<script id="bookData"[^>]*>)[\s\S]*?<\/script>/,'$1null</script>')
  page=page.replace(/<link rel="stylesheet" href="([\w.-]+\.css)">|<script src="([\w.-]+\.js)"><\/script>/g,(_,css,js)=>{
    // 逐个编译，保留原版跨脚本共享的全局绑定和导出顺序。
    const code=transformSync(read(dir+(css||js)),{...settings,loader:css?'css':'js'}).code
    parts.push([css?'style':'script',safe(code)])
    return ''
  })
  assert.equal(parts.length,16)
  const original=page.match(/<script id="bookData"[^>]*>(.*?)<\/script>/s)
  const fragments=original[1].split(/(data:image\/[\w+.-]+;base64,[A-Za-z0-9+/=]+)/g)
  const gaps=fragments.filter((_,i)=>i%2===0),images=fragments.filter((_,i)=>i%2===1)
  assert.equal(gaps.map((part,i)=>part+(images[i]||'')).join(''),original[1])
  page=page.replace(original[0],()=>inline('bookShell','null')+inline('bookData',JSON.stringify(images)))
  emit('book',page,parts,'',{shell,gaps})
}
function gallery(){
  const name='citrus-atelier-walk',dir=name+'/'
  const imgs=(folder,count,start)=>Array.from({length:count},(_,i)=>image(dir+folder+'/'+(start+i)+'.webp'))
  const assets=inline('galleryAssets',JSON.stringify({drawings:imgs('drawings',14,0),artists:imgs('artists',18,1)}))
  const page=read(dir+'index.html').replace('favicon.svg',image(dir+'favicon.svg')).replace(/<link rel="stylesheet"[^>]+>/,'').replace(/<script type="module".*<\/script>/,'')
  const css=read(dir+'_next/static/css/index.BaC6lGnT.css').replaceAll('/tooth.svg',image(dir+'tooth.svg'))
  // 小型 SVG 图标随界面样式一并计入非素材大小。
  emit('gallery',page,[['style',css],['script',script(dir+'main.js')]],assets)
}
function air(){
  const boot=loader('tools/air-loader.js')
  const name='airpaint-studio',dir=name+'/'
  const portraits={}
  for(const [id,{avatar}] of Object.entries(brushes)){
    if(avatar)portraits[id]=image(dir+avatar)
  }
  const page=read(dir+'index.html').replaceAll('mark.svg',image(dir+'mark.svg')).replace(/<link rel="stylesheet"[^>]+>/,'').replace(/<script type="module".*<\/script>/,'')
  const worker=read(dir+'hand-worker.js')
  const sections=worker.split(/([A-Za-z0-9+/=]{400000,})/)
  const code=sections.filter((_,i)=>i%2===0),assets=sections.filter((_,i)=>i%2===1)
  assert.equal(assets.length,4)
  assert.equal(code.map((part,i)=>part+(assets[i]||'')).join(''),worker)
  const extra=inline('portraits',JSON.stringify(portraits))+inline('offlineVision',JSON.stringify(assets))+'<script id="workerCode" type="text/plain">'+pack(code)+'</script>'
  const parts=[['style',read(dir+'style.css')],['script',script(dir+'app.js')]]
  const data='<script type="text/plain" id="codePack">'+pack(parts)+'</script>'
  const html=page.replace('<body class="welcome">','<body hidden class="welcome">').replace('</body>',()=>extra+data+'<script>'+safe(boot)+'</script></body>')
  assert(!/<script[^>]*\ssrc=|<link[^>]*rel="stylesheet"|\/cdn-cgi\//i.test(html))
  assert(html.includes('id="codePack"') && html.includes('id="workerCode"'))
  new Function(parts[1][1])
  writeFileSync(resolve(output,'air.html'),html)
}
book()
gallery()
air()
