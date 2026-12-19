/* A retained library of clipped textures. Each character owns its pivot,
   geometry, actions and hit surface, independent of the rest of its spread. */
(()=>{
'use strict';
const registry=new Map(), pictures=new Map(), tracks=new WeakMap();
let source=null, active=[], sound=true, audio=null;
const registerScene=(key,w,h,hint,draw)=>registry.set(key,{w,h,hint,draw});
window.registerScene=registerScene;
const canvas=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c};
function install(assets){
 if(assets===source)return;
 pictures.clear();source=assets;
}
function load(n){
 if(!source?.[n])return Promise.resolve();
 if(pictures.has(n))return pictures.get(n).pending;
 const tex=Object.create(null);pictures.set(n,tex);
 tex.pending=Promise.all(Object.entries(source[n]).map(async([key,s])=>{
  const image=new Image();await new Promise((yes,no)=>{image.onload=yes;image.onerror=no;image.src=s.url});
  const w=Math.ceil(s.w/3),h=Math.ceil(s.h/3);
  const g=canvas(w,h).getContext('2d');g.drawImage(image,0,0,w,h);
  const data=g.getImageData(0,0,w,h).data,alpha=new Uint8Array(w*h);
  for(let i=0;i<alpha.length;i++)alpha[i]=data[4*i+3];
  tex[key]={...s,image,alpha,aw:w,ah:h}
 })).then(()=>{tex.ready=true});
 return tex.pending
}
function preload(pg){return Promise.all([...(pg?.scenes||[]),...(pg?.layers||[]).map(l=>l.origin)].filter(Boolean).map(load))}
function fit(pg){return (pg?.scenes||[]).some(Boolean)}
function track(pg){
 if(!tracks.has(pg))tracks.set(pg,{t:0,items:new Map()});
 return tracks.get(pg)
}
function advance(pg,dt){if(fit(pg))track(pg).t+=dt}
function seek(pg,t){if(fit(pg))tracks.set(pg,{t,items:new Map()})}
function transform(c,opts={},x=0,y=0){
 const {px=x,py=y,r=0,sx=1,sy=1,dx=0,dy=0,a=1}=opts;
 c.translate(px+dx,py+dy);if(r)c.rotate(r);if(sx!==1||sy!==1)c.scale(sx,sy);c.translate(-px,-py);if(a!==1)c.globalAlpha*=Math.max(0,Math.min(1,a))
}
function locate(m,x,y){
 const det=m.a*m.d-m.b*m.c,tx=x-m.e,ty=y-m.f;
 return [(tx*m.d-ty*m.c)/det,(ty*m.a-tx*m.b)/det]
}
function interact(x,y,touch=false){
 for(const margin of [0,touch?26:13])for(let k=active.length-1;k>=0;k--){
  const s=active[k];
  if(x<s.clip[0]||x>s.clip[1])continue;
  const [u,v]=locate(s.m,x,y),a=u-s.x,b=v-s.y;
  const pad=margin/Math.max(.08,Math.hypot(s.m.a,s.m.b));
  if(!(a>=-pad&&b>=-pad&&a<=s.w+pad&&b<=s.h+pad))continue;
  if(!s.bit)return s;
  const {alpha,aw,ah}=s.bit;
  const ax=Math.floor(a/s.w*aw),ay=Math.floor(b/s.h*ah),r=Math.ceil(pad/3);
  for(let j=Math.max(0,ay-r);j<=Math.min(ah-1,ay+r);j+=2)
   for(let i=Math.max(0,ax-r);i<=Math.min(aw-1,ax+r);i+=2)
    if(alpha[i+j*aw]>44)return s
 }
 return null
}
function render(c,pg,live){
 if(live===true)active=[];
 if(!fit(pg))return;
 const frame=live?track(pg):{t:.62,items:new Map()};
 const pair=pg.scenes.length===2;
 pg.scenes.forEach((n,i)=>{
  if(!n)return;
  const scene=registry.get(n),tex=pictures.get(n);if(!scene||!tex?.ready)return;
  const {w,h,draw}=scene;
  const start=pair?i*800:0,end=pair?start+800:1600;
  const ratio=Math.min((pair?770:1600)/w,(pair?1000:1040)/h);
  if(!frame.items.has(n))frame.items.set(n,{events:new Map(),last:null,state:{}});
  const item=frame.items.get(n);
  const age=id=>item.events.has(id)?frame.t-item.events.get(id).t:Infinity;
  const count=id=>item.events.get(id)?.count||pg.choices?.[n+'-'+id]||0;
  const last=()=>item.last;
  const sprite=(key)=>tex[key];
  const hit=(id,x,y,w,h,bit)=>{
   if(live!==true||id==null||!c.globalAlpha)return;
   active.push({pg,id,n,item,frame,m:c.getTransform(),x,y,w,h,bit,clip:[start,end]})
  };
  const group=(props,fn)=>{c.save();transform(c,props);fn();c.restore()};
  const part=(s,id,props)=>{
   if(!s)return;
   c.save();transform(c,props,s.x+s.w/2,s.y+s.h/2);
   if(c.globalAlpha>.002){
    c.drawImage(s.image,s.x,s.y,s.w,s.h);
    hit(id,s.x,s.y,s.w,s.h,s)
   }
   c.restore()
  };
  c.save();c.beginPath();c.rect(start,0,end-start,1040);c.clip();
  c.translate((start+end-w*ratio)/2,(1040-h*ratio)/2);c.scale(ratio,ratio);c.lineCap='round';c.lineJoin='round';
  draw({c,t:frame.t,sprite,part,group,age,count,last,state:item.state,hit});c.restore()
 });
 if(live===true&&frame.flash){
  const {x,y,t}=frame.flash,u=(frame.t-t)/.51;
  if(u>=0&&u<1){c.save();c.beginPath();c.arc(x,y,12+55*Math.sqrt(u),0,Math.PI*2);c.globalAlpha=(1-u)**2;c.lineWidth=5;c.strokeStyle='#d38b39';c.stroke();c.lineWidth=2;c.strokeStyle='white';c.stroke();c.restore()}
 }
}
function soundFor(n,id,count){
 if(!sound)return;
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  if(!audio)audio=new Audio();if(audio.state==='suspended')audio.resume().catch(()=>{});
  const scale=[0,2,4,7,9,12,14,16],seed=Array.from(String(id)).reduce((a,k)=>a+k.charCodeAt(0),0);
  const root=[261.63,329.63,293.66,392,220][n%5];
  let notes=[(seed+count-1)%5,2+(seed+count-1)%5],step=.095,length=.36,slide=1.012;
  if(n===3581){
   if(id==='king'){notes=[0,2,3,4,5,4,3,2,3,5];step=.14}
   else if(id==='lute')notes=[0,2,4,5,6];
   else if(id==='flute'){notes=[5,6,5,6,7];step=.082}
   else notes=[seed%5];
  }else if(n===3587)notes=[2,3,5,7];
  else if(n===3585){notes=[0];length=.17;slide=.39}
  else if(n===3582&&String(id).includes('rex')){notes=[0,1,0];slide=.35;length=.28}
  else if(n===3577||n===3586)notes=[1,4,3];
  for(let i=0;i<notes.length;i++){
   const o=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+i*step,base=root*2**(scale[notes[i]]/12);
   o.type=n===3577||n===3585?'triangle':'sine';o.frequency.setValueAtTime(base,at);o.frequency.exponentialRampToValueAtTime(base*slide,at+length*.8);
   g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.053,at+.009);g.gain.exponentialRampToValueAtTime(.0001,at+length);
   o.connect(g).connect(audio.destination);o.start(at);o.stop(at+length+.01)
  }
 }catch{}
}
function tap(x,y,touch){
 const s=interact(x,y,touch);if(!s)return false;
 const {frame,item,id,n,pg}=s,key=n+'-'+id,count=(item.events.get(id)?.count||pg.choices?.[key]||0)+1;
 if((n===3587&&id.startsWith('layer'))||(n===3584&&/^(sun|cloud)/.test(id))||(n===3580&&id==='door'))pg.choices={...pg.choices,[key]:count};
 item.events.set(id,{count,t:frame.t});item.last=id;
 frame.flash={x,y,t:frame.t};soundFor(n,id,count);return true
}
function hints(pg){return pg?.scenes?.map(n=>registry.get(n)?.hint).filter(Boolean)||[]}
function toggle(){sound=!sound;return sound}
window.LivePages={install,preload,fit,render,advance,seek,tap,soundFor,interact,hints,toggle,registry,transform,available:n=>pictures.get(n)?.ready,texture:(n,key)=>pictures.get(n)?.[key]};
})();
