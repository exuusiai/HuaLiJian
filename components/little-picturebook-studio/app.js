'use strict';
const W=1600,H=1040,TAU=Math.PI*2,clamp=(a,b,c)=>Math.min(c,Math.max(b,a)),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8),
 art=$('#art'), ctx=art.getContext('2d'), mark=$('#marks').getContext('2d'), time=$('#time'), hiddenFile=$('#file'),
 stickers=[],storeImages=new Map(),pulse=new WeakMap(),fontBody='"Kaiti SC",STKaiti,KaiTi,"Noto Serif CJK SC",serif',fontSans='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif',
 colors=['#47372b','#3969dc','#19a1ab','#4da855','#ffbe32','#ef6b32','#e44054','#ab67cf','#ffffff'];
function loadImage(src){return new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(Error('图片读取失败'));i.src=src})}
async function loadArt(){
 for(let s of Stickers){let c=canvas(340,340),g=c.getContext('2d');g.scale(1.7,1.7);s.draw(g);stickers.push(c)}
}
let inkDirty=false;
let embedded=JSON.parse($('#bookData').textContent),book,idx=0,db=null,reading=false,autoTurn=false,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,clock=0,lastFrame=0,scrub=false,sel=null,drag=null,pen=null,flipping=false,dirty=true,ready=false,historyBack=[],historyNext=[],activeTool='',pendingImage=null;
const page=()=>book.pages[idx],blank=()=>({layers:[],effect:'none'}),newBook=(title,pages)=>({id:uid(),title,pages,updated:Date.now(),format:2}),
 tx=(text,x,y,size=39,extra={})=>({type:'text',text,x,y,w:640,h:1,size,color:colors[0],font:0,r:0,mode:'still',...extra}) ;
function album(title='我的绘本集'){
 const b=newBook(title,[{...blank(),cover:true}]);b.format=2;return b
}
function hasArt(pg,side){
 const left=side==='left';
 if(pg.scenes?.[left?0:1]||pg.scenes?.length===1&&pg.scenes[0])return true;
 return (left&&pg.cover)||pg.layers.some(o=>{
  if(o.type==='ink')return o.strokes.some(s=>!s.eraser&&s.points.some(([x])=>left?x<800:x>800));
  if(o.spread)return true;
  return left?o.x-o.w/2<780:o.x+o.w/2>820
 })
}
function showSlots(){
 if(!book)return;
 const pg=page(),off=reading||!!pen||!!sel||flipping;
 $('#leftSlot').hidden=off||hasArt(pg,'left');$('#rightSlot').hidden=off||hasArt(pg,'right');
 $('#sign').hidden=off||!pg.cover||!!book.author||pg.layers.some(l=>l.x<800||l.type==='ink')
}
function plate(g,b){
 g.save();g.translate(400,492);g.textAlign='center';g.textBaseline='middle';
 g.strokeStyle='#a27f51';g.lineCap='round';g.lineJoin='round';
 g.lineWidth=3;g.beginPath();
 for(let side of [-1,1]){g.moveTo(0,-106);g.quadraticCurveTo(side*17,-124,side*45,-119);g.lineTo(side*45,-165);g.quadraticCurveTo(side*17,-170,0,-154);g.lineTo(0,-106);g.moveTo(side*55,-157);g.lineTo(side*55,-109);g.quadraticCurveTo(side*26,-114,side*4,-99)}
 g.stroke();
 let name=b.title, chars=Array.from(name),size=Math.max(36,Math.min(78,570/Math.min(14,chars.length))),rows=Math.ceil(chars.length/14),len=Math.ceil(chars.length/rows);
 g.font='600 '+size+'px "Songti SC","STSong","Noto Serif CJK SC",serif';g.fillStyle='#57422e';
 if('letterSpacing' in g)g.letterSpacing='5px';
 for(let j=0;j<rows;j++)g.fillText(chars.slice(j*len,(j+1)*len).join(''),2,(j-(rows-1)/2)*size*1.25,630);
 g.strokeStyle='#b49a74';g.lineWidth=1.55;g.beginPath();g.moveTo(-88,104);g.lineTo(-16,104);g.moveTo(16,104);g.lineTo(88,104);g.stroke();
 g.fillStyle='#b49a74';g.beginPath();g.moveTo(-6,104);g.lineTo(0,98);g.lineTo(6,104);g.lineTo(0,110);g.closePath();g.fill();
 if(b.author){g.fillStyle='#766047';g.font='400 36px '+fontBody;g.fillText(b.author,0,182,520)}
 g.restore()
}
function plateDialog(focusAuthor=false){
 modal('绘本信息','<label for="nameInput">绘本名称</label><input type="text" id="nameInput" maxlength="48" value="'+esc(book.title)+'"><label for="authorInput">署名</label><input type="text" id="authorInput" maxlength="24" placeholder="小画家的名字或昵称（选填）" value="'+esc(book.author)+'"><div class="row space">'+btn('noPlate','留白左页','','soft')+btn('setPlate','完成','check','pill primary')+'</div>');
 const target=$(focusAuthor?'#authorInput':'#nameInput');target.focus();target.select()
}
function linesFor(o){
 const font=(o.headline?'900 ':'600 ')+o.size+'px '+(o.font===1?fontSans:fontBody);ctx.font=font;
 const lines=[];let max=1;
 for(let para of o.text.split('\n')){
 let l='';for(const ch of para){if(l&&ctx.measureText(l+ch).width>o.w){lines.push(l);l=''}l+=ch}lines.push(l)}
 for(let l of lines)max=Math.max(max,ctx.measureText(l).width);
 return {lines,font,max}
}
function layoutText(o){if(o.type!=='text')return;o.info=linesFor(o);o.h=o.info.lines.length*o.size*(o.headline?1.25:1.74);o.tw=o.info.max}
function label(g,o){
 if(!o.info)layoutText(o);
 const {lines,font}=o.info;
 g.textAlign='center';g.textBaseline='middle';g.font=font;g.fillStyle=o.color;
 lines.forEach((l,i)=>g.fillText(l,0,(i-(lines.length-1)*.5)*(o.h/lines.length),o.w))
}
function imageCache(o){
 let item=storeImages.get(o.src);
 if(!item){
 item={};storeImages.set(o.src,item);item.promise=loadImage(o.src).then(img=>{item.img=img;dirty=true;return img}).catch(()=>{item.error=true;dirty=true});
 if(storeImages.size>6)for(const key of storeImages.keys()){if(!page().layers.some(l=>l.src===key)){storeImages.delete(key);break}}
 }
 return item
}
// 编辑时用新数组替换圈选。每个图片层独立缓存，避免相同原图的不同圈选相互覆盖。
function motionCache(o){
 const asset=imageCache(o);if(!asset.img)return
 const layers=asset.layers??=new WeakMap()
 let item=layers.get(o)
 if(!item||item.img!==asset.img||item.regions!==o.regions){
   const anim=ArtMotion.prepare(asset.img,o.regions||[])
   item={img:asset.img,regions:o.regions,anim,c:canvas(anim.width,anim.height)}
   layers.set(o,item)
 }
 return item
}
function stroke(g,s){
 if(s.eraser)g.globalCompositeOperation='destination-out';
 g.lineJoin='round';g.lineCap='round';g.lineWidth=s.size;g.strokeStyle=s.color;
 g.beginPath();g.moveTo(...s.points[0]);for(let p of s.points)g.lineTo(...p);if(s.points.length===1)g.lineTo(s.points[0][0]+.5,s.points[0][1]);g.stroke()
}
const inkCache=new WeakMap();
function renderInk(o){let c=inkCache.get(o);if(!c){c=canvas(W,H);let g=c.getContext('2d');for(let s of o.strokes){g.save();stroke(g,s);g.restore()}inkCache.set(o,c)}return c}
function pose(o,t,i){
 if(o.type==='cutout')return Pieces.pose(o,t);
 let dx=0,dy=0,a=0,s=1,f=Math.sin(t*TAU/4+i),h=Math.cos(t*TAU/6+i),j=1-Math.pow(2*((t/2)%1)-1,2);
 if(sel!==o||reading)switch(o.mode){
 case 'jump':dy=-j*Math.min(94,o.h*.29)+22;a=f*.13;break;
 case 'swing':a=.27*f;break;
 case 'spin':a=t*TAU/6;break;
 case 'float':dy=f*30;a=.055*h;break;
 case 'fly':dx=60*h;dy=33*f;a=.14*f;break;
 }
 let burst=(performance.now()-(pulse.get(o)||-5000))/1100,boost=burst<1?Math.sin(Math.max(0,burst)*Math.PI)**2:0;
 if(o.type!=='image'){s+=.13*boost;a+=.21*boost;dy-=25*boost}
 return {x:o.x+dx,y:o.y+dy,a:o.r*Math.PI/180+a,s,boost}
}
function drawLayer(g,o,t,i){
 if(o.type==='ink'){g.drawImage(renderInk(o),0,0);return}
 const p=pose(o,t,i);g.save();g.translate(p.x,p.y);g.rotate(p.a);g.scale(p.sx??p.s,p.sy??p.s);
 const pic=im=>g.drawImage(im,-o.w/2,-o.h/2,o.w,o.h);
 if(o.type==='cutout')Pieces.paint(g,o,t);
 else if(o.type==='image'){
 const item=o.anim==='still'?imageCache(o):motionCache(o);
 if(o.anim==='still'){if(item.img)pic(item.img)}else if(item){ArtMotion.draw(item.c.getContext('2d'),item.anim,t+p.boost*.6,o.anim);pic(item.c)}
 }else if(o.type==='character'){
  const elapsed=(performance.now()-(pulse.get(o)||-100000))/1000;
  Cast.draw(g,o,o.mode==='still'?.38:t,elapsed)
 }else if(o.type==='sticker')pic(stickers[o.key]);
 else if(o.type==='text')label(g,o);
 g.restore()
}
function effects(g,fx,t,cover=page().cover){
 if(fx==='none'||!fx)return;
 g.save();
 if(fx==='night'){const grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,'rgba(50,60,177,'+(.21+.13*Math.sin(t*TAU/12))+')');grad.addColorStop(.7,'#ea92b42c');grad.addColorStop(1,'#fbd28232');g.fillStyle=grad;g.fillRect(0,0,W,H)}
 for(let i=0;i<32;i++){let k=(i*.366+t/12*(1+i%2))%1,x=(cover?820+((433*i)%742):35+((433*i)%1520))+Math.cos(t*TAU/6+i)*16,y=(1-k)*1080-20;
 g.save();g.translate(x,fx==='snow'?H-y:y);let s=4+i%11;g.globalAlpha=Math.min(.85,Math.sin(Math.PI*k)*1.5)*(.75+.25*Math.sin(t*TAU/3+i));g.beginPath();
 if(fx==='snow'||fx==='bubble'){g.arc(0,0,s,0,TAU);g.strokeStyle='#74baec';g.lineWidth=2.8;g.fillStyle=fx==='snow'?'#d2ebff':'#d2f5ff66';g.fill();if(fx==='bubble'){g.stroke();g.beginPath();g.arc(-s*.34,-s*.38,s*.2,0,TAU);g.fillStyle='#fbfeff';g.fill()}}
 else{g.rotate(.43*Math.sin(i+t*TAU/4));g.fillStyle=i%3?'#ffb314':'#fc8846';g.moveTo(0,-s*1.4);g.quadraticCurveTo(0,0,s,0);g.quadraticCurveTo(0,0,0,s*1.4);g.quadraticCurveTo(0,0,-s,0);g.quadraticCurveTo(0,0,0,-s*1.4);g.fill()}
 g.restore()}
 g.restore()
}
function render(g=ctx,pg=page(),t=clock){
 g.save();g.scale(g.canvas.width/W,g.canvas.height/H);g.fillStyle='#fffcf4';g.fillRect(0,0,W,H);
 if(pg.cover)plate(g,book);
 LivePages.render(g,pg,g===ctx);
 pg.layers.forEach((o,i)=>drawLayer(g,o,t,i));effects(g,pg.effect,t,pg.cover);g.restore();
 if(g===ctx){dirty=inkDirty=false;drawSelection();showSlots()}
}

