/* A cutout is stored once per book. A layer only carries a reference and its
   own placement, clock offset and movement. All image processing is local. */
(()=>{
'use strict';
const choices={walk:'走路',nod:'点头',jump:'跳跃',swing:'摇摆',float:'漂浮',fly:'飞行',flutter:'扇动',spin:'旋转',still:'静止'};
const textures=new WeakMap(),pause=()=>new Promise(ok=>setTimeout(ok,22));
let adjust=null,bankOpen=false,bankData,flight=null,dropBar=null;
function cleanup(){if(adjust){adjust.destroy();adjust=null}}
function cache(o){
 const asset=book.cutouts?.[o.asset];if(!asset)return;
 if(textures.has(asset))return textures.get(asset);
 const item={};textures.set(asset,item);
 item.promise=loadImage(asset.src).then(img=>{item.img=img;dirty=true;return img}).catch(()=>{item.error=true});
 return item
}
function preload(pg){
 return Promise.all([LivePages.preload(pg),...pg.layers.map(o=>o.type==='cutout'?cache(o)?.promise:o.type==='image'?imageCache(o).promise:null)])
}
const elapsed=o=>pulse.has(o)?(performance.now()-pulse.get(o))/1000:-1;
function pose(o,t){return PaperAction.pose(o,t,elapsed(o),sel===o&&!reading)}
function paint(g,o,t){const img=cache(o)?.img;if(img)PaperAction.paint(g,img,o,t,elapsed(o),sel===o&&!reading)}
function hit(o,x,y,t){
 const item=cache(o);if(!item?.img)return false;
 const im=item.img,[u,v]=PaperAction.local(o,im,x,y,t,elapsed(o),sel===o&&!reading);
 if(u<0||u>1||v<0||v>1)return false;
 if(!item.alpha){
  const f=Math.min(1,255/Math.max(im.width,im.height)),w=Math.max(1,Math.round(im.width*f)),h=Math.max(1,Math.round(im.height*f));
  const g=canvas(w,h).getContext('2d');g.drawImage(im,0,0,w,h);
  const a=g.getImageData(0,0,w,h).data,alpha=new Uint8Array(w*h);
  for(let i=0;i<alpha.length;i++)alpha[i]=a[4*i+3];
  Object.assign(item,{alpha,w,h})
 }
 const {alpha,w,h}=item,cx=Math.floor(u*w),cy=Math.floor(v*h),r=clamp(Math.round(14*w/o.w),1,9);
 for(let j=Math.max(0,cy-r);j<=Math.min(h-1,cy+r);j++)
 for(let k=Math.max(0,cx-r);k<=Math.min(w-1,cx+r);k++)if(alpha[j*w+k]>36)return true;
 return false
}
function newLayer(a,x,y,f){
 return {type:'cutout',asset:a.id,x,y,w:a.w*f,h:a.h*f,r:0,phase:a.phase,mode:a.mode,originalMode:a.mode}
}
function layers(item,mode,n=0){
 const box=picture(item,mode,n);if(!item.parts?.length)return [box];
 const s=box.w/item.w,out=[];
 if(item.base&&mode!=='material')out.push({...box,src:item.base,anim:'still',locked:true});
 for(const a of item.parts){
  const o=newLayer(a,box.x+(a.x+a.w/2-item.w/2)*s,box.y+(a.y+a.h/2-item.h/2)*s,s);
  if(box.spread)o.spread=true;
  out.push(o)
 }
 return out
}
function collect(b,items){
 const list=items.flatMap(v=>v.parts||[]);if(!list.length)return;
 b.cutouts={...Object.fromEntries(list.map(a=>[a.id,a])),...b.cutouts}
}
function prepare(model){
 model.parts.forEach((p,i)=>{
  if(p.autoImage===p.image)return;
  p.mode=PaperAction.suggest(p.image,{...p,width:model.width,height:model.height});
  p.phase=(i*2.39996+.3)%TAU;p.autoImage=p.image
 });
 return model
}
function split(raw,level){
 const {source,width,height}=raw;
 let model;
 try{if(level!=='manual')model=InkCutter.split(source,{level})}catch(e){console.warn('自动提取未完成',e)}
 if(!model?.parts?.length)model={width,height,parts:[],base:source,warning:'还没有分出独立的素材，试试圈出一个角色。'};
 return prepare(model)
}
function pack(model,source,whole){
 const d={w:model.width,h:model.height};
 if(!model.parts.length||whole){d.src=source.toDataURL('image/webp',.96);return d}
 d.parts=model.parts.map(({image,x,y,w,h,mode,phase})=>({id:uid(),src:image.toDataURL('image/webp',.96),x,y,w,h,mode,phase}));
 if(model.base)d.base=model.base.toDataURL('image/webp',.93);
 return d
}
async function unroll(item){
 const make=async src=>{let img=await loadImage(src),c=canvas(img.width,img.height);c.getContext('2d').drawImage(img,0,0);return c};
 if(!item.model){
  const a=item.packed;
  const parts=await Promise.all((a.parts||[]).map(async p=>{const image=await make(p.src);return {...p,image,autoImage:image}}));
  item.model={width:a.w,height:a.h,parts,base:a.base?await make(a.base):parts.length?null:await make(a.src),warning:item.warning};
 }
 if(!item.source)item.source=(await readPhoto(item.file)).source;
 return item
}
async function upload(files,mode){
 if(!files?.length)return;
 autoTurn=false;updateUI();
 modal('正在提取素材','<div class="cut-loading">'+icon('layers')+'<span>正在寻找画里的角色…</span></div><div class="hint">画作只在这台设备上处理。</div>');
 const token=modalToken,items=[];let bad=0;
 for(const file of files){
  if(token!==modalToken)return;
  $('.cut-loading span').textContent='正在提取第 '+(items.length+bad+1)+' / '+files.length+' 张画';
  await pause();if(token!==modalToken)return;
  try{
   const {source,w:width,h:height}=await readPhoto(file);if(token!==modalToken)return;
   const item={source,file,width,height,level:'normal',whole:false};
   item.model=split(item,'normal');
   // Bound raster memory on bulk imports. Only the open drawing needs canvases.
   if(items.length){item.packed=pack(item.model,source);item.model=item.source=null}
   items.push(item)
  }catch(e){console.warn(e);bad++}
 }
 if(token!==modalToken)return;
 if(!items.length){closeModal();toast('无法打开这张画，请换用 JPG、PNG 或 WebP 图片');return}
 review(items,mode,bad)
}
function review(items,mode,bad){
 let current=0,generation=0;
 const multiple=items.length>1;
 const count=i=>i.whole?0:(i.model||i.packed)?.parts?.length||0;
 const total=()=>items.reduce((sum,i)=>sum+count(i),0);
 const dest={left:'左页',right:'右页',append:'新一页',full:'独立跨页',material:'当前页',new:'新绘本'}[mode];
 modal('画里的素材',(multiple?'<div id="cutTabs"></div>':'')+'<div id="cutBody"></div><div class="cut-foot"><span id="cutCount" class="hint" aria-live="polite"></span><button class="pill primary" id="putPieces">'+icon('check')+(multiple?'全部放入绘本':'放入绘本')+'</button></div>','wide cut-review');
 const token=modalToken,host=$('#cutBody'),put=$('#putPieces');
 function totals(){
  $('#cutCount').textContent=(bad?bad+' 张无法读取 · ':'')+(multiple?items.length+' 张画，':'')+(total()?total()+' 个素材，将存入「我的素材」':'保留整张画')+' · '+dest
 }
 function tabs(){
  if(!multiple)return;
  const bar=$('#cutTabs');
  bar.innerHTML=items.map((i,k)=>'<button class="chip '+(k===current?'chosen':'')+'" data-item="'+k+'">第 '+(k+1)+' 张</button>').join('');
  bar.querySelector('.chosen').scrollIntoView({block:'nearest',inline:'nearest'});
  bar.onclick=async e=>{
   const b=e.target.closest('[data-item]');if(!b||+b.dataset.item===current||put.disabled)return;
   ++generation;cleanup();put.disabled=true;const prev=items[current];
   prev.warning=prev.model.warning;prev.packed=pack(prev.model,prev.source,false);prev.model=prev.source=null;
   host.innerHTML='<div class="cut-loading">正在打开画作…</div>';
   current=+b.dataset.item;const next=items[current];
   try{await unroll(next)}catch{if(token===modalToken){closeModal();toast('无法读取这张画，请重新选择')}return}
   if(token===modalToken){put.disabled=false;tabs();show()}
  }
 }
 put.onclick=async()=>{
  if(put.disabled)return;
  put.disabled=true;put.textContent='正在装入…';++generation;cleanup();
  await pause();if(token!==modalToken)return;
  try{
   const batch=items.map(i=>i.model?pack(i.model,i.source,i.whole):i.whole?i.wholeImage:i.packed);
   closeModal();select(null);reading=false;playing=true;clock=0;hide();fillAlbum(batch,mode);dirty=true;
   if(total()){openBank();toast('拖动画里的角色，松手放到下方的书页上',3700)}
   else toast('已放入原画，可用「动起来」设置动作');
   updateUI();await preload(page());dirty=true
  }catch(e){console.error(e);if(token===modalToken){put.disabled=false;put.textContent='重新放入';show()}toast('这次没能装入，试试分批选择画作')}
 };
 function show(){
  cleanup();const gen=++generation,item=items[current],m=item.model;prepare(m);
  const {width:w,height:h}=m,parts=m.parts;
  const whole=item.whole||!parts.length;
  $('#modalTitle').textContent=item.whole?'保留整张画':parts.length?'提取出 '+parts.length+' 个素材':'试试圈出角色';
  host.innerHTML='<div class="cut-spread"><div class="cut-paper"><canvas id="cutPreview" aria-label="提取动画预览"></canvas></div><div class="cut-parts">'+
   (whole?'<p class="cut-empty">'+(item.whole?'整张画会保留在书页里。':'还没有分出独立素材。点「调整拆分」，沿着角色画一圈。')+'</p>':
   '<div class="cut-title">每个素材都能单独动</div><div class="cut-list"></div>')+'</div></div>'+
   '<div class="cut-options"><button class="soft" id="adjustCut">'+icon('loop')+'调整拆分</button><button id="usePhoto" class="chip">'+(item.whole?'返回自动提取':'保留原画')+'</button><span class="hint">'+(whole?'':esc(m.warning)||(parts.length===1?'可以圈出想单独动的部分':'点击小图试一试动作'))+'</span></div>';
  $('#usePhoto').onclick=()=>{item.whole=!item.whole;if(item.whole)item.wholeImage=pack(item.model,item.source,true);show()};
  $('#adjustCut').onclick=()=>adjustView(item);
  totals();
  const preview=$('#cutPreview'),scale=Math.min(1100/w,810/h),padding=.075;
  preview.width=Math.max(1,Math.round(w*scale*(1+2*padding)));preview.height=Math.max(1,Math.round(h*scale*(1+2*padding)));
  const g=preview.getContext('2d'),start=performance.now();
  const actors=parts.map(p=>({...p,x:p.x+p.w*.5,y:p.y+p.h*.5,w:p.w,h:p.h,r:0,tap:-10}));
  if(!whole){
   const list=$('.cut-list');list.innerHTML=parts.map((p,k)=>'<div class="cut-row"><button title="试试素材 '+(k+1)+' 的动作" aria-label="试试素材 '+(k+1)+' 的动作"><canvas width="112" height="96"></canvas><small>'+(k+1)+'</small></button><select aria-label="素材 '+(k+1)+' 的动作">'+Object.entries(choices).map(([k,v])=>'<option value="'+k+'" '+(k===p.mode?'selected':'')+'>'+v+'</option>').join('')+'</select></div>').join('');
   [...list.children].forEach((el,k)=>{
    const p=parts[k],c=el.querySelector('canvas'),f=Math.min(102/p.w,86/p.h);
    c.getContext('2d').drawImage(p.image,(112-p.w*f)/2,(96-p.h*f)/2,p.w*f,p.h*f);
    el.querySelector('button').onclick=()=>respond(k);
    el.querySelector('select').onchange=e=>{actors[k].mode=p.mode=e.target.value;respond(k)}
   });
   preview.onclick=e=>{
    let [x,y]=point(e,preview,preview.width,preview.height);x=x/scale-w*padding;y=y/scale-h*padding;
    for(let i=actors.length-1;i>=0;i--){
     const a=actors[i],t=(performance.now()-start)/1000,[u,v]=PaperAction.local(a,a.image,x,y,t,t-a.tap);
     if(u>=0&&u<1&&v>=0&&v<1&&a.image.getContext('2d').getImageData(Math.floor(u*a.w),Math.floor(v*a.h),1,1).data[3]>24){respond(i);list.children[i].scrollIntoView({block:'nearest'});break}
    }
   }
  }
  function respond(i){
   actors[i].tap=(performance.now()-start)/1000;
   $$('.cut-row').forEach((b,k)=>b.classList.toggle('active',i===k));
   LivePages.soundFor(i,actors[i].mode,1)
  }
  function animate(now){
   if(token!==modalToken||gen!==generation)return;
   const t=(now-start)/1000;g.clearRect(0,0,preview.width,preview.height);
   g.save();g.scale(scale,scale);g.translate(w*padding,h*padding);
   if(whole)g.drawImage(item.source,0,0,w,h);
   else{
    if(m.base)g.drawImage(m.base,0,0,w,h);
    for(const a of actors){
     const p=PaperAction.pose(a,t,t-a.tap);
     g.save();g.translate(p.x,p.y);g.rotate(p.a);g.scale(p.sx,p.sy);PaperAction.paint(g,a.image,a,t,t-a.tap);g.restore()
    }
   }
   g.restore();if(!whole)requestAnimationFrame(animate)
  }
  requestAnimationFrame(animate)
 }
 function adjustView(item){
  const gen=++generation;item.whole=false;
  host.innerHTML='<div class="cut-options levels">'+[['coarse','少拆一些'],['normal','自动'],['fine','分得更细'],['manual','从原画圈选']].map(([k,t])=>'<button class="chip '+(k===item.level?'chosen':'')+'" data-level="'+k+'">'+t+'</button>').join('')+'</div><div id="cutEditor"></div><div class="cut-options"><button id="cutBack" class="soft">'+icon('play')+'预览动作</button><span class="hint">切换拆分方式会重新提取这张画</span></div>';
  function update(m){item.model=m;$('#modalTitle').textContent='调整拆分 · '+m.parts.length+' 个素材';totals()}
  update(item.model);
  adjust=PieceAdjust.mount($('#cutEditor'),item.model,m=>{prepare(m);update({...m,warning:''})});
  $('#cutBack').onclick=show;
  for(const b of $$('[data-level]'))b.onclick=async()=>{
   if(put.disabled||item.level===b.dataset.level)return;
   put.disabled=true;host.classList.add('waiting');await pause();
   if(token!==modalToken||gen!==generation)return;
   item.level=b.dataset.level;const m=split(item,item.level);
   update(m);adjust.reset(m);put.disabled=false;host.classList.remove('waiting');
   $$('[data-level]').forEach(el=>el.classList.toggle('chosen',el===b))
  }
 }
 tabs();show()
}

function reset(){
 bankOpen=false;bankData=null;cancelFlight();stopTracking();
 $('#pieceBank').replaceChildren()
}
function hide(){bankOpen=false;sync()}
function openBank(){
 if(!Object.keys(book.cutouts||{}).length){uploadDialog();return}
 select(null);bankOpen=true;sync();$('#pieceBank .bank-strip').scrollLeft=0
}
function sync(){
 const holder=$('#pieceBank'),has=book.cutouts&&Object.keys(book.cutouts).length;
 $('#dock [data-act=pieces]').hidden=!has;
 if(!has||reading||pen)bankOpen=false;
 if(!has&&bankData){bankData=null;holder.replaceChildren()}
 holder.hidden=!bankOpen;$('#dock').hidden=bankOpen||!!pen;
 $('#dock').classList.toggle('withBank',!!has);
 if(!bankOpen)return;
 if(bankData===book.cutouts){requestAnimationFrame(()=>holder.querySelector('.bank-strip')?.onscroll?.());return}
 bankData=book.cutouts;
 const all=Object.values(bankData);
 holder.innerHTML='<div class="bank-name"><b>我的素材</b><small>'+all.length+' 个 · 拖到画里</small></div><button class="square" aria-label="上组素材" id="bankPrev">'+icon('left')+'</button><div class="bank-strip"></div><button class="square" aria-label="下组素材" id="bankNext">'+icon('right')+'</button>'+btn('add','加页','addpage','square')+btn('hideBank','收起素材','close','square');
 const strip=holder.querySelector('.bank-strip');
 all.forEach((a,k)=>{
  const b=document.createElement('button'),im=document.createElement('img');im.loading='lazy';
  im.src=a.src;im.draggable=false;im.alt='';b.append(im);b.className='stamp';b.title='素材 '+(k+1)+' · '+choices[a.mode]+' · 拖到画里或点一下添加';b.setAttribute('aria-label','添加素材 '+(k+1));strip.append(b);
  b.oncontextmenu=e=>e.preventDefault();
  b.onpointerdown=e=>{
   if(e.button!==0||drag||flipping||flight)return;
   e.preventDefault();$('#toast').hidden=true;
   flight={id:e.pointerId,a,x:e.clientX,y:e.clientY,stamp:b};b.setPointerCapture(e.pointerId)
  };
  b.onpointermove=e=>{
   if(flight?.id!==e.pointerId)return;
   if(!flight.ghost&&Math.hypot(e.clientX-flight.x,e.clientY-flight.y)<5)return;
   if(!flight.ghost){flight.ghost=ghost(a);b.classList.add('moving');$('#app').classList.add('stamping')}
   follow(flight.ghost,e)
  };
  b.onpointerup=e=>{
   if(flight?.id!==e.pointerId)return;
   const [x,y]=point(e),tap=!flight.ghost;cancelFlight();
   if(tap)stamp(a);else if(x>=0&&y>=0&&x<=W&&y<=H)stamp(a,x,y)
  };
  b.onpointercancel=b.onlostpointercapture=()=>{if(flight?.stamp===b)cancelFlight()};
  b.onclick=e=>{if(e.detail===0&&!flight)stamp(a)}
 });
 const prev=$('#bankPrev'),next=$('#bankNext'),step=dir=>strip.scrollBy({left:Math.max(64,strip.clientWidth*.82)*dir,behavior:'smooth'});
 prev.onclick=()=>step(-1);next.onclick=()=>step(1);
 const arrows=()=>{prev.disabled=strip.scrollLeft<=1;next.disabled=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-1};
 strip.onscroll=arrows;requestAnimationFrame(arrows);
 strip.onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();strip.scrollLeft+=e.deltaY}}
}
function ghost(a){
 const im=document.createElement('img');im.src=a.src;im.className='moving-piece';im.alt='';document.body.append(im);return im
}
function follow(el,e){el.style.left=e.clientX+'px';el.style.top=e.clientY+'px'}
function cancelFlight(){if(flight){flight.stamp.classList.remove('moving');flight.ghost?.remove();flight=null;$('#app').classList.remove('stamping')}}
function stamp(a,x=hasArt(page(),'left')?1170:405,y=500){
 if(reading||flipping||drag)return;
 const o=newLayer(a,x,y,clamp(Math.max(a.w,a.h)*.7,220,375)/Math.max(a.w,a.h));
 o.phase=Math.random()*TAU;clampObject(o);playing=true;change(()=>page().layers.push(o));
 select(null);pulse.set(o,performance.now());dirty=true
}
function previewThumb(c,pg){
 preload(pg).then(()=>{if(c.isConnected)render(c.getContext('2d'),pg,0)}).catch(()=>{})
}
function destination(pg,n,large){
 const b=document.createElement('button');b.dataset.to=n;b.className='destination';b.disabled=n===idx;
 b.title=pg?'第 '+(n+1)+' 页':'新建一页';
 if(pg){
  const c=canvas(large?360:148,large?234:96);b.append(c);previewThumb(c,pg)
 }else b.innerHTML=icon('plus');
 const span=document.createElement('span');span.textContent=pg?(b.disabled?'当前页':large?b.title:n+1):'新页';b.append(span);
 return b
}
async function copyTo(o,n,back){
 if(!o||n===idx||n<0||n>book.pages.length)return;
 remember(back);if(n===book.pages.length)book.pages.push(blank());
 const pg=book.pages[n],clone={...o,spread:false,phase:Math.random()*TAU};
 const left=!hasArt(pg,'left')||hasArt(pg,'right')&&o.x<800;
 const f=Math.min(1,470/Math.max(o.w,o.h));clone.w*=f;clone.h*=f;
 clone.x=left?418:1172;clone.y=490;pg.layers.push(clone);playing=true;
 select(null);await go(n);committed();pulse.set(clone,performance.now());
 toast('已复制到第 '+(n+1)+' 页，原页已保留');dirty=true
}
function send(o){
 if(o?.type!=='cutout')return;
 modal('复制到其他书页','<div class="hint">选一页，原来的素材会留在原处。</div><div class="send-grid"></div>','wide');
 const grid=$('.send-grid');
 [...book.pages,null].forEach((pg,n)=>{let el=destination(pg,n,true);grid.append(el);el.onclick=()=>{closeModal();copyTo(o,n)}})
}
function track(e,o){
 if(!dropBar){
  $('#toast').hidden=true;$('#floatbar').hidden=true;
  const row=document.createElement('div');row.id='dropPages';
  row.innerHTML='<div>拖到其他书页即可复制</div><div class="drop-row"></div>';
  document.body.append(row);const grid=row.lastElementChild;
  [...book.pages,null].forEach((pg,n)=>grid.append(destination(pg,n,false)));
  grid.scrollLeft=grid.children[idx].offsetLeft-grid.clientWidth/2;
  dropBar={row,grid,im:ghost(book.cutouts[o.asset]),over:null};dropBar.im.hidden=true
 }
 dropBar.x=e.clientX;dropBar.y=e.clientY;
 const r=art.getBoundingClientRect(),im=dropBar.im;
 im.hidden=e.clientY<=r.bottom&&e.clientY>=r.top&&e.clientX>=r.left&&e.clientX<=r.right;
 if(!im.hidden)follow(im,e);
 targetAt()
}
function targetAt(){
 if(!dropBar)return;
 const {grid,x,y,over}=dropBar,r=grid.getBoundingClientRect();
 const b=document.elementFromPoint(x,y)?.closest('#dropPages [data-to]:not(:disabled)');
 if(b!==over){over?.classList.remove('over');b?.classList.add('over');dropBar.over=b}
 const edge=Math.min(46,r.width*.12),dx=x>r.right-edge?1:x<r.left+edge?-1:0;
 if(dropBar.timer)cancelAnimationFrame(dropBar.timer);
 if(dx&&y>r.top-22&&y<r.bottom+16){
  let old=grid.scrollLeft;grid.scrollLeft+=dx*5;if(old!==grid.scrollLeft)dropBar.timer=requestAnimationFrame(targetAt)
 }
}
function stopTracking(){
 if(!dropBar)return;
 cancelAnimationFrame(dropBar.timer);dropBar.im.remove();dropBar.row.remove();dropBar=null;
 $('#floatbar').hidden=!sel||reading||!!pen
}
function finish(e,d){
 if(!dropBar)return false;
 const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('#dropPages [data-to]:not(:disabled)'),[x,y]=point(e);
 stopTracking();
 if(e.type==='pointercancel'||target||x<0||x>W||y<0||y>H){
  [d.o.x,d.o.y]=d.start;select(null);dirty=true;render();
  if(target&&e.type==='pointerup')copyTo(d.o,Number(target.dataset.to),d.back);
  return true
 }
 return false
}
window.addEventListener('resize',()=>{if(bankOpen)$('#pieceBank .bank-strip')?.onscroll?.()});
window.Pieces={choices,cache,preload,pose,paint,hit,layers,collect,cleanup,reset,upload,sync,show:openBank,hide,track,finish,send};
})();
