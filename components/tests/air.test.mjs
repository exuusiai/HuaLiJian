import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {paintStarry,renderStarry} from '../airpaint-studio/starry.js'
import {brushes} from '../airpaint-studio/brushes.js'
import {classify,project,Motion,Shutter} from '../airpaint-studio/gesture.js'

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8')
const digest=canvas=>createHash('sha256').update(canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data).digest('hex')
const moon='#fff2b2',lake='#91ddf8'
const wave=Array.from({length:101},(_,k)=>[45+5*k,170+70*Math.sin(k*.07)])
const line=[[60,156],[540,180]]
// 基准由附件「画信」的 smooth + windStroke 在 600×360 画布生成，r=17。
// 固定 macOS arm64 和 Canvas 0.1.80，其他平台栅格化可能存在差异。
const cases=[
 ['点星',moon,[[270,175]],'e43654914dfaa2ddac651d314c9d7782b25609ce53c92b724d14cbf37f4b9ab4'],
 ['短笔曲线',moon,wave,'e20dae32977c279b0315a8b4fea12d62c9b5c6259cad37f2cc104fd06d6655a0'],
 ['短笔直线',lake,line,'9b32388f37904d376885b14b6bf65eac9aff45ff5e1e7325595f508a67ccca9b'],
]
for(const [title,color,path,expected] of cases){
  test('原笔触 · '+title,{skip:process.platform!=='darwin'||process.arch!=='arm64'},()=>{
    const c=createCanvas(600,360)
    paintStarry(c.getContext('2d'),path,color,42)
    assert.equal(digest(c),expected)
  })
}
test('极细和极粗的星夜笔刷均可落笔，且能恢复橡皮擦的合成状态',()=>{
  const c=createCanvas(600,360),ctx=c.getContext('2d'),empty=digest(c)
  ctx.globalCompositeOperation='destination-out'
  const outputs=new Set([empty])
  for(const width of [2,80])for(const color of [moon,lake]){
    ctx.clearRect(0,0,600,360)
    paintStarry(ctx,wave,color,width)
    assert.equal(ctx.globalCompositeOperation,'destination-out')
    outputs.add(digest(c))
  }
  assert.equal(outputs.size,5)
})