function getDB(){return new Promise((ok,no)=>{const req=indexedDB.open('little-drawing-books',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('books',{keyPath:'id'});req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)})}
function query(op,v){return new Promise((ok,no)=>{if(!db)return no(Error('无法访问本地书架'));const tr=db.transaction('books',op==='getAll'||op==='get'?'readonly':'readwrite'),s=tr.objectStore('books'),q=v===undefined?s[op]():s[op](v);
 tr.oncomplete=()=>ok(q.result);tr.onabort=tr.onerror=()=>no(tr.error)})}
// Only the hosted studio resumes its own saved book. A downloaded book
// always opens to the exact edition that was exported.
const resumeStudio=embedded&&!embedded.id&&/^https?:$/.test(location.protocol);
const resumeKey='little-drawing-books:recent';
let storageWarn=false,sessionBooks=new Map();
async function persist(b=book){
 if(!b)return; b.format=2;b.updated=Date.now();sessionBooks.set(b.id,b);
 try{await query('put',b);
 if(resumeStudio&&b===book)try{
  if(b.cutouts)localStorage.setItem(resumeKey,JSON.stringify({id:b.id,idx}));
  else localStorage.removeItem(resumeKey)
 }catch{}
 return true}catch{if(!storageWarn)toast('浏览器未能保存，请下载动态绘本留存',4000);storageWarn=true;return false}
}
function snapshot(){
 // 已完成的笔画不再改写。圈选和文字排版在编辑器中整份替换，历史仍需独立的坐标和行数组。
 function copyLayer(o){
   const layer={...o}
   if(o.type==='ink')layer.strokes=o.strokes.slice()
   if(o.type==='image')layer.regions=o.regions?.map(r=>
     Array.isArray(r?.points)?{...r,points:r.points.map(p=>p.slice())}:structuredClone(r))??o.regions
   if(o.artBox)layer.artBox={...o.artBox}
   if(o.info)layer.info={...o.info,lines:o.info.lines.slice()}
   return layer
 }
 const pages=book.pages.map(p=>({...p,layers:p.layers.map(copyLayer)}))
 return {idx,book:{...book,pages}}
}
function remember(s=snapshot()){historyBack.push(s);if(historyBack.length>28)historyBack.shift();historyNext=[]}
function committed(){dirty=true;updateUI();persist()}
function change(fn){remember();fn();committed()}
function undo(rev){
 const a=rev?historyNext:historyBack,b=rev?historyBack:historyNext;
 if(!a.length)return;b.push(snapshot());let s=a.pop();idx=s.idx;book=s.book;select(null);committed()
}
function select(o){
 sel=o;showSlots();dirty=true;const bar=$('#floatbar');bar.hidden=!o||reading||!!pen;
 if(bar.hidden)return;
 bar.innerHTML=(o.type==='text'?btn('editText','编辑文字','type','square'):'')+btn('magic','动画','wand','square')+btn('smaller','缩小','minus','square')+btn('bigger','放大','plus','square')+btn('rotate','旋转','rotate','square')+btn('top','移到最上层','layers','square')+btn('duplicate','复制','copy','square')+(o.type==='cutout'?btn('send','复制到其他书页','grid','square'):'')+btn('delete','删除','trash','square danger')+btn('deselect','完成','check','square done');
 placeBar()
}
function placeBar(){
 if(!sel||$('#floatbar').hidden)return;
 const bar=$('#floatbar'),w=$('#book').clientWidth,h=$('#book').clientHeight,box=bounds(sel),r=bar.offsetWidth/2,bt=bar.offsetHeight;
 let y=(sel.y-box.h/2)*h/H-bt-9;if(y<0)y=(sel.y+box.h/2)*h/H+12;if(y>h-bt+10)y=8;
 bar.style.left=clamp(sel.x*w/W,Math.min(w/2,r+4),Math.max(w/2,w-r-4))+'px';bar.style.top=y+'px'
}
function bounds(o){
 if(o.type==='text'&&!o.info)layoutText(o);return {w:(o.type==='text'?(o.headline?o.w:o.tw):o.w)+25,h:o.h+25}
}
function drawSelection(){
 mark.clearRect(0,0,W,H);
 if(sel&&!reading&&!pen){
 let o=sel,{w,h}=bounds(o);mark.save();mark.translate(o.x,o.y);mark.rotate(o.r*Math.PI/180);mark.setLineDash([13,9]);mark.strokeStyle='#a87442dc';mark.lineWidth=3;mark.strokeRect(-w/2,-h/2,w,h);mark.setLineDash([]);mark.fillStyle='#fff';
 for(let a of [-1,1])for(let b of [-1,1]){mark.beginPath();mark.arc(a*w/2,b*h/2,11,0,TAU);mark.fill();mark.stroke()}
 mark.restore()}
 if(pen&&drag?.stroke&&!drag.stroke.eraser){mark.save();stroke(mark,drag.stroke);mark.restore()}
}
function updateUI(){
 $('#number').textContent=idx+1;$('#count').textContent=book.pages.length;
 $('.prev').disabled=idx===0;$('.next').disabled=idx===book.pages.length-1;
 $('header [data-act=undo]').disabled=!historyBack.length;$('header [data-act=redo]').disabled=!historyNext.length;
 document.title=book.title==='我的绘本集'?book.title:book.title+' · 绘本集';
 $('#app').classList.toggle('read',reading);
 $('#app').classList.toggle('empty',!page().layers.length&&!LivePages.fit(page())&&page().effect==='none'&&!reading);
 const hasPieces=page().layers.some(o=>o.type==='cutout'),live=LivePages.fit(page())||hasPieces;
 $('#app').classList.toggle('live',live);
 $('#readLabel').textContent=book.title;
 $('#readName').title=book.title+' · 绘本架';
 $('#readName').setAttribute('aria-label',book.title+'，打开绘本架');
 const hints=LivePages.hints(page());if(hasPieces&&!hints.length)hints.push('点一点，看看谁会动');
 $('#playHint').innerHTML=hints.map(t=>'<span>'+esc(t)+'</span>').join('<i></i>');
 art.setAttribute('aria-label',hints.join('。')||'双页绘本，点画面互动，拖动素材调整位置');
 $('#app').classList.toggle('single',book.pages.length===1);
 $('#app').classList.toggle('fresh',!historyBack.length&&!historyNext.length);
 showSlots();
 const aut=$('[data-act=autoTurn]');aut.textContent=autoTurn?'停止连播':'连续翻页';aut.classList.toggle('chosen',autoTurn);aut.hidden=book.pages.length<2;$('#toggle').innerHTML=icon(playing?'pause':'play');$('#toggle').setAttribute('aria-label',playing?'暂停动画':'播放动画');
 $('#dock').hidden=!!pen;$('#penbar').hidden=!pen;Pieces.sync();updateProgress()
}
function updateProgress(){time.value=Math.round(clock*1000);time.style.setProperty('--progress',(clock/12*100)+'%')}
function setRead(flag){autoTurn=false;reading=flag;select(null);if(flag)playing=true;updateUI();dirty=true}
function openBook(b,save=true){if(book)sessionBooks.set(book.id,book);book=b;idx=0;Pieces.reset();
 autoTurn=false;reading=false;playing=true;
 LivePages.install(b.artwork);LivePages.preload(b.pages[0]).then(()=>{dirty=true});
 clock=0;historyBack=[];historyNext=[];storeImages.clear();select(null);closeModal();updateUI();if(save)persist()}
