import {classify,project,bones,Motion,Shutter} from './gesture.js?v=3'
import {brushes,createPreview} from './brushes.js'
import {setupBrushes,setupTips} from './controls.js'

const $=id=>document.getElementById(id)
const body=document.body,paper=$('paper'),ctx=paper.getContext('2d'),overlay=$('overlay'),hud=overlay.getContext('2d')
const feed=$('feed'),dlg=$('dialog'),dock=document.querySelector('.dock')
const icon=id=>'<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>'
const pressed=(el,value)=>el.setAttribute('aria-pressed',String(value))
const changeIcon=(el,id,title)=>{el.querySelector('use').setAttribute('href','#i-'+id);el.dataset.tip=title;el.setAttribute('aria-label',title)}
const motion=new Motion()
const swatches=[['橘子橙','#ff782f'],['珊瑚红','#ff525e'],['柠檬黄','#ffda45'],['青草绿','#80dc56'],['天空蓝','#48cff4'],['海洋蓝','#4f86ff'],['葡萄紫','#a285ff'],['樱花粉','#ff91c6'],['白色','#ffffff']]
let W=0,H=0,ratio=1,tool='pen',color=swatches[0][1],custom=false
const sizes={erase:66}
for(const [id,spec] of Object.entries(brushes))sizes[id]=spec.size
let brush='pen'
const preview=createPreview(paper,overlay)
const brushNav=$('brushes'),brushList=$('brushList')
const markBrush=setupBrushes(brushNav,setTool)
const tips=setupTips($('tip'))
let past=[],future=[],current=null,pointerId=null,toastTimer
let stream=null,tracker=null,loader=null,live=false,paused=false,loading=false,attempt=0,frame=0,skel=true,showFeed=true
let lastFrameTime=-1,lastSample=0,blockedUntil=0,hover=null
const enter=()=>body.classList.remove('welcome')
const inIntro=()=>body.classList.contains('welcome')
function note(message,ms=2100){
  clearTimeout(toastTimer)
  $('toast').textContent=message
  $('toast').classList.add('show')
  toastTimer=setTimeout(()=>$('toast').classList.remove('show'),ms)
}
function status(message,c='#ffbd56'){
  if($('status').lastElementChild.textContent!==message)$('status').lastElementChild.textContent=message
  $('status').style.setProperty('--signal',c)
}
function modal(name,bodyHTML,actions,onClose){
  tips.hide()
  cancelCountdown()
  if(dlg.open)hideDialog(false)
  end();resetHand();body.classList.remove('pointing')
  $('dialogTitle').textContent=name;$('details').innerHTML=bodyHTML
  $('actions').replaceChildren()
  for(const [label,fn,style='primary'] of actions){
    const button=document.createElement('button')
    button.type='button';button.className=style;button.textContent=label
    button.onclick=()=>{hideDialog(false);fn?.()}
    $('actions').append(button)
  }
  dlg._cancel=onClose;dlg.showModal()
}
function hideDialog(cancel=true){
  if(!dlg.open)return
  tips.hide()
  const cb=dlg._cancel;dlg._cancel=null;dlg.close()
  if($('exportArea'))retirePNG($('preview')?.src)
  $('details').replaceChildren();$('actions').replaceChildren()
  if(cancel)cb?.()
  blockedUntil=performance.now()+380;resetHand()
}
$('close').onclick=()=>hideDialog()
dlg.oncancel=e=>{e.preventDefault();hideDialog()}
dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)hideDialog()}})
function guide(){
  const row=(i,h,p)=>'<div class="guide">'+icon(i)+'<div><b>'+h+'</b>'+p+'</div></div>'
  modal('手势指南',
    row('point','伸出食指 · 画画','收起其余手指，让食指尖带着颜色移动。')+
    row('peace','伸出食指和中指 · 擦除','用两根手指的中间位置擦掉笔迹。')+
    row('fist','握拳或张开手 · 停笔','移动到想画的位置，再伸出食指。')+
    row('thumb','竖起拇指 · 截图保存','收起其他四指，保持点赞约 1 秒。倒数 3 秒后自动截图，期间可放下手。')+
    '<p class="small">画线可以直接穿过工具栏。张开手掌，用食指尖对准左上角的笔刷或工具栏里的颜色，停留片刻即可选择。点击右上角「截图」或按 S 可立即拍摄。</p><p class="small">截图会保留画面和笔迹，隐藏相机背景后只保存画作。识别与截图均在本机完成。</p>',
    live||!inIntro()?[['知道了']]:[['知道了',null,'alternate'],['开启摄像头',startCamera]])
}
$('help').onclick=guide

