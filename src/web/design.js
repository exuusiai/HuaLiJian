;(() => {
const {icon,btn,catalog,esc,notify,id,portrait,ding,modal,collect,download,loadImage,run,putDraft,getDraft,pages}=Atelier
const basic=[
 {id:'pen',name:'圆头笔',tip:'轻轻一划，画出一条线'},
 {id:'brush',name:'马克笔',tip:'把颜色一层层叠起来'},
 {id:'dots',name:'点点笔',tip:'留下一串圆点'}
]
const colors=['#25272a','#d74532','#f6be23','#2754ab','#388465','#8159af','#ea819a','#e87b32']
const pixels=frame=>new Uint32Array(frame.data.buffer)
const differs=(a,b)=>{const x=pixels(a),y=pixels(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return true;return false}
const blank=image=>!pixels(image).some(p=>p!==0xffffffff)
function mosaic(canvas){
 const ctx=canvas.getContext('2d'),{width:w,height:h}=canvas
 const paper=document.createElement('canvas');paper.width=w;paper.height=h
 const copy=paper.getContext('2d')
 copy.drawImage(canvas,0,0)
 const raw=copy.getImageData(0,0,w,h).data,bw=24,bh=24
 ctx.fillStyle='#fffaf0';ctx.fillRect(0,0,w,h)
 for(let y=0;y<h;y+=bh)for(let x=0;x<w;x+=bw){
   let n=0,r=0,g=0,b=0
   for(let j=y;j<Math.min(y+bh,h);j++)for(let i=x;i<Math.min(x+bw,w);i++){
     const k=(i+j*w)*4
     if(Math.min(raw[k],raw[k+1],raw[k+2])>238)continue
     n++;r+=raw[k];g+=raw[k+1];b+=raw[k+2]
   }
   if(!n)continue
   ctx.fillStyle=`rgb(${r/n} ${g/n} ${b/n})`;ctx.globalAlpha=.32+.66*Math.min(1,n*3/(bw*bh))
   ctx.beginPath();ctx.arc(x+bw/2,y+bh/2,bw*.47,0,2*Math.PI);ctx.fill()
 }
 // 让细小的彩色笔触穿过格子，避免高光被深色平均值盖住。
 const layer=copy.getImageData(0,0,w,h)
 for(let i=0;i<raw.length;i+=4){
   const hi=Math.max(raw[i],raw[i+1],raw[i+2]),lo=Math.min(raw[i],raw[i+1],raw[i+2])
   layer.data[i+3]=lo>245?0:hi-lo>70?235:165
 }
 copy.putImageData(layer,0,0)
 ctx.globalAlpha=1;ctx.drawImage(paper,0,0)
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
}
function mount(root,c,lesson=false){
 const q=s=>root.querySelector(s),unit=c.unit,ids=lesson?[unit.artistId]:c.ids
 const draft=lesson?'lesson:'+unit.unitId+':'+unit.revision:'free'
 const tools=[...basic,...c.inks.map(id=>({
    id,name:catalog.inks[id].name,tip:catalog.inks[id].tip,special:true
 })),{id:'erase',name:'橡皮',tip:'擦掉画上的一小块'}]
 const preferred=lesson?unit.inkId:run.selectedTool
 if(!lesson)run.selectedTool=null
 let tool=tools.find(t=>t.id===preferred)||basic[0],color=lesson?colors[2]:colors[0],width=18
 let undo=[],redo=[],ready=false,active=null,alive=true,pending=false,revision=0,turn=0,feedback=0
 let state,base,frame,selected=null,styleId=tool.special?tool.id:c.inks[0]||'dots'
 const opening=c.guide||'想让别人第一眼看到哪里？用一点颜色试试看。'
 root.innerHTML=`<section class="desk">
 <div class="station">
 <div class="toolbar"><div class="tools" role="group" aria-label="选择画笔">${tools.map(t=>`<button data-tool="${esc(t.id)}" aria-label="${esc(t.name)}" title="${esc(t.tip)}">${icon(t.special?catalog.inks[t.id]?.symbol||'brush':t.id)}<span>${esc(t.name)}</span></button>`).join('')}</div>
 <div class="edit">${btn('undo','撤销','id="undo"')}${btn('redo','重做','id="redo"')}${btn('add','换一张纸','id="new"')}</div></div>
 <div class="pad"><img id="chosen" hidden alt="选中的风格版"><canvas width="1200" height="760" aria-label="画纸，可使用触控笔、手指或鼠标"></canvas></div>
 <div class="colors"><div class="swatches" role="group" aria-label="选择颜色">
 ${colors.map((v,i)=>`<button style="--swatch:${v}" data-color="${v}" aria-label="${['黑','红','黄','蓝','绿','紫','粉','橙'][i]}色">${icon('check')}</button>`).join('')}
 <label class="custom">${icon('add')}<input aria-label="自选颜色" type="color"></label></div>
 <label class="size">粗细 <input type="range" min="2" max="88" value="18" aria-label="画笔粗细"><output>18</output></label></div>
 <div class="under"><span id="tip"></span><div>${lesson?'':'<button class="textbtn" id="upload">导入图片</button><input type="file" accept="image/png,image/jpeg,image/webp" hidden>'}
 <button class="textbtn" id="compare">${icon('compare')}前后对比</button>
 ${btn('save','下载手稿','id="download"')}</div></div>
 </div>
 <aside class="side">${lesson?`<div class="guide">${portrait(unit.artistId,'guide')}<h3>${esc(c.artist.name)}</h3>
 <p id="reaction" role="status">${esc(opening)}</p></div>`:
 `<div class="team"><h3>${ids.length?'我的评审团':'自由画画'}</h3>${ids.length?'':'<p>画好后，收进绘本留作纪念。</p>'}<div>${ids.map(k=>`<div>${portrait(k,'guide')}<span>${esc(catalog.artists[k].name)}<small>${esc(catalog.artists[k].focus)}</small></span></div>`).join('')}</div></div>`}
 <div class="finish"><button class="secondary" id="convert">${icon('star')}<span>一键换风格</span></button>
 <button class="primary" id="done" ${ids.length?'':'hidden'}>${icon(lesson?'check':'group')}${lesson?'完成创作':'送给评审团'}</button>
 <button class="textbtn" id="collect">${icon('book')}收进绘本</button></div></aside></section>`
 const canvas=q('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
 const w=canvas.width,h=canvas.height
 const capture=()=>ctx.getImageData(0,0,w,h),put=image=>ctx.putImageData(image,0,0)
 const white=()=>{ctx.fillStyle='white';ctx.fillRect(0,0,w,h)}
 white()
 function begin(){
   base=frame=capture();turn=0;selected=null;feedback++
   const version=blank(base)?null:id()
   state=lesson?ArtAttempt.start(unit.artistId,c.unlocked,version):{before:version,current:version,ai:null,tried:false}
   if(lesson)q('#reaction').textContent=opening
 }
 begin()
 function snapshot(image){
   const copy=document.createElement('canvas');copy.width=w;copy.height=h
   copy.getContext('2d').putImageData(image,0,0)
   return copy.toDataURL()
 }
 function select(){
   q('#tip').textContent=selected?'当前是风格版，落笔将继续画手稿。':tool.tip
   root.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===tool.id))
   root.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.color===color))
   q('.custom').style.background=colors.includes(color)?'#fff':color
   q('.custom input').value=color
 }
 function sync(){
   q('#undo').disabled=!undo.length;q('#redo').disabled=!redo.length
   q('#compare').disabled=!state.tried
   const overlay=q('#chosen')
   overlay.hidden=!selected
   if(selected&&overlay.getAttribute('src')!==selected.url)overlay.src=selected.url
   if(!selected)overlay.removeAttribute('src')
   q('#tip').textContent=selected?'当前是风格版，落笔将继续画手稿。':tool.tip
   q('#convert span').textContent=selected?'已选风格 · 查看':'一键换风格'
   for(const b of ['#done','#convert','#collect','#new','#download'])q(b).disabled=!ready
 }
 root.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{tool=tools.find(t=>t.id===b.dataset.tool);if(tool.special)styleId=tool.id;select();ding([440])})
 const paint=hex=>{color=hex;if(tool.id==='erase')tool=basic[0];select()}
 root.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>paint(b.dataset.color))
 q('.custom input').oninput=e=>paint(e.target.value)
 q('.size input').oninput=e=>{width=Number(e.target.value);q('.size output').value=width}
 select();sync()
 const backupKey='art-studio:pending:'+draft
 function backup(){
   if(!ready||(!pending&&!active))return
   try{sessionStorage.setItem(backupKey,JSON.stringify({url:canvas.toDataURL(),base:snapshot(base),turn,selected:active?null:selected,tried:active||state.tried?true:false}))}catch{}
 }
 window.addEventListener('pagehide',backup)
 function persist(){
   const order=++revision;pending=true
   putDraft(draft,{frame,base,state,turn,selected}).then(ok=>{
     if(order!==revision||!ok)return
     pending=false
     try{sessionStorage.removeItem(backupKey)}catch{}
   })
   sync()
 }
 function stats(){
   let s=ArtCritique.measure(frame,base.data)
   if(!s.count&&!blank(frame))s=ArtCritique.measure(frame)
   return {...s,turn}
 }
 async function react(){
   const token=++feedback
   if(!lesson)return
   const data={artistId:unit.artistId,stats:stats(),tool:tool.id}
   let text=ArtCritique.guide(data)
   if(ArtProviders.guide)try{text=await ArtProviders.guide(data)||text}catch{}
   if(!alive||token!==feedback)return
   const p=q('#reaction')
   p.textContent=text;p.classList.remove('turn');void p.offsetWidth;p.classList.add('turn')
 }
 function update(type,image){
   frame=image;turn++
   const version=blank(frame)?null:id()
   state=ArtAttempt.step(state,{type,changed:true,version})
   if(selected)notify('继续画手稿，完成后可以重新换风格。')
   selected=null;persist();react()
 }
 function commit(before){
   const next=capture()
   if(!differs(next,before)){sync();return}
   undo.push(before);if(undo.length>16)undo.shift()
   redo=[];update(tool.id==='erase'?'erase':'paint',next)
 }
    function point(e){
      const box=canvas.getBoundingClientRect()
      return [(e.clientX-box.left)*w/box.width,(e.clientY-box.top)*h/box.height]
    }
    function stamp(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()}
    function stroke(e){
      if(!active||e.pointerId!==active.id)return
      const [x,y]=point(e)
      const [x0,y0]=active.start
      const [lx,ly]=active.last
      const size=active.width
      ctx.fillStyle=ctx.strokeStyle=active.tool==='erase'?'#ffffff':active.color
      ctx.lineCap=ctx.lineJoin='round'
      ctx.lineWidth=size
      const custom=ArtProviders.brushes?.[catalog.inks[active.tool]?.brushId||active.tool]
      if(custom){
        ctx.save()
        try{custom({ctx,path:active.path,start:active.start,point:[x,y],last:active.last,size,color:active.color,base:active.before})}
        finally{ctx.restore()}
      }else if(active.tool==='dots'){
        const distance=Math.hypot(x-lx,y-ly)
        const gap=Math.max(7,size*1.65)
        if(!active.started)stamp(x,y,size/2)
        if(distance<gap)return
        const steps=Math.floor(distance/gap)
        for(let i=1;i<=steps;i++)stamp(lx+(x-lx)*i*gap/distance,ly+(y-ly)*i*gap/distance,size/2)
        active.last=[lx+(x-lx)*steps*gap/distance,ly+(y-ly)*steps*gap/distance]
        return
      }else if(active.tool==='brush'){
        active.path.push([x,y])
        put(active.before)
        ctx.globalAlpha=.48
        ctx.lineWidth=size*2.6
        ctx.beginPath();ctx.moveTo(x0,y0)
        for(const [a,b] of active.path)ctx.lineTo(a,b)
        ctx.stroke();if(!active.started||Math.hypot(x-x0,y-y0)<1)stamp(x,y,size*1.3);ctx.globalAlpha=1
      }else{
        ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(x,y);ctx.stroke()
        if(!active.started)stamp(x,y,size/2)
      }
      active.last=[x,y]
    }
    canvas.onpointerdown=e=>{
      if(!ready||active||e.button!==0)return
      canvas.setPointerCapture(e.pointerId)
      q('#chosen').hidden=true
      active={id:e.pointerId,before:capture(),start:point(e),last:point(e),width,color,tool:tool.id,path:[]}
      stroke(e);active.started=true
    }
    canvas.onpointermove=stroke
    function finish(e){
      if(!active||e.pointerId!==active.id)return
      if(e.type==='pointerup')stroke(e)
      const before=active.before
      active=null
      commit(before)
    }
    canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=finish

 function move(from,to,type){
   if(!from.length||active)return
   to.push(frame);const next=from.pop();put(next);update(type,next)
 }
 q('#undo').onclick=()=>move(undo,redo,'undo')
 q('#redo').onclick=()=>move(redo,undo,'redo')
 function shortcut(e){
   if(e.key.toLowerCase()!=='z'||!(e.ctrlKey||e.metaKey)||document.querySelector('dialog').open)return
   e.preventDefault();q(e.shiftKey?'#redo':'#undo').click()
 }
 window.addEventListener('keydown',shortcut)
 function replace(paint){
   const fresh=()=>{white();paint?.();undo=[];redo=[];begin();persist()}
   if(blank(frame))return fresh()
   modal('换一张画纸？','<p>当前草稿会被替换。喜欢这张画，可以先收进绘本。</p><div class="actions"><button data-close class="secondary">继续画</button><button id="fresh" class="primary">换纸</button></div>',(pop,close)=>{
     pop.querySelector('#fresh').onclick=()=>{close();fresh()}
   })
 }
 q('#new').onclick=()=>replace()
 function fit(img){
   const scale=Math.min(w/img.width,h/img.height),x=img.width*scale,y=img.height*scale
   ctx.drawImage(img,(w-x)/2,(h-y)/2,x,y)
 }
 if(!lesson){
   const input=q('[type="file"]')
   q('#upload').onclick=()=>input.click()
   input.onchange=async()=>{
     const file=input.files[0];if(!file)return
     input.value=''
     const url=URL.createObjectURL(file)
     try{const img=await loadImage(url);if(alive)replace(()=>fit(img))}catch{notify('这张图片打不开，请试试 PNG 或 JPG。')}finally{URL.revokeObjectURL(url)}
   }
 }
 q('#download').onclick=()=>download(canvas.toDataURL())
 function result(){
   const original=canvas.toDataURL()
   return {url:selected?.url||original,original:selected?original:null,inkId:selected?.inkId,ids,lesson,back:lesson?c.path:'studio',stats:selected?.stats||stats()}
 }
 function valid(){
   if(!ready||active)return false
   if(lesson&&!state.tried||!state.current){notify('先在纸上画一笔吧！');return false}
   return true
 }
 q('#collect').onclick=()=>{if(valid())collect(result())}
 q('#done').onclick=()=>{
   if(!ids.length||!valid())return
   if(lesson&&ArtAttempt.step(state,{type:'choose',version:selected?state.ai:state.current}).status!=='done')return
   ding([523,659,784]);c.submit(result())
 }
 q('#compare').onclick=()=>modal('看看前后的变化',`<div class="pair"><figure><img alt="开始时" src="${snapshot(base)}"><figcaption>开始时</figcaption></figure>
 <figure><img alt="现在" src="${result().url}"><figcaption>现在</figcaption></figure></div><button data-close class="primary">回去继续画</button>`,null,true)
 q('#convert').onclick=()=>{
   if(!valid())return
   const copy=document.createElement('canvas');copy.width=w;copy.height=h
   copy.getContext('2d').drawImage(canvas,0,0)
   const convert=ArtProviders.transforms?.[styleId]||mosaic
   convert(copy,styleId)
   const url=copy.toDataURL()
   modal('选一版喜欢的画',`<p>本地模拟效果 · 手稿会保留，继续画时回到手稿。</p>
   <div class="pair"><figure><img src="${canvas.toDataURL()}" alt="我的手稿"><button id="raw" class="secondary">用手稿</button></figure>
   <figure><img src="${url}" alt="转换效果"><button id="styled" class="primary">用${esc(catalog.inks[styleId]?.name||'彩色圆点')}</button></figure></div>`,(pop,close)=>{
     pop.querySelector('#raw').onclick=()=>{selected=null;persist();close();notify('已选手稿')}
     pop.querySelector('#styled').onclick=()=>{
       state=ArtAttempt.step(state,{type:'preview',source:state.current,version:id()})
       selected={url,inkId:styleId,stats:ArtCritique.measure(copy.getContext('2d').getImageData(0,0,w,h))};persist();close();notify('已选风格版，送评和收录会使用这张画。')
     }
   },true)
 }
 const available=s=>s&&(s.inkId==='dots'||c.inks.includes(s.inkId))?s:null
 async function restore(){
   let pending
   try{pending=sessionStorage.getItem(backupKey)}catch{}
   if(pending)try{
     const data=pending.startsWith('data:')?{url:pending,tried:true}:JSON.parse(pending)
     const img=await loadImage(data.url)
     if(data.base)ctx.drawImage(await loadImage(data.base),0,0)
     if(!alive)return
     begin();ctx.drawImage(img,0,0);frame=capture()
     turn=data.turn||1;selected=available(data.selected)
     state={...state,current:blank(frame)?null:id(),tried:data.tried,ai:selected?id():null}
     if(state.tried)react()
     persist();return
   }catch{}
   const saved=await getDraft(draft)
   if(!alive)return
   if(saved?.frame){
     ;({frame,base,state,turn,selected}=saved);selected=available(selected);put(frame)
     if(state.tried)react()
   }else if(saved instanceof ImageData){
     put(saved);frame=saved;state={...state,current:blank(frame)?null:id(),tried:!blank(frame)}
   }else if(unit?.paper){
     try{const img=await loadImage(unit.paper);if(!alive)return;fit(img);begin()}
     catch{white();begin();notify('底稿未加载，先用白纸创作。')}
   }
 }
 restore().catch(()=>notify('没有读到草稿，先在空白画纸上试试。')).finally(()=>{if(alive){ready=true;sync()}})
 return ()=>{
   window.removeEventListener('pagehide',backup);window.removeEventListener('keydown',shortcut)
   if(active)finish({pointerId:active.id})
   alive=false;undo=[];redo=[]
 }
}
window.ArtPaper={mount,basic,pages}
window.mountDesign=(root,c)=>mount(root,c,true)
})()