async function go(n){
 if(n<0||n>=book.pages.length||n===idx||flipping)return;
 flipping=true;select(null);let dir=n>idx?1:-1;
 const before=canvas(W,H),after=canvas(W,H);
 before.getContext('2d').drawImage(art,0,0);
 try{
 await Pieces.preload(book.pages[n]);
 idx=n;clock=0;updateUI();render();after.getContext('2d').drawImage(art,0,0);await flipPage(before,after,dir)
 }finally{flipping=false;dirty=true;
 LivePages.preload(book.pages[idx+dir])}
}
// 静止图层不随播放时钟变化。翻页、选中、图片就绪等事件仍显式标记 dirty。
function movesWithTime(o){
 return o.type!=='ink' && (o.mode!=='still'||o.type==='cutout'||o.type==='character'||(o.type==='image'&&o.anim!=='still'))
}
function tick(now){
 if(ready&&!flipping&&!document.hidden){
   const pg=page(), live=LivePages.fit(pg), fx=pg.effect!=='none'
   const advance=(autoTurn||live||pg.layers.length||fx)&&lastFrame&&playing&&!scrub&&!drag&&!pen&&$('#veil').hidden
   if(advance){
     const delta=Math.min(.10,(now-lastFrame)/1000)
     if(live)LivePages.advance(pg,delta*(pg.speed||1))
     clock+=delta
     if(clock>=12){clock%=12;if(autoTurn&&reading){if(idx<book.pages.length-1)go(idx+1);else{autoTurn=false;updateUI()}}}
     if(live||fx||pg.layers.some(movesWithTime))dirty=true
   }
   if(dirty||pg.layers.some(o=>now-(pulse.get(o)||-8000)<2240)){render();updateProgress()}
   else if(inkDirty){drawSelection();inkDirty=false}
   else if(advance)updateProgress()
 }
 lastFrame=now;requestAnimationFrame(tick)
}
time.oninput=()=>{clock=+time.value/1000;LivePages.seek(page(),clock);dirty=true;updateProgress()};
time.onpointerdown=()=>scrub=true;window.addEventListener('pointerup',()=>scrub=false);window.addEventListener('pointercancel',()=>scrub=false);
function point(e,el=art,w=W,h=H){const r=el.getBoundingClientRect();return [(e.clientX-r.left)/r.width*w,(e.clientY-r.top)/r.height*h]}
function relative(x,y,p){const a=-p.a,dx=(x-p.x)/p.s,dy=(y-p.y)/p.s;return [dx*Math.cos(a)-dy*Math.sin(a),dx*Math.sin(a)+dy*Math.cos(a)]}
function hit(x,y){
 let first=sel?[sel]:[];
 for(let o of first.concat([...page().layers].reverse())){
 if(o.type==='ink'||o.locked)continue;
 if(o.type==='cutout'){if(Pieces.hit(o,x,y,clock))return o;continue}
 const p=pose(o,clock,page().layers.indexOf(o)),[dx,dy]=relative(x,y,p),{w,h}=bounds(o);
 if(Math.abs(dx)<=w/2&&Math.abs(dy)<=h/2)return o
 }
}
function clampObject(o){o.x=clamp(o.x,Math.min(o.w*.35,120),W-Math.min(o.w*.35,120));o.y=clamp(o.y,Math.min(o.h*.35,90),H-Math.min(o.h*.35,90))}
function resize(o,f,base=o){
 if(o.type==='text'){o.size=Math.round(clamp(base.size*f,22,146));o.w=clamp(base.w*f,240,1450);layoutText(o)}
 else{f=clamp(f,55/Math.max(base.w,base.h),Math.min(1980/base.w,1440/base.h));o.w=base.w*f;o.h=base.h*f}clampObject(o)
}
function press(e){
 if(!ready||flipping||drag||e.button!==0)return;
 let [x,y]=point(e);art.setPointerCapture(e.pointerId);drag={id:e.pointerId,x,y,touch:e.pointerType!=='mouse'};
 if(pen){
 const ink=page().layers.at(-1);drag.stroke={points:[[x,y]],color:pen.color,size:pen.eraser?pen.size*3:pen.size,eraser:pen.eraser};
 if(pen.eraser){drag.back=snapshot();if(ink?.type==='ink'){ink.strokes.push(drag.stroke);inkCache.delete(ink)}else toast('橡皮擦可以擦掉画笔画出的线条')}
 dirty=true;return}
 if(sel&&!reading){
 const [u,v]=relative(x,y,{x:sel.x,y:sel.y,a:sel.r*Math.PI/180,s:1}),{w,h}=bounds(sel);
 if(Math.abs(Math.abs(u)-w/2)<30&&Math.abs(Math.abs(v)-h/2)<30){Object.assign(drag,{o:sel,scale:true,base:{...sel},len:Math.hypot(u,v)});return}
 }
 const o=hit(x,y);drag.o=o;drag.selected=o===sel;
 if(o&&!reading){drag.start=[o.x,o.y]}
}
function move(e){
 if(!drag||drag.id!==e.pointerId){
  if(!drag&&!pen&&ready&&(LivePages.fit(page())||book.cutouts)&&e.pointerType==='mouse'){
   let [x,y]=point(e);art.style.cursor=(hit(x,y)||LivePages.interact(x,y)||x<90||x>1510)?'pointer':'default'
  }
  return
 }
 let [x,y]=point(e),dx=x-drag.x,dy=y-drag.y;
 if(pen&&drag.stroke){drag.stroke.points.push([x,y]);if(pen.eraser){const ink=page().layers.at(-1);if(ink?.type==='ink'){const g=renderInk(ink).getContext('2d');g.save();stroke(g,{...drag.stroke,points:drag.stroke.points.slice(-2)});g.restore()}dirty=true}else inkDirty=true;return}
 if(!drag.moved&&Math.hypot(dx,dy)<10)return;
 if(!drag.moved){drag.moved=true;if(drag.o&&!reading){drag.back=snapshot();select(drag.o)}}
 if(drag.o&&!reading){
 const o=drag.o;if(drag.scale)resize(o,Math.hypot(x-o.x,y-o.y)/Math.max(2,drag.len),drag.base);
 else{o.x=drag.start[0]+dx;o.y=drag.start[1]+dy;clampObject(o);if(o.type==='cutout')Pieces.track(e,o)}
 placeBar();dirty=true}
}
function release(e){
 if(!drag||e.pointerId!==drag.id)return;
 const d=drag;drag=null;
 if(e.type!=='pointerup'){
  // 被系统取消时，回滚橡皮、移动与缩放的预览，不写入书架或撤销栈。
  Pieces.finish({type:'pointercancel',clientX:e.clientX,clientY:e.clientY},d);
  if(d.back){book=d.back.book;idx=d.back.idx;select(null)}
  dirty=true;return
 }
 if(Pieces.finish(e,d))return;
 if(d.stroke){
 let ink=page().layers.at(-1);
 if(d.stroke.eraser){if(ink?.type==='ink'){remember(d.back);inkCache.delete(ink);committed()}return}
 change(()=>{if(ink?.type!=='ink'){ink={type:'ink',strokes:[]};page().layers.push(ink)}ink.strokes.push(d.stroke)
 const g=inkCache.get(ink)?.getContext('2d')
 if(g){g.save();stroke(g,d.stroke);g.restore()}});return
 }
 const [endX,endY]=point(e);let dx=endX-d.x;

 if(!d.back&&!d.o&&Math.hypot(dx,endY-d.y)<(d.touch?48:16))d.moved=false;
 if(d.moved){
 if(d.back){remember(d.back);committed()}else if(Math.abs(dx)>118)go(idx+(dx<0?1:-1));return
 }
 if(d.o){
 pulse.set(d.o,performance.now());dirty=true;
 if(reading&&d.o.type==='cutout')LivePages.soundFor(Math.round(d.o.phase*7),d.o.asset,1);
 if(!reading){select(d.o);if(d.o.type==='text')textEditor(d.o)}
 }else if(sel)select(null);
 else if(LivePages.fit(page())&&LivePages.tap(d.x,d.y,d.touch)){
  if(!playing){playing=true;updateUI()}dirty=true;
 }
 else if(!reading&&page().cover&&d.x<800&&d.y>220&&d.y<795)plateDialog(d.y>613)
 else if(d.x>1510)go(idx+1);else if(d.x<90)go(idx-1)
}
art.onpointerdown=press;art.onpointermove=move;art.onpointerup=art.onpointercancel=art.onlostpointercapture=release;
window.addEventListener('resize',()=>{placeBar();dirty=true});
function swatches(current,action='swatch'){return '<div class="choices colors">'+colors.map((v,i)=>'<button title="颜色 '+(i+1)+'" class="color '+(v===current?'chosen':'')+'" data-act="'+action+':'+i+'" style="--color:'+v+'"></button>').join('')+'</div>'}
let textDraft;
function textEditor(o=null,x,y){
 textDraft=o?{...o}:tx('',x??(page().cover?400:page().layers.some(l=>l.type==='text')?1190:400),y??(page().cover?843:page().layers.some(l=>l.type==='text')?767:495),44);
 let t=textDraft;
 modal(o?'修改文字':'添加文字','<textarea id="textVal" maxlength="280" rows="4" placeholder="写下想说的话">'+esc(t.text)+'</textarea><div class="row space"><div class="choices">'+['手写体','黑体'].map((s,i)=>btn('font:'+i,s,'','chip '+(t.font===i?'chosen':''))).join('')+'</div><label class="row">字号<input id="size" type="range" min="24" max="116" value="'+t.size+'"></label></div>'+swatches(t.color)+'<div class="row end">'+(o?btn('delete','删除文字','trash','soft danger'):'')+btn('applyText','放进绘本','check','primary pill')+'</div>');
 $('#textVal').style.fontFamily=t.font===1?fontSans:fontBody;$('#textVal').focus()
}
function saveText(){
 const s=$('#textVal').value.trim();if(!s)return toast('请输入文字');
 let t=textDraft;t.text=s;t.size=+$('#size').value;layoutText(t);
 while(t.h>H-50&&t.size>22){t.size-=1;layoutText(t)}
 if(t.h>H-50)return toast('这段话太长了，把它分成两页试试');
 t.y=clamp(t.y,t.h/2+15,H-t.h/2-15);
 change(()=>{if(sel?.type==='text'){if(idx===0&&sel.headline&&sel.text===book.title)book.title=t.text.replace(/\s+/g,' ').slice(0,48);Object.assign(sel,t)}else page().layers.push(t)});select(null);closeModal()
}
function penBar(){
 const ink=page().layers.at(-1);
 $('#penbar').innerHTML=swatches(pen.color,'inkcolor')+'<input type="range" aria-label="画笔粗细" id="weight" min="4" max="65" value="'+pen.size+'">'+btn('erase','橡皮擦','eraser','square '+(pen.eraser?'chosen':''))+btn('undo','撤销','undo','square')+btn('finishPen','完成','check','pill primary');
 $('#weight').oninput=e=>pen.size=+e.target.value;art.style.cursor='crosshair'
}
function exitPen(){pen=null;art.style.cursor='pointer';updateUI();dirty=true}
function stickerBox(basic=false){
 const custom=Cast.tiles(book.artwork).length>0;
 if(custom&&!basic)return Cast.show();
 modal('挑一张贴纸',(custom?'<div class="choices">'+btn('cast','画里的角色','','chip')+btn('otherStickers','基础贴纸','','chip chosen')+'</div>':'')+'<div class="stickergrid">'+Stickers.map((s,i)=>'<button title="'+esc(s.name)+'" data-act="useSticker:'+i+'"><canvas width="178" height="178"></canvas></button>').join('')+'</div><div class="row space"><span class="hint">放到书页上后，可以拖动和缩放。</span>'+btn('material','用我的素材','plus','soft')+'</div>');
 $$('.stickergrid canvas').forEach((c,i)=>c.getContext('2d').drawImage(stickers[i],0,0,178,178))
}
function useSticker(i){let o={type:'sticker',key:i,w:235,h:235,x:1060,y:372,r:0,mode:'swing'};change(()=>page().layers.push(o));closeModal();select(o);playing=true;updateUI()}