// Store points as fractions of the drawing surface, independent of screen density.
function resize(){
  checkpoint=null
  end()
  const rect=paper.getBoundingClientRect()
  W=rect.width;H=rect.height
  if(!W||!H)return
  ratio=Math.min(2.5,Math.max(1,window.devicePixelRatio||1),Math.sqrt(12000000/(W*H)))
  for(const c of [paper,overlay]){
    const density=c===overlay?Math.min(1.4,ratio):ratio
    c.width=Math.round(W*density);c.height=Math.round(H*density)
    c.getContext('2d').setTransform(c.width/W,0,0,c.height/H,0,0)
  }
  resetHand();repaint()
}
function applyStroke(s){
  ctx.fillStyle=ctx.strokeStyle=s.color;ctx.lineCap='round';ctx.lineJoin='round'
  ctx.globalCompositeOperation=s.tool==='erase'?'destination-out':'source-over'
  ctx.lineWidth=s.width*Math.min(W,H)
}
function paintAt(s,i,tail=false){
  const pts=s.points,p=pts[i],x=p.x*W,y=p.y*H
  ctx.beginPath()
  if(!i){
    ctx.arc(x,y,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();return
  }
  const a=pts[i-1],ax=a.x*W,ay=a.y*H
  if(tail){ctx.moveTo((ax+x)/2,(ay+y)/2);ctx.lineTo(x,y)}
  else{
    const b=pts[i-2]||a
    ctx.moveTo((ax+b.x*W)/2,(ay+b.y*H)/2)
    ctx.quadraticCurveTo(ax,ay,(ax+x)/2,(ay+y)/2)
  }
  ctx.stroke()
}
function begin(p,mode,owner){
  end()
  if(mode==='erase'&&!hasArt())return
  // 第 17、33…笔之前留住当前画面。正好停在整组末尾时仍能使用前一组。
  if(past.length && past.length%16===0 && past.length-latestClear()>16)saveCheckpoint(past.length)
  current={tool:mode,color,width:sizes[mode]/Math.min(W,H),owner,points:[{x:p.x/W,y:p.y/H}]}
  if(brushes[mode]?.render)return preview.draw(current,W,H)
  applyStroke(current);paintAt(current,0)
}
function move(p){
  if(!current)return
  const pts=current.points,prev=pts.at(-1)
  const textured=brushes[current.tool]?.render
  if(Math.hypot(p.x-prev.x*W,p.y-prev.y*H)<(textured?Math.max(.6,sizes[current.tool]/14):.6))return
  pts.push({x:p.x/W,y:p.y/H})
  if(textured)return preview.draw(current,W,H)
  paintAt(current,pts.length-1)
}
function end(owner){
  if(!owner||owner==='hand'){finishGlide();revealCanvas(null)}
  if(!current||(owner&&current.owner!==owner))return
  const render=brushes[current.tool]?.render
  if(render){preview.clear();render(ctx,current,W,H)}
  else if(current.points.length>1)paintAt(current,current.points.length-1,true)
  future.length=0;past.push(current);current=null;syncHistory()
}
function latestClear(){return past.findLastIndex?past.findLastIndex(s=>s.clear):past.map(s=>s.clear).lastIndexOf(true)}
function hasArt(){return past.length>0&&!past.at(-1).clear}
function syncHistory(){
  $('undo').disabled=!past.length;$('redo').disabled=!future.length;$('clear').disabled=!hasArt()
}
// 仅保留一张最近的历史底图。分支、清空、尺寸变化后必须能退回完整重放。
let checkpoint=null
function saveCheckpoint(end){
  if(paper.width*paper.height>6000000 || !paper.width || !paper.height)return
  const canvas=checkpoint?.canvas||document.createElement('canvas')
  if(canvas.width!==paper.width)canvas.width=paper.width
  if(canvas.height!==paper.height)canvas.height=paper.height
  const layer=canvas.getContext('2d')
  if(!layer){checkpoint=null;return}
  layer.clearRect(0,0,canvas.width,canvas.height)
  layer.drawImage(paper,0,0)
  checkpoint={canvas,end,tail:past[end-1],width:W,height:H}
}
function replay(s){
  const render=brushes[s.tool]?.render
  if(render)return render(ctx,s,W,H)
  applyStroke(s)
  for(let j=0;j<s.points.length;j++)paintAt(s,j)
  if(s.points.length>1)paintAt(s,s.points.length-1,true)
}
function repaint(){
  ctx.clearRect(0,0,W,H)
  const first=latestClear()+1, saved=checkpoint
  let from=first
  if(saved && saved.end>first && past[saved.end-1]===saved.tail &&
     saved.width===W && saved.height===H && saved.canvas.width===paper.width && saved.canvas.height===paper.height){
    ctx.save()
    ctx.setTransform(1,0,0,1,0,0)
    ctx.globalCompositeOperation='source-over'
    ctx.drawImage(saved.canvas,0,0)
    ctx.restore()
    from=saved.end
  }else checkpoint=null
  // 加载历史、跨过底图或调整尺寸后，在必要的重放中顺手重建一次。
  const end=past.length-12
  if(end-from>=12 && paper.width*paper.height<=6000000){
    for(;from<end;from++)replay(past[from])
    saveCheckpoint(end)
  }
  for(;from<past.length;from++)replay(past[from])
  syncHistory()
}
function historyChange(redo){
  end();const from=redo?future:past,to=redo?past:future
  if(!from.length)return
  const op=from.pop()
  to.push(op)
  if(redo&&!op.clear){replay(op);syncHistory()}
  else repaint()
}
$('undo').onclick=()=>historyChange(false)
$('redo').onclick=()=>historyChange(true)
$('clear').onclick=()=>{
  if(!hasArt())return
  modal('清空画布？','清空后仍可以用「撤销」找回刚才的画。',[['取消',null,'alternate'],['清空画布',()=>{past.push({clear:true});future.length=0;repaint()}]])
}
function syncTool(){
  markBrush(tool);pressed($('eraser'),tool==='erase')
  $('size').value=sizes[tool];$('sizeNum').textContent=sizes[tool]
  $('size').style.setProperty('--pos',((sizes[tool]-2)/78*100)+'%')
  $('size').setAttribute('aria-valuetext',sizes[tool]+' 像素')
  for(const el of document.querySelectorAll('.swatch'))pressed(el,!custom&&el.dataset.color===color)
  pressed($('mix'),custom)
  if(custom)$('mix').style.setProperty('--mixed',color)
  document.querySelector('.size').dataset.tip=$('size').dataset.tip=(tool==='erase'?'橡皮擦':brushes[tool].name)+'粗细 · '+sizes[tool]+' 像素'
  Object.assign($('cursor').style,{width:sizes[tool]+'px',height:sizes[tool]+'px',background:tool==='erase'?'#ffffff22':color})
}
function setTool(next){end();tool=next;if(next!=='erase')brush=next;syncTool()}
function setColor(c,mixed=false){color=c;custom=mixed;setTool(brush)}
for(const [label,c] of swatches){
  const b=document.createElement('button')
  b.className='swatch';b.type='button';b.dataset.color=c;b.dataset.air=''
  b.style.setProperty('--color',c);b.setAttribute('aria-label',label);b.onclick=()=>setColor(c)
  $('palette').insertBefore(b,$('mix'))
}
$('eraser').onclick=()=>setTool('erase')
$('mix').onclick=()=>{$('picker').value=color;$('picker').click()}
$('picker').oninput=()=>setColor($('picker').value,true)
$('size').oninput=()=>{end();sizes[tool]=Number($('size').value);syncTool()}
$('manual').onclick=()=>{enter();note(matchMedia('(pointer:coarse)').matches?'在屏幕上拖动手指来画画':'按住鼠标左键，在画布上拖动') }
if(matchMedia('(pointer:coarse)').matches){$('manual').lastElementChild.textContent='触屏绘画';$('manual').children[0].outerHTML=icon('point')}
function follow(e){
  if(e.pointerType==='touch')return
  body.classList.add('pointing')
  $('cursor').style.left=e.clientX+'px';$('cursor').style.top=e.clientY+'px'
}
paper.addEventListener('pointerdown',e=>{
  if(e.button!==0||pointerId!==null||dlg.open||counting)return
  e.preventDefault();enter();resetHand();pointerId=e.pointerId
  paper.setPointerCapture(e.pointerId);follow(e)
  begin({x:e.clientX,y:e.clientY},e.pointerType==='pen'&&e.buttons===32?'erase':tool,'direct')
})
paper.addEventListener('pointermove',e=>{
  follow(e)
  if(e.pointerId!==pointerId)return
  const batch=e.getCoalescedEvents?.()
  for(const m of batch?.length?batch:[e])move({x:m.clientX,y:m.clientY})
})
paper.addEventListener('pointerleave',()=>body.classList.remove('pointing'))
for(const ev of ['pointerup','pointercancel','lostpointercapture']){
  paper.addEventListener(ev,e=>{
    if(e.pointerId!==pointerId)return
    if(ev==='pointerup')move({x:e.clientX,y:e.clientY})
    pointerId=null
    if(ev==='pointerup')end('direct')
    else if(current?.owner==='direct'){
      if(brushes[current.tool]?.render)preview.clear()
      else repaint()
      current=null
    }
    blockedUntil=performance.now()+360
    if(e.pointerType!=='mouse')body.classList.remove('pointing')
  })
}

// Camera preview is the native video. Only one small, fresh frame is in flight.
let processing=false,sequence=0,trackingEpoch=0
const sampleCanvas=document.createElement('canvas')
const sampleContext=sampleCanvas.getContext('2d',{willReadFrequently:true,alpha:false})
const embedded=$('offlineVision')
let resourceURL
function visionURL(){
  if(!resourceURL)resourceURL=embedded?URL.createObjectURL(new Blob([embedded.source?.()??embedded.textContent],{type:'text/javascript'})):new URL('hand-worker.js',document.baseURI).href
  return resourceURL
}
function createWorkerEngine(){
  return new Promise((resolve,reject)=>{
    const worker=new Worker(visionURL())
    let pending=null,failed=false
    const fail=error=>{
      clearTimeout(timer);failed=true;worker.terminate()
      if(pending){clearTimeout(pending.timeout);pending.reject(error);pending=null}
      reject(error)
    }
    const timer=setTimeout(()=>fail(new Error('Hand model startup timeout')),20000)
    worker.onerror=e=>{e.preventDefault();fail(new Error(e.message||'Worker unavailable'))}
    worker.onmessage=({data})=>{
      if(data.type==='error'){fail(new Error(data.message));return}
      if(data.type==='ready'){
        clearTimeout(timer)
        resolve({
          background:true,
          reset(){if(!failed)worker.postMessage({type:'reset'})},
          close(){fail(new Error('Stopped'))},
          run(width,height,rgba){
            return new Promise((res,rej)=>{
              if(failed){rej(new Error('Lost worker'));return}
              const id=++sequence
              pending={id,resolve:res,reject:rej,timeout:setTimeout(()=>fail(new Error('Frame timeout')),6000)}
              worker.postMessage({type:'frame',id,width,height,rgba},[rgba])
            })
          }
        })
      }
      if(data.type==='result'&&pending&&pending.id===data.id){
        clearTimeout(pending.timeout);pending.resolve(data);pending=null
      }
    }
  })
}
async function foregroundEngine(){
  if(!window.PoseEngine){
    await new Promise((resolve,reject)=>{
      const script=document.createElement('script')
      script.onload=resolve;script.onerror=reject
      script.src=visionURL();document.head.append(script)
    })
  }
  return window.PoseEngine.create()
}
async function initTracker(){
  try{return await createWorkerEngine()}
  catch{return foregroundEngine()}
}
function stopTracks(s){s?.getTracks().forEach(tr=>{tr.onended=null;tr.stop()})}
function stopCamera(){
  cancelCountdown()
  const wasLoading=loading
  attempt++;loading=false;live=false;paused=false
  stopFrames()
  resetHand();stopTracks(stream)
  stream=null;feed.pause();feed.srcObject=null
  sampleCanvas.width=sampleCanvas.height=1
  if(tracker&&!processing)tracker.reset()
  body.classList.remove('live','noFeed','paused')
  $('camera').lastElementChild.textContent='开启摄像头'
  changeIcon($('pause'),'play','继续手势')
  if(wasLoading&&dlg.open)hideDialog(false)
}
function cameraProblem(e,where){
  let title='摄像头暂时打不开',msg='请检查摄像头连接，关闭其他占用摄像头的程序，再试一次。'
  if(where==='model'){
    title='手部识别未能启动'
    msg='请用新版 Chrome、Edge 或 Safari 打开。在线版首次使用需要加载模型，请检查网络或使用离线版。'
  }else if(where==='unsupported'){
    title='当前窗口无法使用摄像头'
    msg='请在系统浏览器中直接打开网页，或用电脑浏览器打开下载好的离线文件。'
  }else if(e?.name==='NotAllowedError'||e?.name==='SecurityError'){
    title='需要摄像头权限'
    msg='请在浏览器的网站设置中允许使用摄像头，再点重试。如果在内嵌窗口中打开，请改用独立浏览器窗口。'
  }else if(e?.name==='NotFoundError'||e?.name==='OverconstrainedError'){
    title='没有找到摄像头';msg='请连接摄像头后再试。也可以直接用鼠标或触摸屏绘画。'
  }else if(where==='ended'){title='摄像头已断开';msg='画布内容已保留，可以重新连接摄像头继续绘画。'}
  stopCamera()
  modal(title,'<p>'+msg+'</p>',[['直接绘画',enter,'alternate'],['重试',startCamera]])
}
async function startCamera(){
  if(loading||live)return
  if(!navigator.mediaDevices?.getUserMedia){cameraProblem(null,'unsupported');return}
  const id=++attempt
  loading=true
  modal('开启摄像头','<p><span class="spinner"></span><span id="progress">请允许浏览器使用摄像头</span></p><p class="small">只在当前设备上识别手部，不录音，不上传画面。</p>',[['取消',stopCamera,'alternate']],stopCamera)
  let where='camera'
  try{
    const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'user'},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}},audio:false})
    if(attempt!==id){stopTracks(s);return}
    stream=s
    s.getVideoTracks()[0].onended=()=>{if(attempt===id)cameraProblem(null,'ended')}
    feed.srcObject=s
    await feed.play()
    if(attempt!==id)return
    where='model'
    $('progress').textContent='正在准备手部识别…'
    if(!tracker){
      if(!loader)loader=initTracker().catch(e=>{loader=null;throw e})
      tracker=await loader
    }
    if(attempt!==id)return
    loading=false;live=true;paused=false;showFeed=true
    enter();hideDialog(false);body.classList.add('live');body.classList.remove('noFeed','pointing')
    $('camera').lastElementChild.textContent='关闭摄像头'
    pressed($('hideVideo'),true);changeIcon($('hideVideo'),'eye','隐藏摄像头背景')
    changeIcon($('pause'),'pause','暂停手势 (空格)')
    setTool(brush);status('请将手放入画面')
    lastFrameTime=-1;lastSample=0;blockedUntil=0
    note('食指绘画 · 双指擦除 · 握拳停笔 · 竖拇指 1 秒截图',4800)
    nextFrame()
  }catch(e){
    if(attempt===id){console.warn('Camera / detector unavailable',e);cameraProblem(e,where)}
  }
}
$('start').onclick=startCamera
$('camera').onclick=()=>{if(live)stopCamera();else startCamera()}
$('skeleton').onclick=()=>{
  skel=!skel;pressed($('skeleton'),skel);changeIcon($('skeleton'),'joint',skel?'隐藏手部骨骼':'显示手部骨骼')
  if(!skel)hud.clearRect(0,0,W,H)
}
$('hideVideo').onclick=()=>{
  showFeed=!showFeed;body.classList.toggle('noFeed',!showFeed);pressed($('hideVideo'),showFeed)
  changeIcon($('hideVideo'),showFeed?'eye':'off',showFeed?'隐藏摄像头背景':'显示摄像头背景')
  note(showFeed?'已显示摄像头画面':'已隐藏背景，仍在识别手势')
}
function togglePause(){
  if(!live)return
  paused=!paused;resetHand();body.classList.toggle('paused',paused)
  changeIcon($('pause'),paused?'play':'pause',paused?'继续手势 (空格)':'暂停手势 (空格)')
  status(paused?'手势已暂停':'请将手放入画面')
}
$('pause').onclick=togglePause
function resetHand(){
  tips.hand(null)
  trackingEpoch++;shutter.clear();$('status').classList.remove('holding')
  end('hand');motion.reset();hover=null
  hud.clearRect(0,0,W,H)
}
function dot(p,r,fill,stroke,line=1){
  hud.beginPath();hud.arc(p.x,p.y,r,0,Math.PI*2)
  if(fill){hud.fillStyle=fill;hud.fill()}
  if(stroke){hud.strokeStyle=stroke;hud.lineWidth=line;hud.stroke()}
}
function skeleton(points){
  if(!skel)return
  hud.save();hud.lineJoin=hud.lineCap='round'
  hud.beginPath()
  for(const ids of bones){
    ids.forEach((id,j)=>{
      if(!j)hud.moveTo(points[id].x,points[id].y)
      else hud.lineTo(points[id].x,points[id].y)
    })
  }
  hud.lineWidth=3.8;hud.strokeStyle='#13131355';hud.stroke()
  hud.lineWidth=1.85;hud.strokeStyle=color;hud.stroke()
  points.forEach((p,i)=>dot(p,i%4===0?3.7:2.5,'#fff','#18181c88',1))
  hud.restore()
}
function inside(p,r,gap=0){return p.x>=r.left-gap&&p.x<=r.right+gap&&p.y>=r.top-gap&&p.y<=r.bottom+gap}
function onBar(p,t){
  const bar=inside(p,brushNav.getBoundingClientRect(),6)?brushNav:dock
  if(!inside(p,bar.getBoundingClientRect(),13)){hover=null;tips.hand(null);return false}
  const visible=bar===brushNav?brushList.getBoundingClientRect():null
  let el=null,score=Infinity
  for(const b of bar.querySelectorAll('[data-air]')){
    if(b.disabled||b.hidden)continue
    const bRect=b.getBoundingClientRect()
    if(visible&&b.parentElement===brushList&&!inside(p,visible))continue
    if(!inside(p,bRect,6))continue
    const d=Math.hypot(p.x-(bRect.left+bRect.width/2),p.y-(bRect.top+bRect.height/2))
    if(d<score){el=b;score=d}
  }
  tips.hand(el)
  if(!el){hover=null;status('对准工具，停留片刻');dot(p,9,color,'white',2);return true}
  let n=null
  if(el===$('size')){
    const rect=el.getBoundingClientRect()
    n=Math.round(Math.max(0,Math.min(1,(p.x-rect.left)/rect.width))*78+2)
  }
  if(!hover||hover.el!==el||(n!==null&&Math.abs(n-hover.n)>10))hover={el,start:t,n,done:false}
  const progress=Math.min((t-hover.start)/680,1)
  if(progress===1&&!hover.done){
    hover.done=true
    if(n!==null){sizes[tool]=hover.n;syncTool()}
    else el.click()
  }
  const label=n===null?el.getAttribute('aria-label'):'粗细 '+hover.n
  status((hover.done?'已选择 · ':'停留选择 · ')+label,hover.done?'#95e481':'#ffbd56')
  dot(p,13,'#12121266','#fff9',1.5);dot(p,4,'white')
  hud.beginPath();hud.arc(p.x,p.y,14,-Math.PI/2,Math.PI*(2*progress-.5));hud.lineWidth=3.8;hud.strokeStyle=hover.done?'#95e481':'#ff862a';hud.stroke()
  return true
}
// Only an open palm enters the toolbar. Move controls out of the way visually,
// without changing the camera-to-canvas coordinates or ending a stroke.
const floating=[dock,$('mode'),document.querySelector('header'),$('status'),$('receipt')]
function revealCanvas(p){
  for(const el of floating){
    const close=p&&!el.hidden&&inside(p,el.getBoundingClientRect(),30)
    el.classList.toggle('pass-through',!!close)
  }
}
let glide=null
function finishGlide(){
  if(!glide)return
  cancelAnimationFrame(glide.frame)
  if(current===glide.stroke)move(glide.to)
  glide=null
}
function drawCursor(p,mode){
  const erasing=mode==='erase'
  if(mode==='pen'&&current?.points.length>1){
    const prev=current.points.at(-2)
    hud.save();hud.strokeStyle=current.color;hud.lineCap='round';hud.lineWidth=current.width*Math.min(W,H)
    hud.beginPath();hud.moveTo((prev.x*W+p.x)/2,(prev.y*H+p.y)/2);hud.lineTo(p.x,p.y);hud.stroke();hud.restore()
  }
  const radius=Math.max(5,sizes[mode]/2)
  dot(p,radius,erasing?'#ffffff26':color,'#1118',4)
  dot(p,radius,null,'#fff',2)
  dot(p,1.7,'#fff')
}
// Render intermediate positions between two real samples on display refreshes.
// Commit the endpoint on release or a fresh sample. There is no buffered queue.
function followInk(sample,points){
  const {intent,point:p,seed,period}=sample
  const mode=intent==='erase'?'erase':tool
  if(seed||current?.owner!=='hand'||current.tool!==mode)begin(seed||p,mode,'hand')
  revealCanvas(p)
  const outside=p.x<0||p.x>W||p.y<0||p.y>H
  status(outside?'请把手移回画面':mode==='erase'?'擦除中':'绘画中',outside?'#ffd360':mode==='erase'?'#83bdff':'#a4ef7c')
  const last=current?.points.at(-1)
  const from=last?{x:last.x*W,y:last.y*H}:p
  const distance=Math.hypot(from.x-p.x,from.y-p.y)
  const duration=distance<5||!current?0:Math.min(52,period*.64)
  const anim=glide={stroke:current,to:p,frame:0}
  const start=performance.now()
  function render(){
    if(glide!==anim)return
    const f=duration?Math.min(1,(performance.now()-start)/duration):1
    const k=duration<16?1:.5+.5*f
    const tip={x:from.x+(p.x-from.x)*k,y:from.y+(p.y-from.y)*k}
    move(tip)
    hud.clearRect(0,0,W,H);skeleton(points);drawCursor(tip,mode)
    if(k<1)anim.frame=requestAnimationFrame(render)
    else glide=null
  }
  render()
}
function readPose(landmarks,t){
  if(!live||paused||dlg.open||pointerId!==null||document.hidden||counting)return
  const vw=feed.videoWidth,vh=feed.videoHeight
  const pose=classify(landmarks,vw,vh,motion.intent)
  const points=landmarks?.length===21?project(landmarks,vw,vh,W,H):null
  const progress=shutter.update(pose,t)
  if(t<blockedUntil){
    motion.reset();hover=null
    return
  }
  const sample=motion.step(pose,points,t,Math.min(W,H))
  if(sample.state!=='palm')tips.hand(null)
  if(sample.state==='hold'){hover=null;return}
  finishGlide()
  $('status').classList.toggle('holding',progress>0)
  if(points)body.classList.remove('pointing')
  if(sample.state==='draw'){
    hover=null
    followInk(sample,points)
    return
  }
  end('hand')
  hud.clearRect(0,0,W,H)
  if(sample.state!=='palm')hover=null
  if(!points){
    status('请将手放入画面')
    return
  }
  skeleton(points)
  if(sample.state==='snap'){
    const thumb=points[4]
    $('status').style.setProperty('--hold',Math.round(progress*100)+'%')
    if(shutter.locked&&progress===0){status('放下拇指后可再拍','#ffdc74');return}
    status('保持点赞，即将截图','#ffdc74')
    dot(thumb,20,'#14141655','#ffffffbb',2)
    hud.beginPath();hud.arc(thumb.x,thumb.y,20,-Math.PI/2,(progress*2-.5)*Math.PI)
    hud.strokeStyle='#ff782f';hud.lineWidth=4;hud.stroke()
    if(progress>=1)startCountdown()
    return
  }
  const p=sample.point||points[8]
  if(sample.state==='palm'&&onBar(p,t))return
  if(sample.state==='palm'||sample.state==='arming')dot(p,7,'#ffffff55','#fff',1.6)
  const outside=p.x<0||p.x>W||p.y<0||p.y>H
  status(outside?'请把手移回画面':sample.state==='arming'?'准备落笔':'已停笔',outside?'#ffd360':'#9be1ff')
}
// A video may receive 30 fps while compositor callbacks are throttled. Monitor
// the actual decoded frame counter as well as requestVideoFrameCallback. Both
// paths share the same single-flight gate; idle and duplicate frames cost no ML.
let pendingFrame=false,frameTimer=0,lastDecoded=0
function nextFrame(){
  if(feed.requestVideoFrameCallback)
    frame=feed.requestVideoFrameCallback(onPresented)
  if(!frameTimer)frameTimer=setInterval(pollVideo,16)
}
function stopFrames(){
  if(frame&&feed.cancelVideoFrameCallback)feed.cancelVideoFrameCallback(frame)
  clearInterval(frameTimer)
  frame=frameTimer=lastDecoded=0;pendingFrame=false
}
function onPresented(){
  if(!live)return
  nextFrame()
  pollVideo(true)
}
function pollVideo(presented=false){
  if(!live||paused||dlg.open||counting||document.hidden||pointerId!==null||feed.readyState<2)return
  if(processing){pendingFrame=true;return}
  const t=performance.now(),dt=t-lastSample
  if(dt<16)return
  const decoded=feed.getVideoPlaybackQuality?.().totalVideoFrames||feed.webkitDecodedFrameCount||0
  const stamp=feed.currentTime
  if(decoded>0){
    if(decoded===lastDecoded&&!(presented&&dt>90&&stamp!==lastFrameTime))return
  }else{
    // Some engines don't expose counters for a MediaStream.
    if(!feed.requestVideoFrameCallback||!presented){
      if(stamp===lastFrameTime||dt<(feed.requestVideoFrameCallback?65:30))return
    }
  }
  lastDecoded=decoded;lastFrameTime=stamp;lastSample=t
  processLatest(t)
}
async function processLatest(t){
  pendingFrame=false
  const id=attempt,epoch=trackingEpoch
  try{
    processing=true
    const scale=Math.min(1,(tracker.background?416:352)/Math.max(feed.videoWidth,feed.videoHeight))
    const w=Math.round(feed.videoWidth*scale),h=Math.round(feed.videoHeight*scale)
    if(sampleCanvas.width!==w||sampleCanvas.height!==h){sampleCanvas.width=w;sampleCanvas.height=h}
    sampleContext.drawImage(feed,0,0,w,h)
    const result=await tracker.run(w,h,sampleContext.getImageData(0,0,w,h).data.buffer)
    if(id!==attempt||epoch!==trackingEpoch)return
    readPose(result.landmarks,t)
  }catch(e){
    if(id!==attempt)return
    const retry=tracker?.background
    tracker?.close();tracker=loader=null
    if(retry){
      try{tracker=await (loader=foregroundEngine());return}
      catch{tracker=loader=null}
    }
    if(id===attempt)cameraProblem(e,'model')
  }finally{
    processing=false
    // If a newer camera frame arrived while busy, sample the newest pixels
    // immediately. Never enqueue video buffers or wait out another full frame.
    if(pendingFrame&&live&&id===attempt&&epoch===trackingEpoch)pollVideo()
  }
}

