// 保留三个已验收 HTML 的资源、加载器和样式，只替换需要接入主程序的脚本。
// 改动作用于内存中的副本，原项目仍可单独试玩。源文件迭代时遇到不匹配会停止构建。
import {build,transform} from 'esbuild'
import {gzipSync,gunzipSync} from 'node:zlib'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve,dirname} from 'node:path'
import assert from 'node:assert/strict'
const here=fileURLToPath(new URL('.',import.meta.url))
const base=resolve(here,'../../../components'),target=process.env.MUSEUM_OUTPUT?resolve(process.env.MUSEUM_OUTPUT,'modules'):resolve(here,'../modules')
const packed=process.env.MUSEUM_OUTPUT?resolve(process.env.MUSEUM_OUTPUT,'components'):resolve(base,'../dist/components')
const read=(...path)=>readFile(resolve(...path),'utf8')
const settings={minify:true,legalComments:'inline',charset:'utf8',target:'es2022'}
const bundle=async args=>(await build({...settings,platform:'browser',format:'iife',bundle:true,write:false,...args})).outputFiles[0].text
const patch=(src,from,to)=>{
 const at=src.indexOf(from)
 assert.ok(at>=0 && src.indexOf(from,at+1)<0,'请更新接入位置 '+from)
 return src.slice(0,at)+to+src.slice(at+from.length)
}
async function emit(module,html,compose){
 const mark='<script type="text/plain" id="codePack">'
 const start=html.indexOf(mark)+mark.length, end=html.indexOf('</script>',start)
 assert.ok(start>mark.length && end>start)
 const data=JSON.parse(gunzipSync(Buffer.from(html.slice(start,end),'base64')))
 const parts=module==='air'?data:data[0]
 await compose(parts)
 for(const [tag,code] of parts)if(tag==='script')new Function(code)
 const packed=gzipSync(JSON.stringify(data),{level:9}).toString('base64')
 let output=html.slice(0,start)+packed+html.slice(end)
 // 图片库、范本和手势模型不进 srcdoc。需要时再从宿主读，避免把数 MB 的数据反复拼入内页。
 const slot={air:'offlineVision',book:'bookData',gallery:'galleryAssets'}[module]
 const tag='id="'+slot+'">', from=output.indexOf(tag)+tag.length, to=output.indexOf('</script>',from)
 assert.ok(from>tag.length&&to>from)
 let dataText=output.slice(from,to)
 output=output.slice(0,from)+'null'+output.slice(to)
 if(module==='gallery')dataText=JSON.stringify(JSON.parse(dataText).drawings)
 if(module==='book'){
   output=patch(output,'let r=M("bookData"),t=JSON.parse(r.textContent);M("bookShell").textContent=JSON.stringify(W.shell),r.textContent=W.gaps.map((n,e)=>n+(t[e]||"")).join("")',
     'M("bookShell").textContent=JSON.stringify(W.shell);window.readTemplate=()=>{const t=JSON.parse(window.frameElement.museum.payload());return JSON.parse(W.gaps.map((n,e)=>n+(t[e]||"")).join(""))}')
 }
 assert(!dataText.includes('<'))
 assert(!/<script[^>]*\ssrc=|<link[^>]*rel="stylesheet"/i.test(output))
 // 支持 file:// 源入口按需加载，以及单文件版的惰性读取。
 const payload=JSON.stringify(output).replaceAll('<','\\u003c')
 await writeFile(resolve(target,module+'.js'),'window.MuseumModules.'+module+'='+payload+';\nwindow.MuseumPayload.'+module+'='+JSON.stringify(dataText)+';\n')
 console.log('接入',module,(Buffer.byteLength(output)/1048576).toFixed(2),'MB')
}
await mkdir(target,{recursive:true})
await emit('air',await read(packed,'air.html'),async parts=>{
 const dir=resolve(base,'airpaint-studio')
 let code=await read(dir,'app.js')
 // 避免实时画线和撤销重放使用两套不同的画布抗锯齿，确保同一笔生成相同画面。
 code=patch(code,"ctx=paper.getContext('2d')","ctx=paper.getContext('2d',{willReadFrequently:true})")
 code=patch(code,'const sizes={erase:66}',(await read(here,'air-tools.js'))+'\nconst sizes={erase:66}')
 code=patch(code,'const markBrush=setupBrushes(brushNav,setTool)','const markBrush=museumBrushes(brushNav,setTool)')
 code=patch(code,'function syncTool(){','function syncTool(){\n  queueMuseumDraft()')
 code=patch(code,'function visionURL(){','function visionURL(){\n  if(!resourceURL&&embedded)embedded.textContent=window.frameElement.museum.payload()')
 code=patch(code,'  return resourceURL','  if(embedded)embedded.textContent=""\n  return resourceURL')
 code=patch(code,'if(!navigator.mediaDevices?.getUserMedia)', 'if(!window.frameElement.museum.openCamera)')
 code=patch(code,'const s=await navigator.mediaDevices.getUserMedia({video:', 'const s=await window.frameElement.museum.openCamera(')
 code=patch(code,'frameRate:{ideal:30}},audio:false})', 'frameRate:{ideal:30}})')
 code=patch(code,'function syncHistory(){','function syncHistory(){\n  queueMuseumDraft()')
 code=patch(code,'function capture(){\n  end()', 'function capture(){\n  end();checkpoint=null;repaint()')
 code=patch(code,"const link=downloadLink('作品')","const link=downloadLink('作品')\n  connectSave(output,()=>choice)")
 code=patch(code,"else{c.fillStyle='#141416';c.fillRect(0,0,w,h)}","else{c.fillStyle=museumColor();c.fillRect(0,0,w,h)}")
 code=patch(code,"let choice=camera?'photo':'dark'","let choice=camera?'photo':body.classList.contains('night')?'dark':'white'")
 code+='\n'+await read(here,'air.js')
 const script=parts.find(v=>v[0]==='script')
 script[1]=await bundle({stdin:{contents:code,sourcefile:'app.js',resolveDir:dir,loader:'js'}})
 parts.find(v=>v[0]==='style')[1]+='\n'+await read(here,'air.css')
})
await emit('gallery',await read(packed,'gallery.html'),async parts=>{
 const gallery=resolve(base,'citrus-atelier-walk')
 const plugin={name:'museum-gallery',setup(b){
   b.onLoad({filter:/\/page-[^/]+\.js$/},async({path})=>{
    let source=await read(path)
    source=patch(source,'const galleryArt = bundle ? JSON.parse(bundle.textContent) : null;',
      'const galleryArt = window.frameElement.museum.galleryArt()')
    // 展厅的再创作有自己的点评和画风入口，必须同样受主程序通关回执控制。
    source=patch(source,'function Xt({ session: e }) {',`function Xt({ session: e }) {
      const available = new Set(window.frameElement.museum.reviewers)
      const canReview = !!available.size`)
    source=patch(source,'[m, R] = useState(0),','[m, R] = useState(canReview ? 0 : 1),')
    source=patch(source,'s ? Xe(f, a, s) :','available.has(f) && s ? Xe(f, a, s) :')
    source=patch(source,'"data-artist": n + 1,','"data-artist": n + 1, disabled: !available.has(n + 1),')
    source=patch(source,'"aria-pressed": f === n + 1,','"aria-pressed": available.has(n + 1) && f === n + 1,')
    source=patch(source,'onClick: () => p(n + 1),','onClick: () => available.has(n + 1) && p(n + 1),')
    source=patch(source,'f === n + 1 &&','available.has(n + 1) && f === n + 1 &&')
    source=patch(source,'jsxs(`div`, {\n                    className: `response`,',
     'available.has(f) ? jsxs(`div`, {\n                    className: `response`,')
    source=patch(source,'                  }),\n                ],\n              })\n            : jsxs(`div`, {\n                className: `library`,',
     '                  }) : jsx(`p`, {className: `locked-review`, children: `完成《星月夜》鉴赏后，可以请梵高看画。`}),\n                ],\n              })\n            : jsxs(`div`, {\n                className: `library`,')
    source=patch(source,'  async function ot() {','  async function ot() {\n    if (!available.has(f)) return;')
    source=patch(source,'return ((e <= 6 ? se : e <= 12 ? ce : Te)(e, t, r), n);',
     'if(e!==7) throw Error("暂未开放"); return (ce(7, t, r), n);')
    source=patch(source,'  let ee = Kt(i, L, N);','  let ee = Kt(i, L, N);\n'+await read(here,'gallery.js'))
    source=patch(source,'  function pt() {\n    if (!s) return;',`  useLayoutEffect(()=>{
      if(!s) return
      const api=window.museumGallery
      if(!api)return
      api.current=()=>ft().toDataURL('image/png')
      api.edit(true)
      return ()=>{api.current=null;api.edit(false)}
    })
  function pt() {
    if (!s) return;`)
    return {contents:source,loader:'js',resolveDir:dirname(path)}
   })
 }}
 parts.find(v=>v[0]==='script')[1]=await bundle({entryPoints:[resolve(gallery,'main.js')],plugins:[plugin]})
})
await emit('book',await read(packed,'book.html'),async parts=>{
 const script=parts.find(v=>v[0]==='script'&&v[1].includes('little-drawing-books:recent'))
 assert(script)
 // 导出时保留组件原始脚本，独立绘本不读宿主的存档和接入代码。
 const original=script[1]
 let code=await read(base,'little-picturebook-studio/app.js')
 code=patch(code,'if(resumeStudio&&book.cutouts)shelf.push','if(museumHost)embedded??=window.readTemplate(); if((resumeStudio&&book.cutouts)||museumHost)shelf.push')
 code=patch(code,'if(resumeStudio){const recent=', 'if(museumHost)return await museumBook();\n if(resumeStudio){const recent=')
 code=patch(code,'book=b||embedded||album();if(embedded&&!b)',"book=b||(museumHost?await museumBook():embedded)||album();if(embedded&&!b&&!museumHost)")
 code=patch(code,'ready=true;updateUI();render();requestAnimationFrame(tick);','ready=true;updateUI();render();requestAnimationFrame(tick);\n if(museumHost) connectBook();')
 code=patch(code,'if(!b)return; b.format=2;', 'if(!b)return; if(museumHost&&b===book)museumHost.rememberBook(b.id,idx); b.format=2;')
 code=patch(code,'idx=n;clock=0;updateUI();render();after.getContext', 'idx=n;museumHost?.rememberBook(book.id,idx);clock=0;updateUI();render();after.getContext')
 code=patch(code,'async function init(){',(await read(here,'book.js'))+'\nasync function init(){')
 const edit=(await transform(code,{...settings,loader:'js'})).code
 script[1]=edit+'\n;document.currentScript.textContent='+JSON.stringify(original)
})