let uploadMode='right',staged=null;
function uploadDialog(mode,files=null){
 staged=files;uploadMode=mode||(!hasArt(page(),'left')?'left':!hasArt(page(),'right')?'right':'append');
 const choices=[['left','左页'],['right','右页'],['append','新一页'],['full','跨页'],['material','叠加素材'],['new','新绘本']];
 modal('上传画作','<button class="drop" data-act="pick">'+icon('place')+'<strong>'+(files?files.length+' 张画作，点击提取素材':'选择图片，或拖到这里')+'</strong><span>自动提取角色和素材，可一次选多张</span></button><b>从哪里开始放？</b><div class="choices opts">'+choices.map(([k,n])=>btn('uploadMode:'+k,n,'','chip '+(k===uploadMode?'chosen':''))).join('')+'</div><div id="uploadHint" class="hint"></div>');
 uploadHints()
}
function uploadHints(){
 const m=uploadMode;
 if((m==='left'||m==='right')&&page().scenes?.length===1){$('#uploadHint').textContent='这会替换整个互动跨页。想保留原画，可以选「叠加素材」。';return}
 $('#uploadHint').textContent=m==='right'||m==='left'?(hasArt(page(),m)?'替换这一侧的图文。':'')+'多选时按顺序排入空页，保留其他画作。':({new:'建立一本独立的绘本，原作保留在绘本架中。',append:'插入到当前页后面，每一面放一张。',full:'每张画独占一个跨页，保留长宽比例。',material:'以可拖动的小图叠加在当前书页上。'})[m]
}
function addToSlot(side){staged=null;uploadMode=side;pick()}
function pick(){hiddenFile.value='';hiddenFile.click()}
async function readPhoto(file){
 let url=URL.createObjectURL(file);try{
 const img=await loadImage(url),scale=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale)),c=canvas(w,h);
 const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,w,h);
 return {source:c,w,h}
 }finally{URL.revokeObjectURL(url)}
}
function picture(item,mode,n=0){
 const small=mode==='material',full=mode==='full';
 const f=Math.min((small?360:full?1560:723)/item.w,(small?360:full?983:944)/item.h);
 return {type:'image',src:item.src,x:small?950+n%4*111:full?800:mode==='left'?400:1200,y:small?395+n%4*75:520,w:item.w*f,h:item.h*f,r:0,mode:'still',anim:small?'still':'auto',regions:[],spread:full}
}
function fillPages(pg,items,side){
 const result=[pg];
 for(const item of items){
  if(side==='next'){pg=blank();result.push(pg);side='left'}
  pg.layers.unshift(...Pieces.layers(item,side));
  side=side==='left'&&!hasArt(pg,'right')?'right':'next'
 }
 return result
}
function fillAlbum(items,m){
 if(m==='new'){const b=album();Pieces.collect(b,items);b.pages=fillPages(b.pages[0],items,'right');openBook(b);return}
 change(()=>{
  Pieces.collect(book,items);
  if(m==='material'){
   const layers=items.flatMap((x,i)=>Pieces.layers(x,m,i));page().layers.push(...layers);if(layers.length===1)select(layers[0])
  }else if(m==='append'||m==='full'){
   const pages=m==='full'?items.map(item=>({...blank(),layers:Pieces.layers(item,'full')})):fillPages(blank(),items,'left');
   const useBlank=!page().layers.length&&!page().cover&&!LivePages.fit(page());
   if(!useBlank)idx++;book.pages.splice(idx,useBlank?1:0,...pages)
  }else{
   const pg=page();
   if(m==='left')pg.cover=false;
   if(pg.scenes){pg.scenes=pg.scenes.slice();if(pg.scenes.length===1)delete pg.scenes;else pg.scenes[m==='left'?0:1]=null}
   pg.layers=pg.layers.filter(l=>l.type==='ink'||(!l.spread&&(m==='left'?l.x>=800:l.x<800)));
   book.pages.splice(idx,1,...fillPages(pg,items,m))
  }
 })
}
function importFiles(files){return Pieces.upload(files,uploadMode)}
hiddenFile.onchange=()=>importFiles(Array.from(hiddenFile.files));
window.addEventListener('paste',e=>{if(ready&&!pen&&$('#veil').hidden&&e.clipboardData?.files.length)uploadDialog('material',Array.from(e.clipboardData.files))});
window.ondragover=e=>{e.preventDefault();if(!ready||pen||!e.dataTransfer.types.includes('Files'))return;if($('#veil').hidden)$('#dropzone').hidden=false};
window.ondragleave=e=>{if(!e.relatedTarget)$('#dropzone').hidden=true};
window.ondrop=e=>{e.preventDefault();$('#dropzone').hidden=true;if(!ready||pen||!e.dataTransfer.files.length)return;let files=Array.from(e.dataTransfer.files);if(reading&&$('#veil').hidden){uploadMode='append';importFiles(files);return}if($('#uploadHint'))importFiles(files);else if($('#veil').hidden){let [x,y]=point(e),side=x<800?'left':'right';if(x>0&&x<1600&&y>0&&y<H&&!hasArt(page(),side)){uploadMode=side;importFiles(files)}else uploadDialog(null,files)}};
const modes={auto:'自动',float:'漂浮',jump:'跳跃',swing:'摇摆',fly:'飞行',spin:'旋转',still:'静止'},
 atmos={none:'无',bubble:'泡泡',spark:'星光',snow:'飘雪',night:'星夜'};