// Screenshot the mirrored scene and artwork, never camera controls, the hand mesh,
// or a hidden camera feed. Keep only the latest in-memory image for a manual retry.
let counting=false,shotTimer=0,shotSerial=0,flashTimer
const shutter=new Shutter()
const snap=$('snap')
const pngName=label=>'空中画室-'+label+'-'+Date.now()+'-'+(++shotSerial)+'.png'

// 在本次用户点击内准备好独立的 Blob 链接，避免把超长 data URL 交给下载器。
function pngURL(canvas){
  const data=canvas.toDataURL('image/png')
  if(!data.startsWith('data:image/png;base64,'))return ''
  const base64=data.slice(data.indexOf(',')+1)
  let bytes
  if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(base64)
  else{
    const raw=atob(base64)
    bytes=new Uint8Array(raw.length)
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  }
  return URL.createObjectURL(new Blob([bytes],{type:'image/png'}))
}
function retirePNG(url){
  if(url?.startsWith('blob:'))setTimeout(()=>URL.revokeObjectURL(url),30000)
}

// PNG 先准备好，下载由用户操作的原生链接触发。保留预览，允许重复保存。
function downloadLink(label){
  const link=document.createElement('a')
  link.className='primary'
  link.textContent='下载 PNG'
  link.download=pngName(label)
  link.onclick=()=>{link.download=pngName(label)}
  $('actions').append(link)
  return link
}
function discardShot(){
  retirePNG($('lastThumb').src)
  snap.setAttribute('href','#')
  $('lastThumb').removeAttribute('src')
  $('receipt').hidden=true
}
function takeShot(){
  if(dlg.open||counting||document.hidden)return false
  end()
  const photo=live&&showFeed
  if(!photo&&!hasArt()){note('先开启摄像头或画一笔，再截图');return false}
  if(photo&&(!feed.videoWidth||feed.readyState<2)){note('正在等待相机画面，请稍后再试');return false}
  resetHand();shutter.lock()
  blockedUntil=performance.now()+400
  const image=document.createElement('canvas')
  const scale=Math.min(4096/Math.max(W,H),Math.max(ratio,1920/Math.max(W,H)))
  const w=image.width=Math.round(W*scale),h=image.height=Math.round(H*scale)
  const c=image.getContext('2d',{alpha:false})
  if(photo)drawCamera(c,w,h)
  else{c.fillStyle='#141416';c.fillRect(0,0,w,h)}
  c.drawImage(paper,0,0,w,h)
  // 截图和缩略图共用本次 PNG。不能等异步回调再模拟点击，也不提前回收上一张。
  const url=pngURL(image)
  if(!url){note('截图失败，请再试一次');return false}
  retirePNG($('lastThumb').src)
  snap.href=url
  snap.download=pngName('截图')
  $('lastThumb').src=url
  $('receipt').hidden=false
  $('flash').hidden=false;clearTimeout(flashTimer)
  flashTimer=setTimeout(()=>$('flash').hidden=true,300)
  note('已截图 · 可点左下角缩略图再次下载',2900)
  return true
}
function drawCamera(c,w,h){
  const zoom=Math.max(w/feed.videoWidth,h/feed.videoHeight)
  const dw=feed.videoWidth*zoom,dh=feed.videoHeight*zoom
  c.save();c.translate(w,0);c.scale(-1,1);c.drawImage(feed,(w-dw)/2,(h-dh)/2,dw,dh);c.restore()
}
function cancelCountdown(){
  if(!counting)return
  clearTimeout(shotTimer);counting=false;$('countdown').hidden=true
  resetHand();shutter.lock();blockedUntil=performance.now()+380
  if(live)status('已停笔','#9be1ff')
}
function startCountdown(){
  if(counting||!live||paused||dlg.open||document.hidden)return
  resetHand();shutter.lock()
  if(!showFeed&&!hasArt()){note('画布还是空的，请先画一笔');return}
  counting=true
  $('countdown').hidden=false
  $('toast').classList.remove('show')
  status(showFeed?'即将拍摄合影':'即将保存画作','#ffdc74')
  const until=performance.now()+3000
  const tick=()=>{
    if(!counting)return
    if(!live||document.hidden||paused||dlg.open){cancelCountdown();return}
    const left=Math.ceil((until-performance.now())/1000)
    if(left<=0){cancelCountdown();snap.click();return}
    $('count').textContent=left
    shotTimer=setTimeout(tick,Math.max(15,until-performance.now()-(left-1)*1000))
  }
  tick()
}
$('cancelShot').onclick=()=>{cancelCountdown();note('已取消截图')}
snap.onclick=e=>{if(!takeShot())e.preventDefault()}
snap.onkeydown=e=>{
  if(e.key===' '){e.preventDefault();e.stopPropagation();if(!e.repeat)snap.click()}
}
$('dismissShot').onclick=discardShot
$('lastShot').onclick=()=>{
  if($('receipt').hidden)return
  const url=$('lastThumb').src
  modal('最近截图','<img id="preview" alt="最近截图"><p class="small">如果浏览器未开始下载，可右键或长按预览图保存。</p>',
    [['关闭预览',null,'alternate']])
  $('preview').src=url
  downloadLink('截图').href=url
}

