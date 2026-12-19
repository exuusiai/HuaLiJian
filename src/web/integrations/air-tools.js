// 所有笔迹都以画布比例保存。实时预览、重放和导出使用同一支笔。
function renderMuseumStroke(ctx,s,w,h){
 const d=s.width*Math.min(w,h),spec=brushes[s.tool],p=s.points
 const x=p[0].x*w,y=p[0].y*h
 ctx.save()
 ctx.globalCompositeOperation='source-over'
 ctx.fillStyle=ctx.strokeStyle=s.color
 if(s.tool==='brush'){
   ctx.globalAlpha=.52;ctx.lineWidth=d;ctx.lineCap='square';ctx.lineJoin='round'
   if(p.length===1)ctx.fillRect(x-d/2,y-d/2,d,d)
   else{
     ctx.beginPath()
     for(const pt of p)ctx.lineTo(pt.x*w,pt.y*h)
     ctx.stroke()
   }
 }else{
   function print(x,y){
     if(!spec.shape){
       ctx.beginPath();ctx.arc(x,y,d/2,0,2*Math.PI);ctx.fill()
     }else{
       ctx.save();ctx.translate(x-d/2,y-d/2);ctx.scale(d/24,d/24)
       if(spec.line){ctx.lineCap='round';ctx.lineWidth=2.3;ctx.stroke(spec.shape)}
       else ctx.fill(spec.shape)
       ctx.restore()
     }
   }
   print(x,y)
   const step=Math.max(3,d*1.45)
   let next=step
   for(let i=1;i<p.length;i++){
     const a=p[i-1],dx=(p[i].x-a.x)*w,dy=(p[i].y-a.y)*h,len=Math.hypot(dx,dy)
     for(;next<=len;next+=step)print(a.x*w+dx*next/len,a.y*h+dy*next/len)
     next-=len
   }
 }
 ctx.restore()
}
function setupMuseumTools(){
 const list=window.frameElement.museum.tools
 for(const t of list){
   const spec=brushes[t.air]??={size:({brush:28,dots:16})[t.air]||54,render:renderMuseumStroke}
   Object.assign(spec,{...t,shape:t.path&&new Path2D(t.path)})
 }
}
setupMuseumTools()
function museumBrushes(nav,select){
 const tabs=document.createElement('div'),list=$('brushList')
 tabs.id='brush-kinds';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','笔刷类别')
 nav.prepend(tabs)
 const groups={basic:'普通',artists:'艺术家',stamps:'素材'}
 let group='basic'
 const last={basic:'pen'}
 function display(key){
   group=key
   for(const b of tabs.children)pressed(b,b.dataset.kind===group)
   for(const b of list.children)b.hidden=brushes[b.id].group!==group
 }
 function pick(id){
   const t=brushes[id]
   if(t.locked)return note('先完成'+(t.artist||'梵高')+'的鉴赏，就能用'+t.name+'了。')
   select(id)
 }
 for(const [key,name] of Object.entries(groups)){
   const b=document.createElement('button')
   b.type='button';b.dataset.kind=key;b.dataset.air='';b.textContent=name
   b.setAttribute('aria-label',name+(key==='stamps'?'':'笔刷'))
   b.onclick=()=>{
     const first=last[key]||Object.values(brushes).find(t=>t.group===key&&!t.locked)?.air
     if(first)pick(first)
     else{display(key);note(key==='artists'?'点头像看看怎样获得这支笔。':'完成梵高的鉴赏，就能用这些素材了。')}
   }
   tabs.append(b)
 }
 for(const spec of window.frameElement.museum.tools){
   const b=document.createElement('button')
   b.type='button';b.id=spec.air;b.dataset.air=''
   const label=(spec.artist?spec.artist+' · ':'')+spec.name+(spec.locked?'，待解锁':'')
   b.setAttribute('aria-label',label)
   if(spec.locked)b.dataset.locked='true'
   if(spec.avatar){const img=new Image();img.alt='';img.draggable=false;img.src=spec.avatar;b.append(img)}
   else b.innerHTML=spec.icon
   b.onclick=()=>pick(b.id)
   list.append(b)
 }
 return id=>{
   if(brushes[id]){
     const next=brushes[id].group
     last[next]=id
     if(group!==next||!tabs.firstChild.hasAttribute('aria-pressed'))display(next)
   }
   for(const b of list.children)pressed(b,b.id===id)
 }
}