let magic=null,lasso=null;
let magicDraft;
function keepMotion(){
 if(!magic?.obj)return;
 const {obj,mode,regions,photo}=magic;
 magicDraft.set(obj,{mode,regions:structuredClone(regions),photo})
}
function sceneTools(){
 const pg=page();
 let speed=pg.speed||1,fx=pg.effect||'none';
 modal('画里的动作','<div class="scenePreview"><canvas width="720" height="468"></canvas></div><div class="hint">'+LivePages.hints(pg).map(esc).join('　·　')+'</div><div class="row fx"><b>速度</b><div class="choices">'+[[.6,'慢一点'],[1,'原速'],[1.55,'快一点']].map(([v,k])=>btn('pace:'+v,k,'','chip '+(speed===v?'chosen':''))).join('')+'</div></div><div class="row fx"><b>气氛</b><div class="choices">'+Object.entries(atmos).map(([k,v])=>btn('mood:'+k,v,'','chip '+(fx===k?'chosen':''))).join('')+'</div></div><div class="row space">'+btn('replay','重新开始','rotate','soft')+btn('setScene','完成','check','primary pill')+'</div>','liveTools');
 const tmp={...pg},token=modalToken,prev=$('.scenePreview canvas').getContext('2d');
 let then=performance.now(),elapsed=0;
 const run=now=>{
  if(modalToken!==token)return;
  const dt=Math.max(0,Math.min(.12,(now-then)/1000));then=now;elapsed+=dt*speed;
  LivePages.advance(tmp,dt*speed);previewStage(tmp,prev,elapsed,fx);
  requestAnimationFrame(run)
 };
 requestAnimationFrame(run);
 for(let b of $$('.liveTools [data-act]'))b.addEventListener('click',e=>{
  const [a,v]=b.dataset.act.split(':');if(a==='close')return;e.stopPropagation();
  if(a==='pace'||a==='mood'){
   b.parentNode.querySelectorAll('button').forEach(r=>r.classList.toggle('chosen',r===b));
   if(a==='pace')speed=Number(v);else fx=v
  }
  if(a==='replay'){tmp.choices={};LivePages.seek(tmp,0)}
  if(a==='setScene'){change(()=>{pg.speed=speed;pg.effect=fx;if(tmp.choices!==pg.choices){pg.choices=tmp.choices;LivePages.seek(pg,0);clock=0}});closeModal();playing=true;updateUI()}
 })
}
function previewStage(pg,g,t,fx){
 g.save();g.scale(g.canvas.width/W,g.canvas.height/H);g.fillStyle='#fffcf4';g.fillRect(0,0,W,H);
 LivePages.render(g,pg,'preview');pg.layers.forEach((o,i)=>drawLayer(g,o,t,i));effects(g,fx,t,false);g.restore()
}
function magicBox(candidate){
 if(!candidate){magicDraft=new Map();magic=null}else keepMotion();
 const objs=page().layers.filter(l=>l.type!=='ink'&&!l.locked),obj=candidate||sel||objs.find(l=>l.type==='image')||objs.find(l=>l.type==='sticker')||objs.find(l=>l.type!=='text')||objs[0];
 const photo=obj?.type==='image',reg=photo?structuredClone(obj.regions||[]):[];
 const item=magicDraft.get(obj);
 magic={obj,photo,regions:item?.regions||reg,chosen:(item?.regions||reg).length-1,mode:item?.mode||(photo?obj.anim:obj?.mode||'auto'),fx:magic?.fx||page().effect,draftMode:'jump',drawing:false};
 const showObjects=objs.length>1?'<div class="objectBar">'+objs.map((l,i)=>'<button class="obj '+(obj===l?'chosen':'')+'" data-act="obj:'+i+'" aria-label="选择'+(i+1)+'号元素"><canvas width="116" height="92"></canvas></button>').join('')+'</div>':'';
 modal('让画动起来',showObjects+'<div id="magicPreview"><canvas id="mc"></canvas></div><div id="motionTools"></div><div class="row fx"><b>气氛</b><div class="choices">'+Object.entries(atmos).map(([k,v])=>btn('fx:'+k,v,'','chip '+(magic.fx===k?'chosen':''))).join('')+'</div></div><div class="row space"><span class="hint">'+(photo?'可以给不同角色设不同动作。':'点击元素，为它选择一种动作。')+'</span>'+btn('magicSave','放进绘本','check','primary pill')+'</div>','magic');
 const token=modalToken;
 $$('.obj canvas').forEach((c,i)=>{const l=objs[i],g=c.getContext('2d');let draw=()=>{g.clearRect(0,0,c.width,c.height);if(l.type==='character'){g.save();g.translate(58,46);const scale=85/Math.max(l.w,l.h);g.scale(scale,scale);Cast.draw(g,l,.38);g.restore();return}
 if(l.type==='text'){g.fillStyle=l.color;g.font='bold 58px '+fontBody;g.textAlign='center';g.fillText(l.text[0],58,68);return}
 const im=l.type==='cutout'?Pieces.cache(l)?.img:l.type==='image'?imageCache(l).img:stickers[l.key];if(im){let f=Math.min(105/im.width,86/im.height);g.drawImage(im,58-im.width*f/2,46-im.height*f/2,im.width*f,im.height*f)}};
 if(l.type==='image')imageCache(l).promise.then(draw);else if(l.type==='cutout')Pieces.cache(l)?.promise.then(draw);else draw()});
 $('.obj.chosen')?.scrollIntoView({inline:'nearest',block:'nearest'});
 magicTools();const c=$('#mc');
 async function preview(){
 if(photo){const img=await imageCache(obj).promise;if(!img||token!==modalToken)return;const f=Math.min(1040/img.width,665/img.height);c.width=Math.max(1,img.width*f);c.height=Math.max(1,img.height*f);magic.source=img;
 c.onpointerdown=e=>{if(!magic.drawing||lasso)return;e.preventDefault();c.setPointerCapture(e.pointerId);lasso=[point(e,c,1,1)]};
 c.onpointermove=e=>{if(lasso){let p=point(e,c,1,1).map(u=>clamp(u,0,1));if(Math.hypot(p[0]-lasso.at(-1)[0],p[1]-lasso.at(-1)[1])>.004)lasso.push(p)}};
 c.onpointerup=e=>{if(!lasso)return;
 let area=Math.abs(lasso.reduce((s,p,i)=>s+p[0]*lasso[(i+1)%lasso.length][1]-p[1]*lasso[(i+1)%lasso.length][0],0))/2;
 if(area<=.00045&&lasso.length>=2){
 const [x1,y1]=lasso[0],[x2,y2]=lasso.at(-1);
 if(Math.abs(x2-x1)>.04&&Math.abs(y2-y1)>.04){lasso=[[x1,y1],[x2,y1],[x2,y2],[x1,y2]];area=1}}
 if(area>.00045){magic.regions.push({points:lasso,mode:magic.draftMode});magic.chosen=magic.regions.length-1;magic.cache=null;magic.mode='auto';magic.drawing=false;magicTools()}else toast('按住拖一圈，把角色围起来');lasso=null};
 c.onpointercancel=()=>lasso=null
 }else{c.width=920;c.height=410}
 let start=performance.now();
 function run(now){
 if(token!==modalToken)return;const g=c.getContext('2d'),t=(now-start)/1000;
 if(photo){
 if(magic.drawing){
 g.clearRect(0,0,c.width,c.height);g.drawImage(magic.source,0,0,c.width,c.height);
 for(let [i,region] of [...magic.regions,{points:lasso}].entries()){if(!region.points?.length)continue;
 g.save();g.beginPath();region.points.forEach(([x,y],j)=>g[j?'lineTo':'moveTo'](x*c.width,y*c.height));g.closePath();g.fillStyle='#3073fc29';g.fill();g.strokeStyle='#fff';g.lineWidth=6;g.stroke();g.strokeStyle='#235feb';g.lineWidth=4;g.setLineDash([12,6]);g.stroke();g.restore()}
 }else{
 if(!magic.cache){magic.cache=ArtMotion.prepare(magic.source,magic.regions);if(magic.cache.fallback&&$('#autoInfo'))$('#autoInfo').textContent='试试圈出一个角色，让它单独动起来。'}
 ArtMotion.draw(g,magic.cache,t,magic.mode)}
 }else{g.clearRect(0,0,c.width,c.height);g.fillStyle='#fffcf4';g.fillRect(0,0,c.width,c.height);
 if(obj){let tmp={...obj,x:0,y:0,r:obj.r,mode:magic.mode==='auto'?obj.originalMode||obj.mode:magic.mode};if(tmp.type==='text')layoutText(tmp);g.save();g.translate(460,tmp.mode==='jump'?230:205);let a=Math.abs(Math.sin(tmp.r*Math.PI/180)),b=Math.abs(Math.cos(tmp.r*Math.PI/180)),extent=tmp.mode==='spin'?Math.hypot(tmp.w,tmp.h):a*tmp.w+b*tmp.h;let f=Math.min(580/tmp.w,291/(extent+Math.min(tmp.h*.47,160)),1.75);g.scale(f,f);drawLayer(g,tmp,t,0);g.restore()}}
 if(!magic.drawing){g.save();g.scale(c.width/800,c.height/1040);g.translate(-800,0);effects(g,magic.fx,t,true);g.restore()}
 requestAnimationFrame(run)
 }
 requestAnimationFrame(run)}
 preview()
}
function magicTools(){
 const m=magic,custom=m.regions.length>0,active=custom?m.regions[m.chosen].mode:m.mode;let html='';
 if(m.photo){html='<div class="row space">'+btn('lasso',m.drawing?'取消圈选':custom?'再圈一个':'圈选角色','loop','soft '+(m.drawing?'chosen':''))+(custom?btn('auto','恢复自动','','soft'):'<span class="hint" id="autoInfo">沿着想动的角色画一圈</span>')+'</div>';
 if(custom&&!m.drawing)html+='<div class="choices">'+m.regions.map((r,i)=>btn('region:'+i,'角色 '+(i+1),'','chip '+(m.chosen===i?'chosen':''))).join('')+btn('dropRegion','删掉这个选区','trash','square danger')+'</div>';
 $('#mc').classList.toggle('drawing',m.drawing)}
 if(m.drawing)html+='<div class="hint">沿着角色画一圈，也可以从左上拖到右下框选。</div>';
 if(m.obj&&!m.drawing){
 let opts=m.obj.type==='cutout'?{auto:'原动作',...Pieces.choices}:{...modes};if(custom){delete opts.auto;delete opts.still}
 if(!m.photo)opts.auto='原动作';
 html+='<div class="choices">'+Object.entries(opts).map(([k,v])=>btn('mode:'+k,v,'','chip '+((active===k||k==='auto'&&!opts[active])?'chosen':''))).join('')+'</div>'}
 if(!m.obj)html+='<div class="hint">当前页可以添加气氛。上传一张画，还能圈选角色。</div>';
 $('#motionTools').innerHTML=html
}
function saveMagic(){
 if(magic.drawing){toast('先完成圈选，或点击取消圈选');return}
 keepMotion();change(()=>{const fx=magic.fx;for(const [obj,{mode,photo,regions}] of magicDraft){
 if(photo){obj.anim=mode;obj.regions=regions}
 else if(obj){if(!obj.originalMode)obj.originalMode=obj.mode;obj.mode=mode==='auto'?obj.originalMode:mode}
 }page().effect=fx});closeModal();select(null);playing=true;updateUI()
}


