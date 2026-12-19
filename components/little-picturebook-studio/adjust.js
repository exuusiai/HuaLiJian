/* Optional correction pass. Geometry stays in the source drawing's pixels. */
(()=>{
 'use strict';
 const {min,max,floor,ceil,round}=Math, bound=(n,a,b)=>max(a,min(b,n));
 function surface(w,h){
  const c=document.createElement('canvas');c.width=max(1,ceil(w));c.height=max(1,ceil(h));return c
 }
 function area(p){return p.w*p.h}
 function extent(parts){
  const x=floor(min(...parts.map(p=>p.x))),y=floor(min(...parts.map(p=>p.y)));
  return {x,y,w:ceil(max(...parts.map(p=>p.x+p.w)))-x,h:ceil(max(...parts.map(p=>p.y+p.h)))-y}
 }
 function cropped(c,x,y,meta={}){
  const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;
  let l=w,r=-1,t=h,b=-1;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   if(d[(j*w+i)*4+3]<3)continue;
   l=min(l,i);r=max(r,i);t=min(t,j);b=max(b,j)
  }
  if(r<l||b<t)return null;
  const image=surface(r-l+1,b-t+1);image.getContext('2d').drawImage(c,-l,-t);
  return {...meta,image,x:x+l,y:y+t,w:image.width,h:image.height}
 }
 function merged(parts){
  const {x,y,w,h}=extent(parts),out=surface(w,h),c=out.getContext('2d');
  for(const p of parts)c.drawImage(p.image,p.x-x,p.y-y,p.w,p.h);
  const mode=parts.reduce((a,b)=>area(a)>area(b)?a:b).mode;
  return cropped(out,x,y,{mode:mode||'float'})
 }
 function selection(points,width,height){
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const x=max(0,floor(min(...xs))),y=max(0,floor(min(...ys)));
  const w=min(width,ceil(max(...xs)))-x,h=min(height,ceil(max(...ys)))-y;
  if(w<3||h<3)return null;
  const c=surface(w,h).getContext('2d');
  c.beginPath();for(const v of points)c.lineTo(v[0]-x,v[1]-y);c.closePath();c.fill('evenodd');
  const d=c.getImageData(0,0,w,h).data,bits=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++)bits[i]=+(d[i*4+3]>127);
  return {x,y,w,h,bits}
 }
 // A hard ownership edge avoids duplicate strokes or a ghost in the parent.
 function cut(p,mask){
  const l=max(0,mask.x-p.x),r=min(p.w,mask.x+mask.w-p.x),
        t=max(0,mask.y-p.y),b=min(p.h,mask.y+mask.h-p.y);
  if(l>=r||t>=b)return null;
  const keep=surface(p.w,p.h),take=surface(r-l,b-t);
  const a=keep.getContext('2d'),g=take.getContext('2d');
  a.drawImage(p.image,0,0,p.w,p.h);
  const before=a.getImageData(l,t,take.width,take.height),after=g.createImageData(take.width,take.height);
  const data=before.data,dst=after.data;
  let mass=0;
  for(let j=0;j<take.height;j++)for(let i=0;i<take.width;i++){
   if(!mask.bits[(p.y+t+j-mask.y)*mask.w+p.x+l+i-mask.x])continue;
   const k=(j*take.width+i)*4;
   if(!data[k+3])continue;
   dst[k]=data[k];dst[k+1]=data[k+1];dst[k+2]=data[k+2];dst[k+3]=data[k+3];
   mass+=data[k+3];data[k+3]=0
  }
  if(mass<255*3)return null;
  a.putImageData(before,l,t);g.putImageData(after,0,0);
  return {keep,take:{x:p.x+l,y:p.y+t,w:take.width,h:take.height,image:take,mode:p.mode},mass}
 }
 function separate(model,selected,points){
  const {width,height,parts}=model,m=selection(points,width,height);
  if(!m)return {error:'画个大一点的圈，围住想单独动的部分。'};
  // With no explicit selection the most enclosed layer is the target.
  // With a selection, only those layers may lose pixels.
  let cuts=[];
  parts.forEach((p,i)=>{
   if(selected.size&&!selected.has(i))return;
   const obj=cut(p,m);if(obj)cuts.push({...obj,i})
  });
  if(!selected.size&&cuts.length>1)cuts=[cuts.reduce((a,b)=>a.mass>b.mass?a:b)];
  let base=model.base;
  const stamps=[];
  if(base&&!selected.size&&!cuts.length){
   const area=cut({x:0,y:0,w:width,h:height,image:base},m);
   if(area){base=area.keep;stamps.push(area.take)}
  }
  if(!cuts.length&&!stamps.length)return {error:selected.size?'请圈住已选素材的一部分。':'这里没有画到内容，请换个地方画圈。'};
  const result=parts.slice();
  for(const {i,take,keep} of cuts){
   const prev=parts[i];
   result[i]=cropped(keep,prev.x,prev.y,prev);
   stamps.push(take)
  }
  if(cuts.length===1&&!result[cuts[0].i]&&base===model.base)return {error:'已经是一整块了，试试只圈其中一部分。'};
  const output=merged(stamps);if(!output)return {error:'请沿角色边缘重新画一圈。'};
  const next=result.filter(Boolean);next.push(output);
  return {model:{...model,parts:next,base},pick:next.length-1}
 }
 const paths={
  loop:'M12 19C6 19 2 16 2 11S6 3 12 3s10 3 10 8-4 8-9 8M8 17a2 2 0 1 0 0 4 2 2 0 1 0 0-4M7 21l-4 2',
  join:'M9 3H3v18h6M15 3h6v18h-6M7 9l3 3-3 3m10-6-3 3 3 3',
  remove:'M4 7h16M6 7l1 14h10l1-14m-9 0V3h6v4m-5 4v6m4-6v6',
  back:'M10 6l-6 5 6 5m-6-5h10q7 0 6 8'
 };
 function tool(key,name){
  return '<button type="button" data-adjust="'+key+'" title="'+name+'"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[key]+'"/></svg><span>'+name+'</span></button>'
 }
 function mount(host,initial,onChange=()=>{}){
  const root=document.createElement('div');root.className='piece-adjust';
  root.innerHTML='<div class="pa-paper"><div class="pa-stage"><canvas aria-label="画作中的角色和素材"></canvas><canvas aria-hidden="true"></canvas><div class="pa-numbers"></div></div></div>'+
    '<div class="pa-tools">'+tool('loop','圈出角色')+tool('join','合并')+tool('remove','移除')+tool('back','撤销')+'</div>'+
    '<div class="pa-hint" role="status" aria-live="polite"></div>';
  host.replaceChildren(root);
  const stage=root.querySelector('.pa-stage'),[pic,overlay]=stage.querySelectorAll('canvas'),labels=root.querySelector('.pa-numbers'),
        msg=root.querySelector('.pa-hint'),get=k=>root.querySelector('[data-adjust="'+k+'"]'),
        lasso=get('loop'),join=get('join'),remove=get('remove'),back=get('back');
  let model=initial,selected=new Set(),history=[],drawing=false,path=null,reader=null;
  function paint(){
   const {width,height,parts,base}=model;if(!width||!height)return;
   stage.style.aspectRatio=width+' / '+height;
   const ratio=width/height;
   stage.style.width='min(100%, '+ratio*37+'dvh, '+ratio*345+'px)';
   const scale=min(1600/width,850/height);
   pic.width=overlay.width=max(1,round(width*scale));pic.height=overlay.height=max(1,round(height*scale));
   const g=pic.getContext('2d');g.scale(pic.width/width,pic.height/height);g.imageSmoothingQuality='high';
   if(base)g.drawImage(base,0,0,width,height);
   for(const p of parts)g.drawImage(p.image,p.x,p.y,p.w,p.h);
   labels.replaceChildren();
   parts.forEach((p,i)=>{
    const b=document.createElement('button');b.className='pa-badge';b.type='button';b.textContent=i+1;
    b.title='选择第 '+(i+1)+' 个素材';b.setAttribute('aria-label',b.title);
    b.onclick=()=>toggle(i);labels.append(b)
   })
  }
  function marks(){
   if(!model)return;
   const {width,height,parts}=model,w=stage.clientWidth,h=stage.clientHeight;
   if(!w||!h)return;
   const sx=w/width,sy=h/height,c=overlay.getContext('2d');
   c.setTransform(overlay.width/w,0,0,overlay.height/h,0,0);c.clearRect(0,0,w,h);
   const placed=[];
   parts.forEach((p,i)=>{
    const x=p.x*sx,y=p.y*sy,a=p.w*sx,b=p.h*sy;
    if(!drawing){
     const badge=labels.children[i];
     const choices=[[x,y],[x+a,y],[x,y+b],[x+a,y+b],[x+a/2,y],[x+a/2,y+b],[x,y+b/2],[x+a,y+b/2]];
     const candidates=choices.map(([u,v])=>[bound(u,11,w-11),bound(v,11,h-11)]);
     const [u,v]=candidates.find(([px,py])=>placed.every(([qx,qy])=>Math.hypot(px-qx,py-qy)>24))||candidates[0];
     placed.push([u,v]);badge.style.left=u+'px';badge.style.top=v+'px';badge.setAttribute('aria-pressed',selected.has(i)+'');
    }
    if(selected.has(i)){
     c.save();c.fillStyle='#ffb43c16';c.fillRect(x,y,a,b);c.strokeStyle='#fffdf7';c.lineWidth=3;c.strokeRect(x,y,a,b);
     c.strokeStyle='#8e5120';c.lineWidth=1.8;c.setLineDash([6,3]);c.strokeRect(x,y,a,b);c.restore()
    }
   });
   if(path?.points.length){
    c.save();c.beginPath();for(const [x,y] of path.points)c.lineTo(x*sx,y*sy);
    c.fillStyle='#f3af4939';c.fill('evenodd');c.lineJoin=c.lineCap='round';
    c.lineWidth=4;c.strokeStyle='#fffdf8';c.stroke();c.strokeStyle='#784219';c.lineWidth=2;c.setLineDash([6,4]);c.stroke();c.restore()
   }
  }
  function refresh(note){
   stage.classList.toggle('pa-loop',drawing);lasso.setAttribute('aria-pressed',drawing+'');
   lasso.disabled=!model.parts.length&&!model.base;
   lasso.querySelector('span').textContent=lasso.title=drawing?'取消圈选':'圈出角色';
   join.disabled=drawing||selected.size<2;remove.disabled=drawing||!selected.size;back.disabled=drawing||!history.length;
   const n=selected.size;
   msg.textContent=note||(drawing?(n?'沿着已选素材中想分开的部分画一圈。':'沿着想提取的角色画一圈，松手即可。'):
    n?'选中 '+n+' 个素材，点空白取消选择。':model.parts.length?'点画面或编号选择素材，可以多选合并。':'用「圈出角色」沿着角色画一圈。');
   marks()
  }
  function commit(next,pick,note){
   history.push({model,selected});if(history.length>8)history.shift();
   model=next;selected=new Set(pick==null?[]:[pick]);drawing=false;path=null;paint();refresh(note);onChange(model)
  }
  function toggle(i){
   if(drawing)return;
   if(i<0)selected.clear();
   else if(selected.has(i))selected.delete(i);
   else selected.add(i);
   refresh()
  }
  function point(e){
   const rect=stage.getBoundingClientRect();
   return [bound((e.clientX-rect.left)/rect.width,0,1)*model.width,bound((e.clientY-rect.top)/rect.height,0,1)*model.height]
  }
  function find([x,y]){
   const radius=max(1,ceil(4*model.width/stage.clientWidth));
   let best=-1;
   for(let i=model.parts.length-1;i>=0;i--){
    const p=model.parts[i],u=floor(x-p.x),v=floor(y-p.y);
    if(u<0||v<0||u>=p.w||v>=p.h)continue;
    if(!p.image?.getContext)return i;
    const ctx=p.image.getContext('2d');
    if(ctx.getImageData(u,v,1,1).data[3]>30)return i;
    if(best>=0)continue;
    const x0=max(0,u-radius),y0=max(0,v-radius),w=min(p.w,u+radius+1)-x0,h=min(p.h,v+radius+1)-y0;
    const data=ctx.getImageData(x0,y0,w,h).data;
    for(let j=3;j<data.length;j+=4)if(data[j]>70){best=i;break}
   }
   return best
  }
  pic.onpointerdown=e=>{
   if(path||e.button!==0)return;
   if(drawing)e.preventDefault();
   pic.setPointerCapture(e.pointerId);path={id:e.pointerId,points:[point(e)],x:e.clientX,y:e.clientY}
  };
  pic.onpointermove=e=>{
   if(!path||e.pointerId!==path.id||!drawing)return;
   const p=point(e),q=path.points.at(-1);
   if(Math.hypot(p[0]-q[0],p[1]-q[1])<.8*model.width/stage.clientWidth)return;
   path.points.push(p);marks()
  };
  pic.onpointerup=e=>{
   if(!path||path.id!==e.pointerId)return;
   const p=path;path=null;
   if(!drawing){if(Math.hypot(p.x-e.clientX,p.y-e.clientY)<10)toggle(find(point(e)));return}
   p.points.push(point(e));
   if(p.points.length<4){refresh('沿着角色边缘拖动画一个圈。');return}
   const out=separate(model,selected,p.points);
   if(out.error){refresh(out.error);return}
   commit(out.model,null,'第 '+(out.pick+1)+' 个素材圈好了，可以继续圈选。')
  };
  pic.onpointercancel=pic.onlostpointercapture=e=>{if(path?.id===e.pointerId){path=null;marks()}};
  lasso.onclick=()=>{drawing=!drawing;path=null;refresh()};
  join.onclick=()=>{
   if(selected.size<2)return;
   const others=model.parts.filter((_,i)=>!selected.has(i)),p=merged(model.parts.filter((_,i)=>selected.has(i)));
   if(!p){refresh('这里没有可以合并的素材。');return}
   commit({...model,parts:others.concat(p)},others.length,'合并好了，它们会一起动。')
  };
  remove.onclick=()=>{
   if(!selected.size)return;
   commit({...model,parts:model.parts.filter((_,i)=>!selected.has(i))},null,'已移除，点「撤销」可以找回来。')
  };
  back.onclick=()=>{
   if(!history.length)return;
   const old=history.pop();model=old.model;selected=old.selected;drawing=false;path=null;paint();refresh();onChange(model)
  };
  root.onkeydown=e=>{
   if(e.key==='Escape'&&(drawing||selected.size)){
    e.stopPropagation();if(drawing)drawing=false;else selected.clear();path=null;refresh()
   }
  };
  if(typeof ResizeObserver!=='undefined'){
   reader=new ResizeObserver(()=>marks());reader.observe(stage)
  }
  paint();refresh();
  return {
   destroy(){reader?.disconnect();path=null;history=[];model=null;root.remove()},
   reset(next){history=[];model=next;selected=new Set();path=null;drawing=false;paint();refresh()}
  }
 }
 window.PieceAdjust={mount};
})();
