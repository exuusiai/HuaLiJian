// 这段被编译在画室词法作用域中。仅笔迹和工具进入草稿，摄像头画面不进入自动保存。
function museumColor(){return body.classList.contains('night')?'#141416':'#ffffff'}
function queueMuseumDraft(){window.museumPaint?.changed()}
function connectSave(output,choice){
 const host=window.frameElement?.museum
 if(!host)return
 const actions=$('actions')
 actions.classList.add('museumExport')
 const button=(text,target)=>{
  const b=document.createElement('button')
  b.className='alternate';b.type='button';b.textContent=text;b.dataset.send=target
  b.onclick=async()=>{
   if(b.disabled)return
   b.disabled=true
   try{
    const picture=output.toDataURL('image/png')
    if(choice()==='photo'&&!await host.confirmPhoto(target))return
    if(await host.send(target,picture)){hideDialog(false)}
   }finally{b.disabled=false}
  }
  actions.insertBefore(b,actions.lastChild)
 }
 button('收进绘本','book')
 button('挂到展厅','gallery')
}
;(()=>{
 const host=window.frameElement?.museum
 if(!host)return
 const saved=host.draft
 const heading=$('intro').querySelector('h1')
 heading.innerHTML='用手指在<span>空中</span>画画'
 if(matchMedia('(pointer:coarse)').matches)$('manual').querySelector('span').textContent='触屏绘画'
 const shade=document.createElement('button')
 shade.id='shade';shade.className='round';shade.type='button'
 const paperColor=dark=>{
   body.classList.toggle('night',dark)
   shade.dataset.tip=dark?'换成白纸':'换成黑纸'
   shade.setAttribute('aria-label',shade.dataset.tip)
   shade.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+(dark?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>':'<path d="M20.4 14.4A9 9 0 0 1 9.6 3.6a8.7 8.7 0 1 0 10.8 10.8Z"/><path d="M17 3v5M14.5 5.5h5"/>')+'</svg>'
 }
 shade.onclick=()=>{paperColor(!body.classList.contains('night'));queueMuseumDraft()}
 $('full').before(shade)
 paperColor(saved?.night??Boolean(saved?.past?.length))

 if(saved?.version===1&&saved.past?.every(s=>s.clear||s.tool==='erase'||brushes[s.tool])){
   past=saved.past;future=saved.future||[]
   Object.assign(sizes,saved.sizes)
   color=saved.color;custom=saved.custom
   brush=brushes[saved.brush]&&!brushes[saved.brush].locked?saved.brush:'pen'
   if(past.length||future.length)enter()
   setTool(brush)
   if(saved.tool==='erase')setTool('erase')
   repaint()
 }
 if(host.tool&&brushes[host.tool]&&!brushes[host.tool].locked){enter();setTool(host.tool)}
 function snapshot(){
   end()
   if(!hasArt()){note('先在画布上画一笔吧');return null}
   checkpoint=null;repaint()
   const background=document.createElement('canvas')
   background.width=paper.width;background.height=paper.height
   const g=background.getContext('2d')
   g.fillStyle=museumColor();g.fillRect(0,0,paper.width,paper.height)
   g.drawImage(paper,0,0)
   return {url:background.toDataURL('image/png'),ink:paper.toDataURL('image/png')}
 }
 let timer,dirty=false
 function persist(){
   clearTimeout(timer)
   if(!dirty)return
   dirty=false
   host.draftChanged({version:1,past,future,tool,brush,sizes,color,custom,night:body.classList.contains('night')})
 }
 const api=window.museumPaint={
  changed(){
   dirty=true
   clearTimeout(timer)
   timer=setTimeout(persist,200)
  },
  snapshot,
  hasArt,
  close(){
   end()
   stopCamera()
   tracker?.close();tracker=loader=null
   persist()
  }
 }
 window.addEventListener('pagehide',persist)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)persist()})
 if(host.tool)api.changed()
 host.ready(api)
})()
