/* Reuse a character with all of its own articulated joints in a different scene.
   A second transform stack routes just the chosen pieces to the new page. */
(()=>{
const cast=[
 [3576,'rabbit ears balloonR balloonL','气球兔子'],
 [3577,'dance radio','机器人'],
 [3578,'snail eyes towers shell','彩色蜗牛'],
 [3582,'fly','翼龙'],
 [3579,'turtle head','花乌龟'],
 [3582,'rex tail','长尾恐龙'],
 [3583,'hop wind flag','风车小人'],
 [3578,'butterfly','蝴蝶'],
 [3582,'sail','小恐龙'],
 [3579,'bunny','蓝耳兔'],
 [3575,'hand hat step','帽子小人'],
 [3584,'kid','雨中小孩'],
 [3576,'sun','红太阳'],
 [3576,'blossom','粉色花朵'],
 [3576,'palm','椰子树'],
 [3578,'cloud1','蓝色云朵']
].map(([n,parts,name],key)=>({n,ids:parts.split(' '),key,name}));
let helper;
function tiles(artwork){return cast.filter(p=>artwork?.[p.n])}
function paint(g,item,t,elapsed,box){
 const f=cast[item.key];if(!f||!LivePages.available(f.n))return;
 const ref=LivePages.registry.get(f.n);
 if(!helper)helper=canvas(2,2).getContext('2d');
 const c=helper;
 c.save();c.setTransform(1,0,0,1,0,0);
 const origin=f.ids[0],when=id=>id===origin?elapsed:Infinity;
 const group=(p,fn)=>{c.save();LivePages.transform(c,p);fn();c.restore()};
 function part(s,id,p){
  if(!s||!f.ids.includes(id))return;
  c.save();LivePages.transform(c,p,s.x+s.w/2,s.y+s.h/2);
  const m=c.getTransform();
  if(box){
   for(const x of [s.x,s.x+s.w])for(const y of [s.y,s.y+s.h]){
    const u=m.a*x+m.c*y+m.e,v=m.b*x+m.d*y+m.f;
    box.l=Math.min(box.l,u);box.r=Math.max(box.r,u);box.t=Math.min(box.t,v);box.b=Math.max(box.b,v)
   }
  }else{
   g.save();g.transform(m.a,m.b,m.c,m.d,m.e,m.f);g.globalAlpha*=c.globalAlpha;g.drawImage(s.image,s.x,s.y,s.w,s.h);g.restore()
  }
  c.restore()
 }
 try{ref.draw({c,t,sprite:key=>LivePages.texture(f.n,key),part,group,age:when,count:()=>0,last:()=>null,state:{},hit:()=>{}})}
 finally{c.restore()}
}
function measure(key){
 const box={l:Infinity,t:Infinity,r:-Infinity,b:-Infinity};paint(null,{key},.38,Infinity,box);
 const {l,t,r,b}=box;return {x:(l+r)*.5,y:(t+b)*.5,w:r-l,h:b-t}
}
function draw(g,item,t,elapsed=Infinity){
 const b=item.artBox; if(!b)return;
 g.save();g.scale(item.w/b.w,item.h/b.h);g.translate(-b.x,-b.y);paint(g,item,t,elapsed);g.restore()
}
function make(key){
 const b=measure(key),f=308/Math.max(b.w,b.h);
 return {type:'character',key,origin:cast[key].n,w:b.w*f,h:b.h*f,x:400,y:470,r:0,mode:'native',artBox:b}
}
async function show(){
 const choices=tiles(book.artwork);if(!choices.length)return stickerBox(true);
 modal('挑一张贴纸','<div class="choices">'+btn('cast','画里的角色','','chip chosen')+btn('otherStickers','基础贴纸','','chip')+'</div><div class="stickergrid castGrid">'+choices.map(f=>'<button disabled aria-label="'+f.name+'" title="'+f.name+'" data-act="character:'+f.key+'"><canvas width="188" height="188"></canvas></button>').join('')+'</div><div class="row space"><span class="hint">角色会保留原来的动作，拖一拖可以换位置。</span>'+btn('material','用我的素材','plus','soft')+'</div>');
 const token=modalToken;
 $$('.castGrid canvas').forEach(async(el,i)=>{
  const f=choices[i];await LivePages.preload({scenes:[f.n]});
  if(token!==modalToken||!el.isConnected)return;
  const g=el.getContext('2d'),o=make(f.key);g.translate(94,94);g.scale(.54,.54);draw(g,o,.38);
  el.parentNode.disabled=false
 })
}
function insert(k){
 const actor=make(k);actor.x=page().cover?1170:page().layers.filter(l=>l.type==='character').length%2?1120:440;
 change(()=>page().layers.push(actor));closeModal();select(actor);playing=true;updateUI()
}
window.Cast={show,tiles,insert,draw};
})();
