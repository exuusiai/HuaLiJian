// 星月夜关卡。画面、辅助线、动作判定及局部上色沿用交付的版本。
'use strict';
const $=id=>document.getElementById(id), board=$('board'),canvas=$('picture'),img=$('painting'),c=canvas.getContext('2d'),ink=$('ink').getContext('2d'), svg=$('guides'), panel=$('control'),targets=$('targets');
const host=window.frameElement.museum
img.src=host.media.painting
$('texture').src=host.media.texture
$('painter').src=host.media.portrait
const S=canvas.width/1000, W=canvas.width,H=canvas.height;
c.scale(S,H/792);ink.scale(1.5,1.5);
const icons={
 zoom:'<circle cx="10" cy="10" r="7.3"/><path d="m16 16 6 6"/>',
 sound:'<path d="M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16 M19 5Q26 12 19 19"/>',
 mute:'<path d="M3 9H7L12 5V19L7 15H3Z M16 9L22 15 M16 15L22 9"/>',
 reset:'<path d="M4 11a8.4 8.4 0 1 1 2 7M4 4v7h7"/>',
 save:'<path d="M12 3v12m-5-5 5 5 5-5M3 15V21H21V15"/>',
 demo:'<circle cx="12" cy="12" r="9.3"/><path d="M10 8L16 12L10 16Z" fill="currentColor"/>',
 close:'<path d="M5 5l14 14m0-14L5 19"/>',
 check:'<path d="M4 12l5 5L20 6" stroke-width="3"/>',
 star:'<path d="M12 1Q13 10 23 12Q14 13 12 23Q10 14 1 12Q10 10 12 1Z" fill="currentColor"/>',
 moon:'<path d="M17 2C0 9 15 22 22 12C19 26 1 23 2 12Q3 1 17 2Z" fill="currentColor"/>',
 brush:'<path d="M7 14C9 11 19 1 21 3S14 16 10 17M7 14Q4 13 3 19L1 21Q10 22 10 17Z"/>',
 pin:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>'
};
const ico=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="none">'+icons[k]+'</svg>';
const quiet=host.reduced
document.body.classList.toggle('quiet',quiet)
let audio,enabled=!host.prefs.quiet&&host.prefs.volume>0,toastTimer,ready=false;
function chime(i=0,win=false){
 if(!enabled||document.hidden)return;
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();
 const f=[392,440,523,587,659,784,880,1046][i%8];
 (win?[1,1.25,1.5]:[1]).forEach((k,n)=>{const t=audio.currentTime+n*.11,o=audio.createOscillator(),g=audio.createGain();
 o.frequency.value=f*k;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.075*host.prefs.volume/100,t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+.52);
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.55)})}catch{}
}
function soundIcon(){$('sound').innerHTML=ico(enabled?'sound':'mute');$('sound').setAttribute('aria-pressed',String(enabled));$('sound').title=enabled?'关闭提示音':'开启提示音'}
$('sound').onclick=()=>{enabled=!enabled;host.sound(enabled);soundIcon();chime(2)};soundIcon();
function say(t,ms=1880){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').hidden=!t;if(t)toastTimer=setTimeout(()=>$('toast').hidden=true,ms)}
const lines=[
 ['天空的大旋涡','大旋涡转起来像什么？','按住金色圆点，沿蓝色虚线绕一圈，画到小星星。','#215da7','M235 226 C331 194 386 117 503 156 C599 184 641 287 556 302 C489 311 481 239 524 247 C552 253 542 278 525 265'],
 ['小旋涡','小旋涡藏在哪儿？','从金色圆点往下弯，再顺着虚线，绕到小星星。','#4787bf','M417 320 C445 388 549 403 621 345 C717 263 797 392 702 409 C649 418 645 359 675 367 Q697 376 682 389'],
 ['山上的长风','山顶的风吹向哪里？','从金色圆点出发，沿着山顶向右，拉一条长长的弧线。','#509ab3','M336 513 Q416 484 488 477 C622 472 655 452 735 438 S859 353 948 325'],
 ['柏树的树梢','柏树的顶有多高？','按住树上的金色圆点，顺着树干一直画到树尖。','#21655b','M205 682 C240 613 204 520 203 429 S220 291 201 227 S199 127 196 68'],
 ['柏树的侧枝','这根树枝往哪边弯？','看柏树的右边。从金色圆点往上画，跟着树枝拐个弯。','#46835a','M357 755 C320 689 383 639 347 580 C331 549 300 550 294 485']
];
// Locations in the original artwork, in a 1000 by 792 coordinate system.
const skyDetails=[
 [106,37,48,47],[232,25,32,30],[345,32,39,35],[411,51,34,32],[609,68,59,57],[235,140,44,43],[705,185,49,49],[326,259,33,34],[46,359,30,31],[132,379,35,44],[354,420,70,70],[902,139,99,103]
];
// The other small stars come back with the surrounding brushwork.
const lamps=[skyDetails[5],skyDetails[4],skyDetails[10],skyDetails[11]];
const moon=lamps.length-1;
const starNames=['柏树边的星星','天空上方的星星','小镇上方的大星星'];
const colors=[
 {label:'远山',x:769,y:544,q:'远山和天空在哪儿碰头？',a:'挑一个喜欢的颜色，再点画里的「涂远山」。',options:[['群青','#323f8a'],['松石绿','#277877'],['紫罗兰','#805894']]},
 {label:'小镇',x:724,y:674,q:'小镇的屋顶是什么形状？',a:'选个颜色，点「涂小镇」。比一比，房子和山谁的颜色深？',options:[['深夜蓝','#243856'],['苔藓绿','#41624e'],['栗子棕','#815437']]},
 {label:'窗灯',x:588,y:734,q:'小窗户像不像星星？',a:'挑一束灯光，点「涂窗灯」，看看哪扇窗最亮。',options:[['金黄','#ffcf54'],['橘红','#ff825f'],['奶白','#fff2bd']]}
];
const horizon='M0 567 C90 597 125 571 169 569 Q260 588 363 573 C416 564 425 519 486 566 C553 555 639 456 732 511 Q824 474 868 466 L887 440 L927 433 L911 419 Q974 385 1000 405 L1000 792H0Z';
const town='M0 632 C126 606 187 556 346 590 Q425 577 459 611 Q512 625 557 620 L565 500 L580 619 Q644 613 705 596 C743 562 757 579 794 561 Q835 588 868 566 Q899 584 937 570 T1000 561 V792 H0Z';
const cypress='M160 792 C124 760 109 688 151 595 Q164 568 149 530 Q133 455 160 391 Q146 339 149 247 Q155 288 171 316 L180 246 L187 274 C203 225 158 206 196 42 C229 100 174 163 214 220 Q230 247 221 357 L235 325 L244 400 Q252 478 259 510 L263 458 Q277 468 270 517 Q272 555 288 566 C273 523 287 471 302 453 C291 531 353 536 370 582 Q399 613 379 649 L438 602 C363 688 484 690 456 792Z';
const winPaths=['M478 672L490 671L491 685L480 685Z','M583 726L594 724L594 744L583 742Z','M601 727L611 724L611 740L602 745Z','M680 672L691 671L692 683L680 683Z','M730 649H743V656H730Z','M761 686L773 687V699L763 699Z','M786 685H796V696H786Z','M807 715L830 713L831 727L810 727Z','M524 657Q529 645 534 657V670H524Z','M844 706L856 705V715L845 716Z'];
const maskLand=new Path2D(horizon),maskTree=new Path2D(cypress),maskTown=new Path2D(town);
const layer=()=>{const el=document.createElement('canvas');el.width=W;el.height=H;const g=el.getContext('2d');g.scale(S,H/792);return g};
let sketch,night,original;
// Cumulative boundaries follow the curved bands of sky and the fork of the cypress.
// Drawing a cumulative area keeps adjacent brushwork continuous at every join.
const skyBands=[
 new Path2D('M-5 -5 H560 C505 103 640 103 645 229 C659 328 530 373 478 289 C446 235 429 193 356 249 C228 352 102 370 -5 265 Z'),
 new Path2D('M-5 -5 H1005 V289 C861 331 814 416 720 427 C591 441 512 436 411 452 C286 472 208 543 115 476 Q55 439 -5 476 Z')
];
const treeSpine=new Path2D('M-5 -5 H285 L273 452 Q259 517 281 580 C318 630 291 684 267 712 Q241 752 246 800 H-5Z');
const revealDistance=[635,795,990,790,386];
function showLandscape(){
 if(index===0)return;
 c.save();
 if(index<3)c.clip(skyBands[index-1]);
 stamp(c,night);
 lamps.forEach((_,i)=>{if(!lit.has(i))unlit(i)});
 c.restore();
 if(index<5){
  c.save();c.clip(maskTree);stamp(c,sketch);
  if(index===4){c.clip(treeSpine);stamp(c,original)}
  c.restore()
 }
}
function prepare(){
 original=layer();original.drawImage(img,0,0,1000,792);
 sketch=layer();sketch.drawImage($('texture'),0,0,550,405);sketch.drawImage($('texture'),550,0,550,405);sketch.drawImage($('texture'),0,405,550,405);sketch.drawImage($('texture'),550,405,550,405);
 // A graphite underdrawing preserves the same contours as the brushwork.
 const gray=document.createElement('canvas');gray.width=1000;gray.height=792;
 const a=gray.getContext('2d',{willReadFrequently:true});a.drawImage(img,0,0,1000,792);
 const pix=a.getImageData(0,0,1000,792),z=pix.data, v=new Float32Array(792000);
 for(let i=0;i<v.length;i++){const k=i*4;v[i]=.27*z[k]+.58*z[k+1]+.15*z[k+2]}
 function blur(input,r){
  const temp=new Float32Array(v.length),out=new Float32Array(v.length),d=r*2+1;
  for(let y=0;y<792;y++){const k=y*1000;let t=0;for(let i=-r;i<=r;i++)t+=input[k+Math.max(0,i)];
   for(let x=0;x<1000;x++){temp[k+x]=t/d;t+=input[k+Math.min(999,x+r+1)]-input[k+Math.max(0,x-r)]}}
  for(let x=0;x<1000;x++){let t=0;for(let i=-r;i<=r;i++)t+=temp[x+1000*Math.max(0,i)];
   for(let y=0;y<792;y++){out[x+y*1000]=t/d;t+=temp[x+1000*Math.min(791,y+r+1)]-temp[x+1000*Math.max(0,y-r)]}}
  return out
 }
 const smooth=blur(v,1),wide=blur(smooth,5);
 for(let i=0;i<v.length;i++){
  let k=4*i,grain=(255-v[i])*.16+Math.max(0,wide[i]-smooth[i])*1.86+Math.max(0,smooth[i]-v[i])*1.44;
  grain+=Math.min(42,Math.abs((smooth[i-1]??smooth[i])-(smooth[i+1]??smooth[i]))*.7+Math.abs((smooth[i-1000]??smooth[i])-(smooth[i+1000]??smooth[i]))*.7);
  z[k]=51;z[k+1]=59;z[k+2]=68;z[k+3]=Math.min(209,grain*1.15)
 }
 a.putImageData(pix,0,0);sketch.drawImage(gray,0,0,1000,792);
 // Give the largest shapes a distinct, continuous pencil contour.
 sketch.save();sketch.lineWidth=1.6;sketch.strokeStyle='#43485799';sketch.save();
 const behind=new Path2D();behind.rect(0,0,1000,792);behind.addPath(maskTree);
 sketch.clip(behind,'evenodd');sketch.stroke(maskLand);sketch.stroke(maskTown);sketch.restore();
 sketch.strokeStyle='#323b49b5';sketch.stroke(maskTree);
 skyDetails.forEach(([x,y,rx,ry],i)=>{
  sketch.beginPath();sketch.ellipse(x,y,rx*.74,ry*.74,0,0,7);sketch.strokeStyle='#535d6d80';sketch.lineWidth=1.2;sketch.stroke();
  if(i!==skyDetails.length-1){sketch.beginPath();sketch.ellipse(x,y,rx*.26,ry*.26,0,0,7);sketch.stroke()}
 });
 sketch.stroke(new Path2D('M929 83C831 92 828 201 918 194Q954 190 957 144C923 193 850 126 929 83Z'));sketch.restore();
 night=layer();night.drawImage(original.canvas,0,0,1000,792);
 night.save();night.clip(maskLand);night.drawImage(sketch.canvas,0,0,1000,792);night.restore();
 night.save();night.clip(maskTree);night.drawImage(original.canvas,0,0,1000,792);night.restore();
}
function stamp(g,source){g.drawImage(source.canvas,0,0,1000,792)}
function unlit(i){
 const [x,y,rx,ry]=lamps[i];
 const g=c;g.save();g.translate(x,y);g.scale(rx,ry);
 const grad=g.createRadialGradient(0,0,.73,0,0,1.1);grad.addColorStop(0,'#eeefef');grad.addColorStop(.75,'#eeefef62');grad.addColorStop(1,'#ffffff00');
 g.fillStyle=grad;g.fillRect(-1.1,-1.1,2.2,2.2);g.restore();
 g.save();g.beginPath();g.ellipse(x,y,rx*.8,ry*.8,0,0,7);g.clip();stamp(g,sketch);g.restore()
}
function region(k){
 const item=colors[k],choice=item.options[palette[k]][1];
 c.save();
 if(k<2){
  c.clip(maskLand);if(k===1)c.clip(maskTown);
  stamp(c,original);
  if(palette[k]!==0){
   c.fillStyle=choice;c.globalAlpha=k?.56:.73;c.globalCompositeOperation='color';c.fillRect(0,390,1000,402);
   c.globalCompositeOperation='screen';c.globalAlpha=k?.11:.17;c.fillRect(0,390,1000,402);
   c.globalAlpha=1;c.globalCompositeOperation='source-over'
  }
  if(!k){c.save();c.clip(maskTown);stamp(c,sketch);c.restore()}
  c.save();c.clip(maskTree);stamp(c,original);c.restore();
  if(k===1){for(const d of winPaths){c.save();c.clip(new Path2D(d));stamp(c,sketch);c.restore()}}
 }else{
  for(const d of winPaths){
   const path=new Path2D(d);c.shadowBlur=10*S;c.shadowColor=choice;c.fillStyle=choice;c.globalAlpha=.74;c.fill(path);c.shadowBlur=0;
   c.strokeStyle='#72472a';c.lineWidth=1.2;c.stroke(path)
  }
 }
 c.restore();
}
let stage=0,index=0,pos=0,lit=new Set(),palette=[0,0,0],painted=0,held=null,anim=0,points=[],demo=0,assist=false;
let strokes=[];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function render(){
 if(!ready)return;
 if(index<3)stamp(c,sketch);
 showLandscape();
 for(let i=0;i<painted;i++)region(i);
 // Retain the small bends from the player's five gestures as fine parallel brush marks.
 for(let j=0;j<Math.min(index,strokes.length);j++){
  const p=strokes[j];if(!p||p.length<3)continue;
  c.save();c.lineCap='round';c.lineJoin='round';
  for(let h=-2;h<=2;h++){
   c.beginPath();c.lineWidth=h===0?3.2:1.7;c.strokeStyle=h%2?'#15356862':(j<3?'#c3eaff6b':'#a4c99f5e');
   for(let k=0;k<p.length;k++){const a=p[Math.max(0,k-1)],b=p[Math.min(p.length-1,k+1)],ang=Math.atan2(b.y-a.y,b.x-a.x),off=h*(3.5+.4*Math.sin(k*.43));
    const xx=p[k].x-Math.sin(ang)*off,yy=p[k].y+Math.cos(ang)*off;
    if((k+h*2+50)%8===0)c.moveTo(xx,yy);else c.lineTo(xx,yy)
   }
   c.stroke()
  }
  c.restore()
 }
}
function sparkle(x,y){
 if(quiet)return;
 const t=document.createElementNS('http://www.w3.org/2000/svg','g');
 t.setAttribute('transform','translate('+x+' '+y+')');$('effects').append(t);
 for(let i=0;i<9;i++){
  const p=document.createElementNS(t.namespaceURI,'path'),r=i*Math.PI*2/9;
  p.setAttribute('d','M0 -10L3 -3L10 0L3 3L0 10L-3 3L-10 0L-3 -3Z');p.setAttribute('fill',i%2?'#ffda63':'#fff7cc');p.setAttribute('stroke','#d39127');p.setAttribute('stroke-width','.8');t.append(p);
  p.animate([{transform:'scale(.5)',opacity:1},{transform:'translate('+Math.cos(r)*69+'px,'+Math.sin(r)*69+'px) scale(1.2)',opacity:1,offset:.52},{transform:'translate('+Math.cos(r)*95+'px,'+Math.sin(r)*95+'px) scale(.3)',opacity:0}],{duration:690,easing:'ease-out',fill:'forwards'})
 }
 setTimeout(()=>t.remove(),740)
}
// The finished canvas is immediately usable. Only the temporary cover animates.
const cover=document.createElement('canvas');
cover.width=W;cover.height=H;cover.hidden=true;cover.setAttribute('aria-hidden','true');
canvas.after(cover);
const coverInk=cover.getContext('2d');
function finishReveal(){
 cancelAnimationFrame(anim);anim=0;cover.hidden=true
}
function sweep(x,y){
 finishReveal();
 if(quiet){render();return}
 coverInk.drawImage(canvas,0,0);render();
 const radius=revealDistance[index-1]*S, start=performance.now();
 cover.hidden=false;
 function move(t){
  const f=clamp((t-start)/610,0,1);
  const r=radius*(1-(1-f)**2);
  coverInk.save();coverInk.globalCompositeOperation='destination-out';
  coverInk.beginPath();coverInk.arc(x*S,y*H/792,r+8,0,Math.PI*2);coverInk.fill();coverInk.restore();
  if(f<1)anim=requestAnimationFrame(move);else finishReveal()
 }
 move(start)
}
const NS='http://www.w3.org/2000/svg';
function pathSamples(d){
 const path=document.createElementNS(NS,'path');path.setAttribute('d',d);
 const length=path.getTotalLength(),n=Math.ceil(length/4);
 return Array.from({length:n+1},(_,i)=>{const p=path.getPointAtLength(length*i/n);return {x:p.x,y:p.y}})
}
const routes=lines.map(l=>pathSamples(l[4]));
function paintStroke(g,path,n,color,w=13){
 if(!n)return;
 g.save();g.lineCap=g.lineJoin='round';g.strokeStyle=color;
 for(let a=0;a<5;a++){
  g.lineWidth=a?1.1:w;g.globalAlpha=a?.62:.89;
  g.beginPath();
  for(let i=0;i<=n;i++){
   const p=path[i],u=path[Math.min(path.length-1,i+1)],v=path[Math.max(0,i-1)],r=Math.atan2(u.y-v.y,u.x-v.x);
   const k=a?((a%2?1:-1)*(a<3?4:8)+Math.sin(i*.27+a)*1.3):0;
   g.lineTo(p.x-Math.sin(r)*k,p.y+Math.cos(r)*k)
  }
  if(a===1)g.strokeStyle='#ffffff96';else g.strokeStyle=color;
  g.stroke();
 }
 g.restore()
}
function drawInk(){
 ink.clearRect(0,0,1000,792);
 if(stage!==0||index>=5)return;
 if(pos)paintStroke(ink,strokes[index]||routes[index],pos,lines[index][3]);
}
function cue(){
 svg.replaceChildren();drawInk();
 if(stage||index>=5)return;
 points=routes[index];const d=lines[index][4],last=points.at(-1);
 const wide=board.clientWidth<440;
 let arrows='';
 const fractions=index===4?[.46]:index<2?[.22,.51,.73]:[.23,.55,.83];
 for(const frac of fractions){
  let k=Math.floor(frac*(points.length-1)),p=points[k],a=points[k-3],b=points[k+3];
  const deg=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
  arrows+='<g data-part="'+frac+'" transform="translate('+p.x+' '+p.y+') rotate('+deg+') scale('+(wide?1.35:1)+')"><path d="M-15 -13L2 0L-15 13" fill="none" stroke="white" stroke-width="13"/><path d="M-15 -13L2 0L-15 13" fill="none" stroke="#174f99" stroke-width="7"/></g>'
 }
 
 svg.innerHTML='<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="#ffffffea" stroke-width="18" d="'+d+'"/><path id="march" stroke="#265a9e" stroke-width="7" stroke-dasharray="13 17" d="'+d+'"/>'+arrows+
 '<g transform="translate('+last.x+' '+last.y+')"><circle r="23" fill="white" stroke="#275393" stroke-width="3"/><path d="M0 -17Q2 -3 16 0Q2 3 0 17Q-3 2 -16 0Q-3 -2 0 -17" fill="#ffbf32" stroke="#ce881b" stroke-width="1.3"/></g></g>'+
 '<g id="pencil"><circle id="startPulse" r="34" fill="#ffcf524a" stroke="#f8b22f" stroke-width="3"/><circle r="25" fill="#ffc847" stroke="#fff" stroke-width="5"/><circle r="9" fill="#a75a11"/></g>';
 penAt(pos)
}
function penAt(i){
 const p=points[i],pen=$('pencil');if(!pen)return;
 pen.setAttribute('transform','translate('+p.x+' '+p.y+') scale('+(board.clientWidth<430?1.26:1)+')');
 // Only the part still to draw stays dotted.
 const remain=points.slice(i).map((v,k)=>(k?'L':'M')+v.x.toFixed(1)+' '+v.y.toFixed(1)).join(' ');
 $('march').setAttribute('d',remain);
 const trail=svg.firstChild.firstChild;trail.setAttribute('d',remain);
 for(const [j,a] of [...svg.firstChild.children].slice(2,-1).entries()){
  a.style.visibility=i/points.length>=Number(a.dataset.part)?'hidden':'visible'
 }
}
function stopDemo(){
 if(!demo)return;
 cancelAnimationFrame(demo);demo=0;cue();say('');if($('demo'))$('demo').innerHTML=ico('demo')+'看示范'
}
function showDemo(){
 if(demo){stopDemo();return}

 const start=performance.now(),from=pos,duration=Math.max(1200,(points.length-from)*18);
 $('demo').textContent='停止示范';say('看看金色圆点怎么走，等会儿你来试。',duration);
 const step=t=>{
  const f=clamp((t-start)/duration,0,1),n=Math.floor(from+(points.length-1-from)*f);
  drawInk();paintStroke(ink,points,n,'#e19620',10);penAt(n);
  if(f<1)demo=requestAnimationFrame(step);else{stopDemo();say('轮到你啦！从金色圆点出发。')}
 };
 demo=requestAnimationFrame(step)
}
function finishStroke(){
 ignoreClickUntil=performance.now()+240;
 held=null;chime(index,index===4);
 const end=points.at(-1);sparkle(end.x,end.y);
 index++;pos=0;
 sweep(end.x,end.y);cue();panelUI();
 say('')
}
function beginStroke(p){
 if(!strokes[index])strokes[index]=[points[0]];
 const limit=clamp(27500/board.clientWidth,41,82);
 if(dist(p,points[pos])>limit){say(pos?'从金色圆点接着画吧。':'先按住金色圆点，再沿箭头画。');return false}
 say('');return true
}
function advance(p,tap=false){
 if(!points[pos])return;
 const last=points.length-1,range=clamp(17500/board.clientWidth,32,56);
 let best=pos,d=dist(p,points[pos]);
 const upper=Math.min(last,pos+(tap?26:19));
 for(let j=pos+1;j<=upper;j++){
  const r=dist(points[j],p);if(r<d){best=j;d=r}
 }
 if(d>range){if(tap)say('跟着蓝色箭头，点圆点前面的虚线。');return}
 if(best===pos){if(tap)say('点金色圆点前面的蓝色虚线，沿箭头往前走。',1250);return}
 const arr=strokes[index]??=[points[0]],was=pos;
 const a=arr[was],offsetX=a.x-points[was].x,offsetY=a.y-points[was].y;
 for(let j=pos+1;j<=best;j++){
  const f=(j-was)/(best-was);
  arr[j]={x:points[j].x+offsetX*(1-f)+(p.x-points[best].x)*.32*f,y:points[j].y+offsetY*(1-f)+(p.y-points[best].y)*.32*f}
 }
 if(tap)say('');pos=best;scheduleSave();
 if(pos>=last-3){
  while(pos<last)arr[++pos]=points[pos];
  finishStroke()
 }else{drawInk();penAt(pos)}
}
function coord(e){
 const b=board.getBoundingClientRect();
 return {x:(e.clientX-b.left)*1000/b.width,y:(e.clientY-b.top)*792/b.height}
}
board.addEventListener('pointerdown',e=>{
 if(!ready||switching||stage||index>=5||!e.isPrimary||e.button!==0)return;
 e.preventDefault();stopDemo();const p=coord(e);
 if(assist){if(!strokes[index])strokes[index]=[points[0]];advance(p,true);return}
 if(!beginStroke(p))return;
 held=e.pointerId;board.setPointerCapture(held)
});
board.addEventListener('pointermove',e=>{
 if(held!==e.pointerId)return;
 const events=e.getCoalescedEvents?.()||[];
 for(const sample of events){if(held===null)break;advance(coord(sample))}
 if(held!==null)advance(coord(e))
});
function release(e){
 if(held!==e.pointerId)return;
 if(e.type==='pointerup')advance(coord(e));
 if(held!==null){held=null;say(pos?'停一停也没关系，从金色圆点接着画。':'按住金色圆点，向箭头的方向拖动。',1550)}
}
for(const ev of ['pointercancel','pointerup','lostpointercapture'])board.addEventListener(ev,release);
function hintStar(){
 const k=lamps.findIndex((_,j)=>!lit.has(j));
 if(k<0)return;
 targets.querySelectorAll('button').forEach(b=>b.classList.toggle('isHint',Number(b.dataset.i)===k));
 const [x,y]=lamps[k];sparkle(x,y);say(k===moon?'看看右上角的月亮。':'找找'+starNames[k]+'。')
}
function light(i){
 if(stage!==1||switching||lit.has(i))return;
 const [x,y]=lamps[i];say('');lit.add(i);render();chime(lit.size%6,lit.size===lamps.length);sparkle(x,y);
 const b=targets.querySelector('[data-i="'+i+'"]'),focused=document.activeElement===b;
 b?.remove();
 targets.querySelector('button')?.classList.add('isHint');
 panelUI();if(focused)(targets.querySelector('button')||board).focus({preventScroll:true});

}
function setTargets(){
 targets.replaceChildren();
 if(stage===1){
  lamps.forEach(([x,y,r],i)=>{
   if(lit.has(i))return;
   const el=document.createElement('button');
   el.className='light'+(!targets.children.length?' isHint':'');el.dataset.i=i;
   el.style.cssText='left:'+x/10+'%;top:'+y/7.92+'%;--size:'+clamp(r*.14,7.3,13)+'%';
   el.setAttribute('aria-label',i===moon?'点亮月亮':'点亮'+starNames[i]);el.innerHTML=ico(i===moon?'moon':'star');
   el.onclick=e=>{e.stopPropagation();light(i)};targets.append(el)
  })
 }else if(stage===2&&painted<3){
  const item=colors[painted],t=document.createElement('button');
  t.className='fill';t.style.cssText='left:'+item.x/10+'%;top:'+item.y/7.92+'%;--chosen:'+item.options[palette[painted]][1];
  t.innerHTML='<i></i>涂'+item.label;t.onclick=e=>{e.stopPropagation();fillRegion()};targets.append(t)
 }
}
function fillRegion(){
 if(painted===3||stage!==2||switching)return;
 const item=colors[painted];painted++;render();setTargets();panelUI();sparkle(item.x,item.y);chime(painted,painted===3);
 say('')
}
function undoFill(){
 if(painted<=0||stage!==2||switching)return;
 painted--;say('');render();setTargets();panelUI()
}
board.addEventListener('click',e=>{
 if(!ready||switching||e.target!==board||performance.now()<ignoreClickUntil)return;
 const p=coord(e);
 if(stage===1&&lit.size!==lamps.length){
  let min=Infinity,k;
  lamps.forEach(([x,y,r],i)=>{if(lit.has(i))return;const d=Math.hypot(x-p.x,y-p.y)/Math.max(r*1.12,20000/board.clientWidth);if(d<min){min=d;k=i}});
  if(min<=1)light(k);else hintStar()
 }else if(stage===2&&painted<3){
  const hit=path=>c.isPointInPath(path,p.x*S,p.y*H/792);
  if(!hit(maskTree)&&hit(maskLand)&&(painted===0?!hit(maskTown):hit(maskTown)))fillRegion();
  else{const a=colors[painted];sparkle(a.x,a.y);say('试试点画里的「涂'+a.label+'」。')}
 }else if(stage===3)openView(true)
});
board.onkeydown=e=>{
 if(e.target!==board||!ready||switching||stage>0&&e.repeat)return;
 if(!['ArrowRight','Enter',' '].includes(e.key))return;e.preventDefault();
 if(!stage&&index<5){stopDemo();strokes[index]??=[points[0]];advance(points[Math.min(pos+12,points.length-1)],true)}
 else if(stage===1&&lit.size<lamps.length)light(lamps.findIndex((_,i)=>!lit.has(i)));
 else if(stage===2&&painted<3)fillRegion();else if(stage===3)openView(true)
};
function btn(host,text,fn,style='outline',id=''){
 const b=document.createElement('button');b.className=style;b.innerHTML=text;b.onclick=fn;if(id)b.id=id;host.append(b);return b
}
function block(cls,html=''){const d=document.createElement('div');d.className=cls;d.innerHTML=html;panel.append(d);return d}
function chat(q,a){$('ask').textContent=q;$('reply').textContent=a}
function meter(title,n,total,label,now=true){
 block('stat','<span>'+title+'</span><span id="counter">'+label+'</span>');
 const m=block('progress');m.id='meter';m.setAttribute('role','progressbar');m.setAttribute('aria-label',title);m.setAttribute('aria-valuemax',total);m.setAttribute('aria-valuenow',n);
 for(let j=0;j<total;j++){const seg=document.createElement('i');seg.className=j<n?'filled':j===n&&now?'live':'';m.append(seg)}
}
function markTrack(){
 document.querySelectorAll('.track li').forEach((el,k)=>{
  el.className=k<stage?'passed':k===stage?'on':'';
  if(k===stage)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
  el.firstChild.textContent=k<stage?'✓':String(k+1)
 });
}
function panelUI(){
 if(stage===0&&index===5)return autoAdvance(1)
 if(stage===1&&lit.size===lamps.length)return autoAdvance(2)
 if(stage===2&&painted===3)return autoAdvance(3)
 panel.replaceChildren();markTrack();scheduleSave();
 board.dataset.mode=['trace','star','fill','done'][stage];board.dataset.top=String(stage===2||(!stage&&index===4));
 board.setAttribute('aria-label',['沿轨迹描画。按住起点拖动，或用右方向键一段段前进。','点亮三颗星星和月亮，按回车点亮下一处。','选择颜色后点画里的标记填色。','我的星月夜，点击放大。'][stage]);
 if(stage===0){
  const l=lines[index];
  chat(l[1],assist?'沿着蓝色虚线，一小段一小段地点。金色圆点跟着你走，直到碰到小星星。':l[2]);
  meter(l[0],index,5,'已点亮 '+index+' / 5 块');
  const bar=block('actions');
  btn(bar,ico('demo')+'看示范',showDemo,'outline','demo');
  btn(bar,ico(assist?'brush':'pin')+(assist?'换成拖画':'分段点画'),()=>{stopDemo();assist=!assist;panelUI();say(assist?'点金色圆点前面的虚线，慢慢往前走。':'按住金色圆点，沿着箭头拖动。')},'outline','assist');
 }else if(stage===1){
  const n=lit.size;
  const remaining=lamps.findIndex((_,i)=>!lit.has(i));
  if(!n)chat('星星和月亮，谁的光圈大？','轻点三颗星和一弯月。喜欢哪一颗，就从它开始。');
  else if(n===3&&remaining===moon)chat('还差谁呀？','右上角藏着一弯月亮，像一只小船。点一点，给它添上金色！');
  else if(n===3)chat('最后一颗在哪里？','看看'+starNames[remaining]+'。轻轻一点，让它和月亮一起发光。');
  else if(lit.has(moon))chat('月亮的光好大呀！','它身边有一圈圈弯曲的笔触。再点一颗星星，比比看，谁的光圈更大？');
  else chat('星光怎么一圈一圈的？','我用短笔触围着亮点画圈，光就像在往外跑。再点亮一处看看吧！');
  meter('三颗星星和月亮',n,lamps.length,'已点亮 '+n+' / 4',false);
  btn(block('actions'),ico('pin')+(remaining===moon?'帮我找月亮':'帮我找星星'),hintStar,'outline','hint')
 }else if(stage===2){
  const a=colors[painted];chat(a.q,a.a);
  block('stat','<span>给'+a.label+'选颜色</span><span id="counter">第 '+(painted+1)+' / 3 处</span>');
  const colorsBar=block('swatches');
  a.options.forEach(([name,code],j)=>{
   const chosen=palette[painted]===j;
   const b=btn(colorsBar,'<i style="--c:'+code+';--fg:'+(painted===2?'#49331b':'white')+'">'+(chosen?ico('check'):'')+'</i>'+name,()=>{
    palette[painted]=j;chime(j);panelUI();setTargets();say('选好了，点画里的「涂'+a.label+'」。',1150)
   },'color');b.setAttribute('aria-pressed',String(chosen))
  });
  if(painted)btn(block('actions'),'重选'+colors[painted-1].label+'的颜色',undoFill,'outline','undo')
 }else{
  showFinished()
 }
}
function refresh(redraw=true){
 $('caption').textContent=stage===3?'我的《星月夜》':'梵高《星月夜》 · 1889';
 if(redraw)render()
 cue();setTargets();panelUI()
}
function go(n){
 if(!ready)return;
 const moving=!!switching
 cancelAdvance();stopDemo();held=null;finishReveal();stage=n;say('');refresh(!moving)
 if(!moving)chime(n,true)
 if(stage===3)reveal()
 if(!document.hidden&&!opened())board.focus({preventScroll:true})
 if(!quiet&&!document.hidden)for(const el of [$('chat'),panel,targets])
   el.animate?.([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'})
}
function save(){
 const a=document.createElement('a');a.download=stage===3?'我的星月夜.png':'星月夜练习.png';
 const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;const g=tmp.getContext('2d');g.drawImage(canvas,0,0);if(!stage&&index<5)g.drawImage($('ink'),0,0,W,H);
 tmp.toBlob(blob=>{if(!blob)return say('保存失败，请重试。');a.href=URL.createObjectURL(blob);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)},'image/png')
}
function resetPrompt(){
 if(!ready)return;
 stopDemo();$('restart').showModal()
}
$('cancel').onclick=()=>$('restart').close();
$('confirm').onclick=()=>{
 cancelAdvance();$('restart').close();index=pos=painted=0;assist=false;strokes=[];lit.clear();palette=[0,0,0];$('effects').replaceChildren();go(0)
};
$('reset').innerHTML=ico('reset')+'<span>重来</span>';$('reset').onclick=resetPrompt;
$('original').innerHTML=ico('zoom')+'<span>看原画</span>';$('original').onclick=()=>openView(false);
$('closeView').innerHTML=ico('close');$('closeView').onclick=()=>$('viewer').close();
function openView(own){
 stopDemo();const v=$('viewer');
 $('viewTitle').textContent=own?'我的《星月夜》':'梵高《星月夜》';$('source').hidden=own;img.hidden=own;
 v.querySelector('#mine')?.remove();
 if(own){const p=new Image();p.id='mine';p.alt='我完成的星月夜';p.src=canvas.toDataURL();v.insertBefore(p,$('source'))}
 v.showModal()
}
$('viewer').addEventListener('close',()=>{img.hidden=false;$('viewer').querySelector('#mine')?.remove()});
$('viewer').addEventListener('click',e=>{if(e.target===$('viewer'))$('viewer').close()});
window.addEventListener('resize',()=>{if(!ready)return;stopDemo();if(!stage)cue()});

// 只有真实交互改变进度。示范只画临时笔迹，菜单或原画弹层打开时暂停切换。
let switching=0,autoTimer=0,saveTimer=0,ignoreClickUntil=0,disposed=false,crediting
const opened=()=>!!document.querySelector('dialog[open]')
function cancelAdvance(){
 clearTimeout(autoTimer);switching=0;board.removeAttribute('aria-busy')
 panel.inert=false;document.body.classList.remove('between')
}
function resumeAdvance(){
 if(!switching||opened()||disposed)return
 clearTimeout(autoTimer)
 const target=switching
 autoTimer=setTimeout(()=>{
   if(disposed||opened()||switching!==target||target!==stage+1)return
   go(target)
 },quiet?0:900)
}
function autoAdvance(target){
 if(switching===target)return
 cancelAdvance()
 switching=target;board.setAttribute('aria-busy','true')
 // 保留上一步的原句，让画面先显色，再一次换成新任务。
 panel.inert=true;document.body.classList.add('between')
 const bar=$('meter')
 if(bar){
   const total=bar.children.length
   bar.setAttribute('aria-valuenow',total)
   bar.lastChild.className='filled'
   $('counter').textContent=total+' / '+total
 }
 persist()
 // 完成上色即记录通关，短暂显色期间退出也不会丢失奖励。
 if(target===3)credit()
 resumeAdvance()
}
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('close',resumeAdvance)
function snapshot(){
 return {version:1,index,pos,stage:switching||stage,lit:Array.from(lit),palette,painted,strokes,assist}
}
function persist(){
 clearTimeout(saveTimer)
 if(ready&&!disposed)host.saveProgress(snapshot())
}
function scheduleSave(){
 clearTimeout(saveTimer)
 if(!ready||disposed)return
 saveTimer=setTimeout(persist,125)
}
function restore(data){
 if(data?.version!==1||!Array.isArray(data.strokes)||data.strokes.length>5)return
 if(!Number.isInteger(data.index)||data.index<0||data.index>5||!Array.isArray(data.lit))return
 if(!Array.isArray(data.palette)||data.palette.length!==3||!data.palette.every(v=>[0,1,2].includes(v)))return
 if(data.strokes.some((path,i)=>!Array.isArray(path)||path.length>routes[i].length||
   path.some(p=>!Number.isFinite(p?.x)||!Number.isFinite(p?.y))))return
 if(data.index&&routes.slice(0,data.index).some((path,i)=>!data.strokes[i]?.length))return
 if(!Number.isInteger(data.pos)||data.pos<0||!Number.isInteger(data.painted))return
 index=data.index;strokes=data.strokes
 pos=index===5?0:clamp((data.pos|0),0,Math.max(0,(strokes[index]?.length||0)-1))
 assist=!!data.assist
 lit=new Set(index===5?data.lit.filter(i=>Number.isInteger(i)&&lamps[i]):[])
 palette=data.palette
 painted=lit.size===lamps.length?clamp(data.painted,0,3):0
 // 退出的瞬间可能仍在显色。恢复时按已经完成的动作确定环节。
 stage=index<5?0:lit.size<lamps.length?1:painted<3?2:3
}
function credit(){
 return crediting??=host.complete().catch(()=>{
   crediting=null;say('进度暂时没有存好，画还在，可以先下载。')
 })
}
async function reveal(){
 await credit()
 if(!disposed&&stage===3)await host.reveal().catch(()=>say('礼物暂时没能打开，先保存画作吧。'))
}
function showFinished(){
 chat('你最喜欢画里的哪一处？','退后一点看看。'+colors[0].options[palette[0]][0]+'色的山脚下，亮起了'+colors[2].options[palette[2]][0]+'色的灯。')
 const art=()=>canvas.toDataURL('image/png')
 const row=block('actions')
 btn(row,'收进绘本',async e=>{
   const b=e.currentTarget;b.disabled=true
   if(await host.collect(art())){b.textContent='已收录'}
   else {b.disabled=false;say('收录未成功，试试下载作品。')}
 },'main','keepPainting')
 btn(row,'挂到展厅',()=>host.exhibit(art()),'outline','exhibit')
 const more=block('actions secondary')
 btn(more,'调整配色',()=>{painted=0;go(2)},'link','edit')
 btn(more,ico('save')+'下载',save,'link','save')
 btn(more,ico('brush')+'去画画',()=>host.paint(),'link','paint')
}
function showExit(){
 if(opened()||disposed)return
 stopDemo()
 clearTimeout(autoTimer)
 persist()
 $('stay').textContent=stage===3?'看看作品':'继续画'
 $('exitHeading').textContent=stage===3?'去哪儿看看？':'先休息一下？'
 $('exit').showModal()
}
$('exitMenu').onclick=showExit
$('stay').onclick=()=>$('exit').close()
$('choose').onclick=()=>host.leave('levels')
$('toRoom').onclick=()=>host.leave('home')
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!opened()){
   e.preventDefault()
   showExit()
 }
})
function closeScene(){
 if(disposed)return
 persist();disposed=true
 cancelAdvance();clearTimeout(toastTimer)
 stopDemo();finishReveal()
 audio?.close().catch(()=>{})
}
window.addEventListener('pagehide',persist)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)persist()
})
async function start(){
 await Promise.all([img.decode(),$('texture').decode()])
 if(disposed)return
 prepare();restore(host.draft);ready=true;refresh()
 host.ready({close:closeScene})
 if(stage===3)reveal()
}
start().catch(()=>host.failed())

