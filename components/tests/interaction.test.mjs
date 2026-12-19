import {brushes} from '../airpaint-studio/brushes.js'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Motion, Shutter, project} from '../airpaint-studio/gesture.js'

// 直接运行工作副本里的处理函数，替身仅代替浏览器绘图和存储。
const read = name => readFileSync(new URL('../'+name,import.meta.url),'utf8')
function section(source,start,end) {
  const i=source.indexOf(start), j=source.indexOf(end,i)
  assert(i>=0 && j>i, '请更新测试中的函数定位 '+start)
  return source.slice(i,j)
}
const book=read('little-picturebook-studio/app.js')
const air=read('airpaint-studio/app.js')
const gallery=read('citrus-atelier-walk/_next/static/chunks/page-wkUQHVkE.js')
const event=type=>({type,pointerId:1,pointerType:'touch'})
function releaseBook(type,erase=false) {
  const stroke={eraser:erase}, prior={points:[[2,3]]}
  const ink={type:'ink',strokes:[prior,...(erase?[stroke]:[])]}
  const drag={id:1,stroke,back:{book:{pages:[{layers:[{type:'ink',strokes:[prior]}]}]}}}
  const run=new Function('drag','e','ink',`
    let writes=0,dirty=false,idx=0,book={pages:[{layers:[ink]}]},sel=null
    const page=()=>book.pages[0],inkCache=new Map(),Pieces={finish:()=>false}
    const select=()=>{},remember=()=>{},committed=()=>writes++,change=fn=>{fn();committed()}
    ${section(book,'function release(e)','art.onpointerdown=press')}
    release(e)
    return [writes,page().layers[0].strokes.length]
  `)
  return run(drag,event(type),ink)
}
function strokeAir(type) {
  const run=new Function('event','brushes',`
    const past=[],future=['redo'],tool='pen',sizes={pen:18},W=800,H=600,color='#f00'
    let current=null,pointerId=1,blockedUntil=0,paints=0
    const handlers={},paper={addEventListener:(key,f)=>handlers[key]=f},body={classList:{remove(){}}}
    const applyStroke=()=>{},paintAt=()=>{},repaint=()=>paints++,syncHistory=()=>{},finishGlide=()=>{},revealCanvas=()=>{}
    ${section(air,'function begin(p,mode,owner)','function latestClear()')}
    ${section(air,"for(const ev of ['pointerup'",'// Camera preview')}
    begin({x:2,y:3},'pen','direct')
    handlers[event.type](event)
    handlers.lostpointercapture({...event,type:'lostpointercapture'})
    return [past.length,future.length,current,paints]
  `)
  return run({...event(type),clientX:14,clientY:9},brushes)
}
function dragGallery(type) {
  const run=new Function('e',`
    const before={x:1},q={x:2},Ve={current:{id:1,before}}
    let pos=q,edits=0
    const te=v=>pos=v,nt=()=>edits++
    ${section(gallery,'function Dt(e) {','function Ot(e) {')}
    Dt(e)
    return [pos.x,edits,Ve.current]
  `)
  return run(event(type))
}
for(const cancel of ['pointercancel','lostpointercapture']){
  test('绘本 '+cancel+' 放弃半笔及临时擦除',()=>{
    for(const erase of [false,true])assert.deepEqual(releaseBook(cancel,erase),[0,1])
  })
  test('画室 '+cancel+' 不占撤销栈，原重做栈仍可用',()=>assert.deepEqual(strokeAir(cancel),[0,1,null,1]))
  test('画廊 '+cancel+' 恢复拖动前的位置',()=>assert.deepEqual(dragGallery(cancel),[1,0,null]))
}
test('正常抬笔仅提交一次',()=>{
  assert.deepEqual(releaseBook('pointerup'),[1,2])
  assert.deepEqual(releaseBook('pointerup',true),[1,2])
  assert.deepEqual(strokeAir('pointerup'),[1,0,null,0])
  assert.deepEqual(dragGallery('pointerup'),[2,1,null])
})
test('画廊本地模式不调用站点 API',async()=>{
  const getMode=new Function(`
    let requests=0,r="offline",i=false
    const document={documentElement:{hasAttribute:k=>k==='data-local-only'}}
    const fetch=async()=>{requests++;return {status:404}},n=()=>{}
    const Ht=async()=>({transaction:()=>({objectStore:()=>({openCursor:()=>{
      const c={result:null};queueMicrotask(()=>c.onsuccess());return c
    }})}),close(){}})
    ${section(gallery.slice(gallery.indexOf('function Kt(e, t, n) {')),'async function c() {','let l = c();')}
    return c().then(()=>[r,requests])
  `)
  assert.deepEqual(await getMode(),['local',0])
})
test('体感画笔镜像坐标与丢手停笔',()=>{
  assert.deepEqual(project([{x:0.25,y:0.5}],800,600,800,600),[{x:600,y:300}])
  const m=new Motion(), p=Array.from({length:21},(_,i)=>({x:i*4,y:i*3}))
  assert.equal(m.step('pen',p,0,600).state,'arming')
  assert.equal(m.step('pen',p,40,600).state,'draw')
  assert.equal(m.step('uncertain',null,80,600).state,'hold')
  assert.equal(m.step('uncertain',null,900,600).state,'lost')
})
test('点赞长按拍照防连拍',()=>{
  const s=new Shutter()
  for(const t of [0,500])assert(s.update('snap',t)<1)
  assert.equal(s.update('snap',1000),1)
  assert.equal(s.update('snap',2200),0)
})