// Snap the mirrored video only on an explicit save request. Exclude landmarks and controls.
function capture(){
  end()
  if(!hasArt()&&(!live||!showFeed)){note('先在画布上画一笔吧');return}
  const camera=live&&showFeed&&feed.readyState>=2
  const frameCanvas=document.createElement('canvas')
  const output=document.createElement('canvas')
  const scale=Math.min(4096/Math.max(W,H),Math.max(ratio,1920/Math.max(W,H)))
  output.width=frameCanvas.width=Math.round(W*scale)
  output.height=frameCanvas.height=Math.round(H*scale)
  const w=output.width,h=output.height
  if(camera){
    const bg=frameCanvas.getContext('2d')
    drawCamera(bg,w,h)
  }
  let choice=camera?'photo':'dark'
  const options=[...(camera?[['photo','画面合影']]:[]),['dark','黑底'],['white','白底'],['alpha','透明底']]
  function paint(){
    const c=output.getContext('2d')
    c.clearRect(0,0,w,h)
    if(choice==='photo')c.drawImage(frameCanvas,0,0)
    else if(choice!=='alpha'){c.fillStyle=choice==='white'?'#ffffff':'#141416';c.fillRect(0,0,w,h)}
    c.drawImage(paper,0,0,w,h)
    for(const b of $('options').children)pressed(b,b.dataset.kind===choice)
    const img=$('preview')
    const url=pngURL(output)
    retirePNG(img.src)
    if(!url){link.hidden=true;img.removeAttribute('src');img.alt='未能生成 PNG，请重新保存';return}
    link.hidden=false
    link.href=img.src=url
    img.style.background=choice==='alpha'?'repeating-conic-gradient(#4a4a4d 0 25%,#39393c 0 50%) 0 / 20px 20px':'#151517'
  }
  modal('保存作品','<div id="exportArea"></div><div id="options"></div><p class="small">'+w+' × '+h+' px · PNG　也可右键或长按图片保存</p>',[['关闭预览',null,'alternate']])
  const link=downloadLink('作品')
  const img=document.createElement('img');img.id='preview';img.alt='画作预览';$('exportArea').append(img)
  for(const [id,label] of options){
    const b=document.createElement('button')
    b.textContent=label;b.dataset.kind=id;b.onclick=()=>{choice=id;paint()}
    $('options').appendChild(b)
  }
  paint()
}
$('save').onclick=capture
const fullActive=()=>document.fullscreenElement||document.webkitFullscreenElement
function updateFull(){
  changeIcon($('full'),fullActive()?'shrink':'full',fullActive()?'退出全屏 (F)':'全屏 (F)')
}
async function fullScreen(){
  try{
    if(fullActive())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
    else{
      const host=document.documentElement
      await (host.requestFullscreen||host.webkitRequestFullscreen).call(host)
    }
  }catch{note('当前窗口不支持全屏，请用浏览器的全屏功能')}
}
$('full').onclick=fullScreen
document.addEventListener('fullscreenchange',updateFull)
document.addEventListener('webkitfullscreenchange',updateFull)
if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen)$('full').style.display='none'
document.addEventListener('keydown',e=>{
  if(dlg.open||e.isComposing||e.altKey)return
  const key=e.key.toLowerCase()
  if(counting){e.preventDefault();if(key==='escape')cancelCountdown();return}
  if(e.ctrlKey||e.metaKey){
    if(key==='z'||key==='y'){e.preventDefault();historyChange(e.shiftKey||key==='y')}
    if(key==='s'){e.preventDefault();capture()}
    return
  }
  if(e.repeat||e.target.tagName==='INPUT')return
  if(key==='s')snap.click()
  if(key==='b')setTool('pen')
  if(key==='e')setTool('erase')
  if(key==='f')fullScreen()
  if(key==='?'||key==='h')guide()
  if(key===' '&&live&&!(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))){e.preventDefault();togglePause()}
  if(key==='escape'&&!fullActive()&&!live&&!hasArt()&&!past.length&&!future.length)body.classList.add('welcome')
})
window.addEventListener('resize',resize)
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelCountdown();end();pointerId=null;resetHand()}})
window.addEventListener('pagehide',()=>{stopCamera();tracker?.close();tracker=loader=null;discardShot()})
syncTool();resize()
