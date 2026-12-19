// 用同一份源文件生成独立 HTML 和本机服务的关卡模块。MUSEUM_OUTPUT 供 doctor 在空目录复建。
import {readFile,writeFile,realpath,mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve,extname,dirname,join} from 'node:path'
const dir=fileURLToPath(new URL('.',import.meta.url))
const out=process.env.MUSEUM_OUTPUT
const destination=resolve(out||resolve(dir,'../../dist'),'小小美术馆-Demo.html')
const modules=resolve(out||dir,'modules')
const types={'.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'}
async function file(name){
 const path=await realpath(resolve(dir,name))
 if(!path.startsWith(dir))throw Error('文件应在本项目内 '+name)
 return readFile(path)
}
const sources=[],ids=new Map()
function store(src){
 if(!ids.has(src)){ids.set(src,sources.length);sources.push(src)}
 return 'museumAsset('+ids.get(src)+')'
}
async function asset(name){
 return store('data:'+types[extname(name).toLowerCase()]+';base64,'+(await file(name)).toString('base64'))
}
// 大图只留一份原始编码。页面用短地址，首次用到再解码，不反复序列化底图或字体。
function museumAsset(i){
 const list=museumAsset.urls??=[]
 if(!list[i]){
   const tag=document.getElementById('media-'+i)
   const src=tag.textContent,p=src.indexOf(','),data=src.slice(p+1)
   const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),c=>c.charCodeAt(0))
   list[i]=URL.createObjectURL(new Blob([bytes],{type:src.slice(5,src.indexOf(';'))}))
   tag.remove()
 }
 return list[i]
}
const assetPattern=/['"](assets\/[^'"()\n]+?\.(?:woff2|png|jpg|jpeg|webp|svg|mp3|wav|ogg))['"]/gi
async function pack(entry){
 let html=String(await file(entry)).replace(/<link rel="preload"[^>]*>/g,'')
 for(const [tag,path] of [...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)]){
  const css=String(await file(join(dirname(entry),path)))
  let style='<style>'+css+'</style>'
  if(path==='paper.css'){
    const font=await asset('assets/title.woff2')
    const rules=JSON.stringify(css).replace('assets/title.woff2','"+'+font+'+"')
    style='<style id="museum-skin"></style><script>document.getElementById("museum-skin").textContent='+rules+'</script>'
  }
  html=html.replace(tag,()=>style)
 }
 for(const [tag,path] of [...html.matchAll(/<script src="([^"]+)"><\/script>/g)]){
  let code=String(await file(join(dirname(entry),path)))
  if(path==='starry/media.js'){
    const media=JSON.parse(code.slice(code.indexOf('={')+1).trim().replace(/;$/,''))
    code='window.StarryMedia={'+Object.entries(media).map(([key,src])=>'get '+key+'(){return '+store(src)+'}').join(',')+'}'
  }
  for(const [match,path] of [...code.matchAll(assetPattern)]){
    const ref=await asset(path)
    code=code.replaceAll(match,()=>ref)
  }
  html=html.replace(tag,()=>'<script>\n'+code.replaceAll(/<\/script/gi,'<\\/script')+'\n</script>')
 }
 return html
}
const night=JSON.stringify(await pack('starry/scene.html')).replaceAll('<','\\u003c')
await mkdir(modules,{recursive:true})
await writeFile(resolve(modules,'night.js'),'window.MuseumModules.night='+night+';\n')
const license=String(await file('assets/OFL.txt')).replaceAll('*/','')
let html=(await pack('index.html')).replace('<style>',()=>'<style>/* '+license+' */\n')
const data=(id,body)=>{
 if(body.includes('<'))throw Error('资源中含有意外标签 '+id)
 return '<script type="application/json" id="'+id+'">'+body+'</script>'
}
const contents=[]
for(const name of ['air','gallery','book','night']){
 const [js,extra]=String(await readFile(resolve(modules,name+'.js'))).trim().split('\n')
 const prefix='window.MuseumModules.'+name+'='
 if(!js.startsWith(prefix)||!js.endsWith(';'))throw Error('请重新构建 '+name)
 const json=js.slice(prefix.length,-1)
 if(!JSON.parse(json).toLowerCase().includes('<!doctype html>'))throw Error('模块数据有误 '+name)
 contents.push(data('module-'+name,json))
 if(extra)contents.push(data('payload-'+name,JSON.parse(extra.slice(extra.indexOf('=')+1,-1))))
}
const media=sources.map((src,i)=>data('media-'+i,src).replace('application/json','text/plain')).join('\n')
html=html.replace('</title>',()=>'</title>\n<script>'+museumAsset+'</script>\n'+media)
html=html.replace('<!--MODULES-->',()=>contents.join('\n'))
await writeFile(destination,html)
console.log('已生成',destination,(Buffer.byteLength(html)/1048576).toFixed(1)+' MB')