function pagesDialog(){
 modal(reading?'选择书页':'管理书页','<div class="pages">'+book.pages.map((p,i)=>'<div class="thumb '+(i===idx?'current':'')+'"><button data-act="jump:'+i+'" class="pageBtn" title="第 '+(i+1)+' 页"><canvas width="400" height="260"></canvas><b>第 '+(i+1)+' 页</b></button>'+(reading?'':'<div class="row pageBtns">'+btn('earlier:'+i,'前移','left','square')+btn('copyPage:'+i,'复制本页','copy','square')+btn('rmPage:'+i,'删除这页','trash','square danger')+btn('later:'+i,'后移','right','square')+'</div>')+'</div>').join('')+'</div>'+(reading?'':'<div class="row space">'+btn('uploadAppend','加入画作','up','soft')+btn('blank','添加空白页','plus','pill primary')+'</div>'),'wide');
 $$('.pageBtn canvas').forEach((c,i)=>{const pg=book.pages[i];Pieces.preload(pg).then(()=>{if(c.isConnected)render(c.getContext('2d'),pg,0)})});
 if(!reading){$('.pageBtns button').disabled=true;$$('.pageBtns button').at(-1).disabled=true}
}
function insertPage(pg,n){change(()=>{book.pages.splice(n+1,0,pg);idx=n+1;clock=0});closeModal();select(null)}
function reorder(n,step){if(n+step<0||n+step>=book.pages.length)return;let prev=page();change(()=>{book.pages.splice(n+step,0,...book.pages.splice(n,1));idx=book.pages.indexOf(prev)});select(null);pagesDialog()}
let shelf=[];
// Support a shelf created by the first version, without changing the saved originals.
function adaptBook(original){
 if(original.format===2)return original;
 const oldDemo=original.demo||original.pages.some(p=>p.layers.some(l=>l.type==='sprite'));
 if(!oldDemo)return original;
 const pages=[];
 for(const p of original.pages){
  let seen=0;
  const layers=p.layers.filter(o=>{
   if(o.type==='sprite')return false;
   if(o.type==='text'&&p.layers.some(l=>l.type==='sprite')&&seen++<2)return false;
   return true
  });
  if(layers.length)pages.push({...blank(),layers})
 }
 if(!pages.length)return null;
 return {id:original.id,title:'画作收藏',pages,updated:original.updated,fromTemplate:true}
}
async function shelfDialog(){
 const tk=modalToken;const listing=new Map(sessionBooks);
 try{for(let original of await query('getAll')){const b=adaptBook(original);if(b)listing.set(b.id,b)}}catch{}
 if(tk!==modalToken)return;listing.set(book.id,book);shelf=Array.from(listing.values()).sort((a,b)=>b.updated-a.updated);
 if(resumeStudio&&book.cutouts)shelf.push({...embedded,title:'最初的绘本集',id:'original',fromTemplate:true});
 const covers=shelf.map((b,i)=>{
 const chosen=b.id===book.id,photo=b.pages.flatMap(p=>p.layers).find(l=>l.type==='image'&&!l.locked)||Object.values(b.cutouts||{}).sort((a,b)=>b.w*b.h-a.w*a.h)[0];
 const cover=b.pages[0].scenes?.find(Boolean),art=cover&&b.artwork?.[cover]?.cover?'<img alt="" draggable="false" src="'+esc(b.artwork[cover].cover.url)+'">':photo?'<img alt="" draggable="false" loading="lazy" src="'+esc(photo.src)+'">':icon('book');
 return '<article class="volume"><button data-act="open:'+i+'" class="pickCover" title="'+esc(b.title)+'"><span class="binding"><span class="bookWindow">'+art+'</span><span class="coverName">'+esc(b.title)+'</span></span></button><div class="caption"><span class="hint">'+(chosen?'当前 · ':'')+b.pages.length+' 页</span>'+btn('copyBook:'+i,'制作副本','copy','square')+(!chosen&&b.id!=='original'?btn('rmBook:'+i,'删除绘本','trash','square danger'):'')+'</div></article>'
 }).join('');
 modal('我的绘本架','<div class="volumes">'+covers+'<article class="volume"><button data-act="create" class="pickCover"><span class="binding createCover">'+icon('plus')+'新建绘本</span></button></article></div><div class="row space"><div class="hint">绘本保存在当前浏览器中。</div>'+btn('emptyFile','下载空白绘本集','save','soft')+'</div>','wide shelves')
}
function saveBox(){
 modal('保存绘本','<label for="bookTitle">绘本名字</label><input type="text" id="bookTitle" maxlength="48" value="'+esc(book.title)+'"><div class="savePreview"><canvas width="640" height="416"></canvas><span>共 '+book.pages.length+' 页</span></div><div class="row space">'+btn('saveLocal','存到书架','books','soft')+btn('download','下载动态绘本','save','pill primary')+'</div><div class="hint">下载的 HTML 文件包含整本书的动画和编辑工具，用浏览器打开就能翻阅、再创作。书架只保存在当前浏览器中。</div>');
 $('.savePreview canvas').getContext('2d').drawImage(art,0,0,640,416)
}
async function saveNow(download){
 const name=$('#bookTitle').value.trim();if(!name)return toast('给绘本取一个名字吧');
 if(book.title!==name){remember();const old=book.title;book.title=name;let title=book.pages[0].layers.find(l=>l.headline&&l.text===old);
 if(title){title.text=name;title.size=Math.min(77,Math.max(25,Math.floor(title.w/Array.from(name).length)));layoutText(title)}dirty=true;updateUI()}
 const ok=await persist();
 if(!download){if(ok){closeModal();toast('已存到我的绘本架')}else toast('本机存储不可用，请下载动态绘本');return}
 let b=$('[data-act=download]');if(!b)return;b.disabled=true;b.textContent='正在装订…';
 try{await downloadBook(book);closeModal();toast('绘本已打包，请在浏览器下载列表中查看',3300)}catch(e){b.disabled=false;b.textContent='重试下载';toast(e.message||'下载失败，请重试')}
}
function modifyObject(action){
 if(!sel)return;const l=page().layers;let o=sel;
 change(()=>{
 if(action==='delete'){l.splice(l.indexOf(o),1);select(null);closeModal()}
 if(action==='duplicate'){o=structuredClone(o);o.x+=48;o.y+=52;clampObject(o);l.push(o);select(o)}
 if(action==='rotate')o.r=(o.r+15)%360;
 if(action==='top'){l.splice(l.indexOf(o),1);l.push(o)}
 if(action==='smaller'||action==='bigger')resize(o,action==='smaller'?.87:1.15);
 });placeBar()
}
function action(key,el){
 if(!ready||flipping||drag)return;
 const [a,v]=key.split(':'),n=Number(v);const choose=()=>{el.parentElement.querySelectorAll('.chosen').forEach(b=>b.classList.remove('chosen'));el.classList.add('chosen')};
 if(pen&&['read','save','shelf','prev','next','pages','play'].includes(a))exitPen();
 switch(a){
 case 'sound':{const enabled=LivePages.toggle();for(const b of $$('[data-act=sound]')){b.innerHTML=icon(enabled?'sound':'silent');b.setAttribute('aria-label',enabled?'关闭音效':'打开音效');b.setAttribute('title',enabled?'关闭音效':'打开音效')}break}
 case 'prev':go(idx-1);break;case 'next':go(idx+1);break;
 case 'play':select(null);playing=!playing;updateUI();break;
 case 'undo':case 'redo':undo(a==='redo');break;
 case 'autoTurn':autoTurn=!autoTurn;if(autoTurn){if(idx===book.pages.length-1)go(0);clock=0;playing=true}updateUI();break;
 case 'read':setRead(true);break;case 'exit':setRead(false);break;
 case 'pages':select(null);pagesDialog();break;
 case 'jump':closeModal();go(n);break;
 case 'add':case 'blank':insertPage(blank(),idx);toast('已添加空白页');break;
 case 'copyPage':insertPage(structuredClone(book.pages[n]),n);break;
 case 'earlier':case 'later':reorder(n,a==='later'?1:-1);break;
 case 'rmPage':modal('删除第 '+(n+1)+' 页？','<p>删除后可通过撤销恢复。</p><div class="row end">'+btn('pages','返回','','soft')+btn('confirmRm:'+n,'删除这页','trash','soft danger')+'</div>');break;
 case 'confirmRm':change(()=>{book.pages.splice(n,1);if(!book.pages.length)book.pages.push(blank());if(idx>n||idx===book.pages.length)idx--;clock=0});pagesDialog();break;
 case 'save':select(null);saveBox();break;
 case 'download':case 'saveLocal':saveNow(a==='download');break;
 case 'shelf':select(null);shelfDialog();break;
 case 'emptyFile':downloadBook(null).then(()=>toast('空白绘本集已打包')).catch(()=>toast('无法下载，请稍后再试'));break;
 case 'slot':addToSlot(v);break;
 case 'sign':plateDialog(true);break;
 case 'noPlate':change(()=>page().cover=false);closeModal();break;
 case 'setPlate':{const name=$('#nameInput').value.trim();if(!name)return toast('请输入绘本名称');change(()=>{book.title=name;book.author=$('#authorInput').value.trim()});closeModal();break}
 case 'create':openBook(album());break;
 case 'open':{const chosen=shelf[n];if(chosen.id===book.id){closeModal();break}if(chosen.fromTemplate)openBook({...structuredClone(chosen),fromTemplate:false,id:uid()});else openBook(chosen);break}
 case 'copyBook':openBook({...structuredClone(shelf[n]),id:uid(),title:shelf[n].title.slice(0,44)+'（副本）'});break;
 case 'rmBook':modal('从书架删除？','<p>《'+esc(shelf[n].title)+'》将从本机书架移除，删除后无法恢复。</p><div class="row end">'+btn('shelf','取消','','soft')+btn('confirmBook:'+n,'删除绘本','trash','soft danger')+'</div>');break;
 case 'confirmBook':sessionBooks.delete(shelf[n].id);query('delete',shelf[n].id).catch(()=>{}).finally(shelfDialog);break;
 case 'quickUpload':autoTurn=false;updateUI();addToSlot('append');break;
 case 'pieces':Pieces.show();break;
 case 'hideBank':Pieces.hide();break;
 case 'send':Pieces.send(sel);break;
 case 'upload':if(page().cover&&!page().layers.length)addToSlot('right');else uploadDialog();break;case 'uploadAppend':uploadDialog('append');break;
 case 'material':uploadMode='material';staged=null;pick();break;
 case 'pick':if(staged)importFiles(staged);else pick();break;
 case 'uploadMode':choose();uploadMode=v;uploadHints();break;
 case 'text':select(null);textEditor();break;case 'editText':textEditor(sel);break;
 case 'swatch':textDraft.color=colors[n];choose();$('#textVal').style.color=n===8?'#827668':colors[n];break;
 case 'font':textDraft.font=n;choose();$('#textVal').style.fontFamily=n===1?fontSans:fontBody;break;
 case 'applyText':saveText();break;
 case 'pen':select(null);pen={size:15,color:colors[1],eraser:false};penBar();updateUI();break;
 case 'inkcolor':pen.color=colors[n];pen.eraser=false;penBar();break;
 case 'erase':pen.eraser=!pen.eraser;penBar();break;
 case 'finishPen':exitPen();break;
 case 'cast':case 'sticker':stickerBox();break;case 'otherStickers':stickerBox(true);break;case 'character':Cast.insert(n);break;case 'useSticker':useSticker(n);break;
 case 'magic':if(LivePages.fit(page())&&!sel){sceneTools();break}if(!page().layers.length){toast('先上传一幅画，再为它添加动作');break}magicBox();break;
 case 'obj':lasso=null;magicBox(page().layers.filter(o=>o.type!=='ink'&&!o.locked)[n]);break;
 case 'fx':magic.fx=v;choose();break;
 case 'mode':if(magic.regions.length){magic.regions[magic.chosen].mode=v;magic.cache=null;magic.draftMode=v}else magic.mode=v;magicTools();break;
 case 'lasso':magic.drawing=!magic.drawing;lasso=null;magicTools();break;
 case 'auto':magic.regions=[];magic.mode='auto';magic.cache=null;magic.chosen=-1;magic.drawing=false;lasso=null;magicTools();break;
 case 'region':magic.chosen=n;magicTools();break;
 case 'dropRegion':magic.regions.splice(magic.chosen,1);magic.chosen=magic.regions.length-1;magic.cache=null;magicTools();break;
 case 'magicSave':saveMagic();break;
 case 'deselect':select(null);break;
 case 'close':lasso=null;closeModal();break;
 default:if(['duplicate','smaller','bigger','rotate','delete','top'].includes(a))modifyObject(a)
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(el){action(el.dataset.act,el);return}
 if(e.target===$('#veil')){lasso=null;closeModal()}
 else if(!e.target.closest('#book,#panel,#penbar,#transport,#pieceBank')&&sel)select(null)
});
window.addEventListener('keydown',e=>{
 if(!ready)return;
 if(e.key==='Escape'){if(!$('#veil').hidden){closeModal();lasso=null}else if(reading)setRead(false);else if(pen)exitPen();else select(null);return}
 if(e.target.closest('input,textarea,select')||!$('#veil').hidden||flipping||drag)return;
 if(e.metaKey||e.ctrlKey){if(!reading&&e.key.toLowerCase()==='z'){e.preventDefault();undo(e.shiftKey)}
 else if(!reading&&e.key.toLowerCase()==='s'){e.preventDefault();action('save')}return}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')action(e.key==='ArrowLeft'?'prev':'next');
 if(e.key===' '&&!e.target.closest('button')){e.preventDefault();action('play')}
 if(sel&&(e.key==='Delete'||e.key==='Backspace')){e.preventDefault();modifyObject('delete')}
});
async function init(){
 const [_,b]=await Promise.all([loadArt(),(async()=>{try{db=await getDB();
 if(resumeStudio){const recent=JSON.parse(localStorage.getItem(resumeKey)||'null');
  if(recent?.id){let saved=await query('get',recent.id);
   if(saved?.format===2&&saved.cutouts&&saved.pages.length){idx=clamp(recent.idx||0,0,saved.pages.length-1);return saved}
  }
 }
 if(!embedded)return (await query('getAll')).filter(b=>b.format===2).sort((a,b)=>b.updated-a.updated)[0]}catch{}return null})()]);
 book=b||embedded||album();if(embedded&&!b){if(resumeStudio)book={...embedded,pages:structuredClone(embedded.pages)};book.id=uid();book.updated=Date.now();reading=true}
 LivePages.install(book.artwork);await Pieces.preload(page());
 if(book.pages[idx+1])LivePages.preload(book.pages[idx+1]);
 ready=true;updateUI();render();requestAnimationFrame(tick);
}
init().catch(e=>{console.error(e);toast('打开绘本时遇到问题，请重新加载',8000)})