// 复用画室实际的输入和历史逻辑，替换 DOM、摄像头与动画计时器。
const app=read('airpaint-studio/app.js')
const original=JSON.parse(read('tests/air-baseline.json'))
test('笔刷在左上角独立展示，保留原首页内容、色盘、默认选项和手势模块',()=>{
  const page=read('airpaint-studio/index.html')
  const header=page.match(/<header>([\s\S]*?)<\/header>/)[1]
  assert(header.includes('id="brushes"')&&header.includes('id="brushList"'))
  const nav=header.match(/<nav id="brushes"[\s\S]*?<\/nav>/)[0]
  assert.equal(nav.replace(/<[^>]*>/g,'').trim(),'')
  assert.deepEqual(Object.values(brushes).slice(0,2).map(b=>b.name),['普通画笔','特殊笔刷'])
  assert.equal(brushes.starry.render,renderStarry)
  assert(!header.includes('空中画室'))
  assert(page.includes('id="tip" role="tooltip"'))
  assert(page.match(/<nav class="dock"[\s\S]*?<\/nav>/)[0].includes('id="palette"'))
  assert.equal(page.match(/<section id="intro"[\s\S]*?<\/section>/)[0],
    original.intro)
  for(const [id,b] of Object.entries(brushes)){
    assert(b.name && b.size>=2 && b.size<=80)
    if(id!=='pen')assert.equal(typeof b.render,'function')
  }
  for(const name of ['mark.svg','gesture.js','hand-worker.js']){
    assert.equal(createHash('sha256').update(read('airpaint-studio/'+name)).digest('hex'),original.files[name],name)
  }
  const defaults=source=>source.match(/^const swatches=.*\nlet W=.*/m)[0]
  assert.equal(defaults(app),original.defaults)
})
function section(a,b){
  const start=app.indexOf(a),end=app.indexOf(b,start)
  assert(start>=0&&end>start,a)
  return app.slice(start,end)
}
function studio(){
  const paper=createCanvas(600,360)
  const skip=()=>{}
  const context={
    paper, ctx:paper.getContext('2d'), W:600,H:360, brushes, classify,project,tips:{hand:skip},
    motion:new Motion(),shutter:new Shutter(),feed:{videoWidth:600,videoHeight:360},
    document:{createElement:()=>createCanvas(1,1)}, body:{classList:{remove:skip}},
    $:()=>({classList:{toggle:skip}}),dlg:{}, hud:{clearRect:skip},status:skip,
    revealCanvas:skip,preview:{draw:skip,clear:skip},syncTool:skip,skeleton:skip,dot:skip,drawCursor:skip,
    requestAnimationFrame:skip,cancelAnimationFrame:skip,performance:{now:()=>0},
    blockedUntil:0,paused:false,live:true,pointerId:null,counting:false,hover:null,
    current:null,past:[],future:[],tool:'pen',brush:'pen',color:moon
  }
  vm.runInNewContext([
    section('const sizes=','let brush='),
    section('function setTool(', 'for(const [label,c]'),
    section('function applyStroke(s)',"$('undo').onclick"),
    section('let glide=null','function drawCursor('),
    section('function followInk(','// A video may receive')
  ].join('\n'),context)
  context.draw=(mode,color,path)=>{
    context.color=color
    const [[x,y],...rest]=path
    context.begin({x,y},mode,'direct')
    for(const [x,y] of rest)context.move({x,y})
    context.end('direct')
  }
  return context
}
test('混合笔刷、橡皮擦、跨历史底图撤销重做与分支重绘',()=>{
  const s=studio(),snapshots=[digest(s.paper)]
  for(let i=0;i<19;i++){
    const y=20+16*i
    s.draw(i%5===4?'erase':i%2?'starry':'pen',i%2?lake:moon,[[25,y],[270,y+20],[530,y]])
    snapshots.push(digest(s.paper))
    assert.notEqual(snapshots.at(-1),snapshots.at(-2))
  }
  for(let i=18;i>=0;i--){s.historyChange(false);assert.equal(digest(s.paper),snapshots[i])}
  for(let i=1;i<=19;i++){s.historyChange(true);assert.equal(digest(s.paper),snapshots[i])}
  s.historyChange(false)
  s.draw('starry',lake,[[300,140]])
  assert.equal(s.future.length,0)
  const branch=digest(s.paper)
  s.past.push({clear:true});s.repaint()
  assert.equal(digest(s.paper),snapshots[0])
  s.historyChange(false)
  assert.equal(digest(s.paper),branch)
})
test('普通画笔与梵高笔刷各自保留粗细，切换颜色不会切换笔刷',()=>{
  const s=studio()
  s.setColor(lake)
  assert.equal(s.tool,'pen')
  s.setTool('starry')
  s.setColor('#217399',true)
  assert.equal(s.tool,'starry')
  assert.equal(s.color,'#217399')
  s.setTool('erase')
  s.setColor(moon)
  assert.equal(s.tool,'starry')
  for(const [mode,width] of [['starry',42],['pen',18],['erase',66]]){
    s.setTool(mode)
    s.begin({x:10,y:10},s.tool,'direct')
    s.end('direct')
    assert.equal(s.past.at(-1).width*360,width)
    assert.equal(s.color,moon)
  }
})
test('张开手掌可在左上选笔，移到底部换色后保留笔刷',()=>{
  const s=studio()
  const region=(left,top,width,height)=>()=>({left,top,width,height,right:left+width,bottom:top+height})
  const bar=(top,action)=>{
    const button={getBoundingClientRect:region(45,top,42,42),click:action,getAttribute:()=>''}
    const parent={getBoundingClientRect:region(20,top,150,42),querySelectorAll:()=>[button]}
    button.parentElement=parent
    return parent
  }
  s.brushNav=bar(20,()=>s.setTool('starry'))
  s.brushList=s.brushNav
  s.dock=bar(290,()=>s.setColor(lake))
  s.hud=s.ctx
  vm.runInNewContext(section('function inside(','// Only an open palm'),s)
  assert(s.onBar({x:66,y:41},0))
  assert.equal(s.tool,'pen')
  s.onBar({x:66,y:41},700)
  assert.equal(s.tool,'starry')
  assert.equal(s.onBar({x:66,y:150},800),false)
  s.onBar({x:66,y:311},900)
  s.onBar({x:66,y:311},1600)
  assert.equal(s.color,lake)
  assert.equal(s.tool,'starry')
})
test('模拟 21 个手部关键点，实际分类、跟踪及梵高笔刷落笔',()=>{
  const s=studio()
  s.setTool('starry')
  s.color=lake
  for(let k=0;k<10;k++){
    const pts=Array.from({length:21},()=>({x:.7-.035*k,y:.76}))
    pts[5].x-=.06;pts[17].x+=.06
    for(const i of [5,9,13,17])pts[i].y=.6
    pts[6].y=.52;pts[8].y=.36+.035*Math.sin(k)
    s.readPose(pts,50*k)
  }
  s.readPose(null,1200)
  assert.equal(s.past.length,1)
  const stroke=s.past[0]
  assert.equal(stroke.owner,'hand')
  assert.equal(stroke.tool,'starry')
  assert.equal(stroke.color,lake)
  assert(stroke.points.length>3)
  const check=createCanvas(600,360)
  assert.notEqual(digest(check),digest(s.paper))
  renderStarry(check.getContext('2d'),stroke,600,360)
  assert.equal(digest(check),digest(s.paper))
})
// 真实生成 PNG 并解码，模拟浏览器保存、缩略图和下载链接。
function exportStudio(){
  const s=studio(),skip=()=>{},revocations=[]
  const elements={
    options:{children:[],appendChild(b){this.children.push(b)}},
    actions:{append(el){elements.download=el}},
    lastThumb:{removeAttribute(){this.src=''}},
    snap:{setAttribute(name,value){this[name]=value}},
    receipt:{hidden:true},flash:{},exportArea:{append(el){elements.preview=el}}
  }
  const files=new Map()
  Object.assign(s,{
    live:false,ratio:1,pressed:skip,resetHand:skip,note:skip,clearTimeout:skip,atob,Blob,Shutter,
    setTimeout(cb){revocations.push(cb)},
    URL:{
      createObjectURL(blob){
        const key='blob:local/'+files.size
        files.set(key,blob)
        return key
      },
      revokeObjectURL(key){files.delete(key)}
    },
    modal(){elements.options.children=[];elements.preview={style:{}}},
    $:id=>elements[id]??={}
  })
  s.document.createElement=tag=>tag==='canvas'?createCanvas(1,1):{style:{},dataset:{}}
  vm.runInNewContext([
    section('let counting=false','function drawCamera('),
    section('snap.onclick=e=>',"$('save').onclick")
  ].join('\n'),s)
  async function decode(key){
    const blob=files.get(key)
    assert.equal(blob.type,'image/png')
    const png=await loadImage(Buffer.from(await blob.arrayBuffer()))
    const ctx=createCanvas(600,360).getContext('2d')
    ctx.drawImage(png,0,0,600,360)
    return (x,y)=>Array.from(ctx.getImageData(x,y,1,1).data)
  }
  return {s,elements,files,decode,expire:()=>revocations.splice(0).forEach(cb=>cb())}
}
test('连续三次截图、预览重复下载、旧链接延迟回收和移除缩略图',async()=>{
  const {s,elements:e,files,decode,expire}=exportStudio()
  let prevented=false
  e.snap.onclick({preventDefault(){prevented=true}})
  assert(prevented)
  const names=new Set(),urls=[]
  for(let i=0;i<3;i++){
    s.draw('pen',i%2?lake:moon,[[100+i*100,100]])
    e.snap.onclick({preventDefault(){assert.fail('有效截图应触发原生下载')}})
    urls.push(e.snap.href)
    names.add(e.snap.download)
    assert.equal(e.lastThumb.src,e.snap.href)
    e.lastShot.onclick()
    for(let n=0;n<2;n++){
      e.download.onclick()
      names.add(e.download.download)
      assert.equal(e.download.href,e.snap.href)
      assert.equal(e.preview.src,e.snap.href)
    }
  }
  assert.equal(names.size,9)
  assert.equal(new Set(urls).size,3)
  for(const [i,url] of urls.entries()){
    const pixel=await decode(url)
    assert.equal(pixel(100+i*100,100)[0],i%2?145:255)
    assert.deepEqual(pixel(200+i*100,100),[20,20,22,255])
  }
  expire()
  assert.equal(files.size,1)
  assert(files.has(e.lastThumb.src))
  e.dismissShot.onclick()
  expire()
  assert(e.receipt.hidden)
  assert.equal(files.size,0)
})
test('保存作品的链接跟随底色，透明 PNG 仅保留未撤销的笔迹',async()=>{
  const {s,elements:e,decode}=exportStudio()
  async function pixels(kind){
    const b=e.options.children.find(b=>b.dataset.kind===kind)
    b.onclick()
    assert.equal(e.preview.src,e.download.href)
    return decode(e.download.href)
  }
  s.draw('starry',moon,[[80,100]])
  s.draw('pen',lake,[[110,220],[490,220]])
  s.capture()
  assert.deepEqual((await pixels('white'))(0,0),[255,255,255,255])
  const alpha=await pixels('alpha')
  assert.equal(alpha(0,0)[3],0)
  assert.equal(alpha(80,100)[3],255)
  assert.equal(alpha(300,220)[3],255)
  s.historyChange(false)
  s.capture()
  const undo=await pixels('alpha')
  assert.equal(undo(80,100)[3],255)
  assert.equal(undo(300,220)[3],0)
})
test('单文件离线启动，样式与脚本可解包，手势模型和程序可无损复原',()=>{
  const html=read('../dist/components/air.html'),ids={},parts=[]
  let loader
  for(const [,attrs,payload] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
    const id=attrs.match(/\bid="([^"]+)"/)?.[1]
    if(id)ids[id]={textContent:payload,remove(){}}
    else loader=payload
  }
  const document={head:{appendChild:x=>parts.push(x)},body:{appendChild:x=>parts.push(x)},getElementById:id=>ids[id],currentScript:{remove(){}},createElement:tag=>({tag})}
  vm.runInNewContext(loader,{document,TextDecoder,TextEncoder,atob,Uint8Array})
  assert.equal(document.body.hidden,false)
  assert.deepEqual(parts.map(p=>p.tag),['style','script'])
  assert(parts[0].textContent===read('airpaint-studio/style.css'))
  new vm.Script(parts[1].textContent)
  assert(ids.offlineVision.source()===read('airpaint-studio/hand-worker.js'))
})
