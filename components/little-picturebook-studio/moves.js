/* Paper puppets. Layout and motion are measured from the transparent drawing.
   The optional inverse mapping follows bent edges and individual feet. */
(()=>{
'use strict';
const {PI,sin,cos,abs,min,max,sqrt,exp}=Math, TAU=PI*2;
const clamp=(x,a=0,b=1)=>min(b,max(a,x));
const profiles=new WeakMap();
const fallback={neck:.54,split:.5,legs:0,fill:.6,skew:0,wing:0,head:0};
function profile(img){
 if(!img)return fallback;
 if(profiles.has(img))return profiles.get(img);
 let result=fallback;
 try{
  const n=54,c=document.createElement('canvas');c.width=c.height=n;
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,n,n);
  const data=g.getImageData(0,0,n,n).data;
  let area=0,symm=0,side=0,top=0,core=0;
  const body=new Uint8Array(n*n),rows=new Uint8Array(n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const k=y*n+x;if(data[4*k+3]<61)continue;
   if((x-26.5)**2+(y-26.5)**2<100)core++;
   body[k]=1;area++;rows[y]++;side+=x/n-.5;top+=.5-y/n;
  }
  if(!area)return fallback;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)symm+=body[y*n+x]&body[y*n+n-1-x];
  // A run of empty columns between two feet identifies the part safe to split.
  let legs=0,split=.5,best=0;
  for(let x=15;x<=39;x++){
   let y=n-1;
   while(y>n*.57&&!body[y*n+x])y--;
   if(y>=n-7)continue;
   let l=0,r=0,support=0;
   for(let j=y+1;j<n;j++){
    const left=l,right=r;
    for(let i=0;i<n;i++){
     if(body[j*n+i]){if(i<x)l++;else r++}
    }
    if(l-left>=2&&r-right>=2)support++;
   }
   let score=n-y-1-abs(x-n*.5)*.22;
   if(support>(n-y-1)*.57&&min(l,r)>=max((n-y-1)*1.6,max(l,r)*.15)&&score>best){
    best=score;legs=(n-y-1)/n;split=(x+.5)/n
   }
  }
  // A narrower area separating two masses gives the hinge for a nod.
  let neck=.54,head=0;
  for(let y=15;y<=34;y++){
   const above=(rows[y-6]+rows[y-7]+rows[y-8])/3;
   const below=(rows[y+6]+rows[y+7]+rows[y+8])/3;
   const loss=(min(above,below)-(rows[y-1]+rows[y]+rows[y+1])/3)/n;
   if(loss>head){head=loss;neck=y/n}
  }
  result={legs,split,neck,head,fill:area/(n*n),core:core/316,skew:side/area,wing:symm/area,top:top/area};
 }catch{}
 profiles.set(img,result);return result
}
function suggest(img,info={}){
 const w=info.w||img.width||1,h=info.h||img.height||1;
 const W=info.width||w,H=info.height||h;
 const lower=((info.y||0)+h)/H,cy=lower-h/H/2,r=w/h;
 const k=profile(img);
 if(info.mode==='still'||(r>3&&lower>.85&&w/W>.45))return 'still';
 if(w/W>.87&&h/H>.76&&k.fill>.76)return 'swing';
 if(r>.86&&r<1.18&&k.wing>.57&&k.fill<.52&&k.core>.84&&h/H<.36&&cy<.53)return 'spin';
 if(k.legs>.20&&r<1.55&&k.fill>.13&&h/H>.12)return 'walk';
 if(r<1.04&&k.head>.17&&h/H>.16)return 'nod';
 if(r<.54)return 'swing';
 if(cy<.43&&r>.64&&r<1.01&&k.head>.063&&k.wing>.69&&k.fill<.76)return 'flutter';
 if(cy<.43&&r>1.18)return k.wing>.67&&k.fill<.63?'flutter':'fly';
 if(k.wing>.72&&k.fill<.59&&r>1.02&&r<2.5)return 'flutter';
 if(r>2.1)return lower>.77?'swing':'fly';
 if(cy<.37)return 'float';
 if(lower>.88&&r<1&&k.top>.04)return 'swing';
 if(k.head>.105&&r<1.3)return 'nod';
 if(k.fill>.63&&r>.71&&r<1.45&&h/H<.4)return 'jump';
 if(info.mode==='fly'||info.mode==='float'||info.mode==='jump'||info.mode==='swing')return info.mode;
 return r<.84?'swing':cy>.52?'jump':'float'
}
function windowed(t,len){return t>0&&t<len?sin(PI*t/len)**2:0}
function spring(t){return t>0&&t<2.2?exp(-3.65*t)*sin(14*t):0}
// All idle paths loop at 12 s; taps layer a short, independent response on top.
function pose(o,t,tap=-1,selected=false){
 let {x=0,y=0,w=1,h=1,mode='float',phase=0}=o;
 let a=(o.r||0)*PI/180,sx=1,sy=1;
 if(selected||mode==='still'&&(tap<0||tap>1.4))return {x,y,a,s:1,sx,sy};
 const d=min(w,h),span=min(d*.18,60),u=t*TAU/12,beat=phase+u*(4+Math.floor(abs(sin(phase*3))*2));
 const p=windowed(tap,1.23),pop=spring(tap),tail=spring(tap-.18);
 let dx=0,dy=0,tilt=0,anchor=0;
 switch(mode){
 case 'walk':{
  const cycle=u*11+phase;
  dx=span*(.60*sin(3*u+phase)+.09*sin(cycle));
  dy=-span*(.14+.10*p)*abs(sin(cycle));tilt=.046*cos(cycle)+.077*pop;
  sy=1+.018*sin(2*cycle)-.034*pop;
  anchor=.45;break
 }
 case 'jump':{
  const f=((beat/TAU)%1+1)%1,j=clamp((f-.14)/.56),air=4*j*(1-j);
  const q=clamp((tap-.09)/.74),leap=4*q*(1-q);
  const compress=.1*exp(-(((f-.095)/.057)**2))+.12*exp(-(((f-.745)/.071)**2))+
    (tap>=0?.13*exp(-(((tap-.065)/.049)**2))+.115*exp(-(((tap-.86)/.065)**2)):0);
  dy=-span*(air+.98*leap);tilt=.09*sin(2*PI*j)*air+.14*sin(TAU*q)*leap;
  sy=1-compress+.024*air+.044*leap;sx=1+compress*.68-.025*leap;anchor=.5;break
 }
 case 'swing':
  tilt=.11*sin(beat)+.14*pop+.06*tail;sy=1+.018*sin(beat*2);anchor=.47;break;
 case 'nod':
  tilt=.018*sin(beat)+.063*pop;sy=1+.013*cos(beat*2)-.047*tail;anchor=.48;break;
 case 'spin':
  tilt=phase+u*3+TAU*(tap>0?1-(1-clamp(tap/1.25))**3:0);dy=span*.18*sin(beat);break;
 case 'fly':
  dx=span*(1.23*sin(2*u+phase)+.68*pop);dy=span*(.51*sin(4*u+phase)+.10*sin(11*u+phase));
  tilt=.09*cos(4*u+phase)+.12*tail;break;
 case 'flutter':
  dx=.48*span*sin(3*u+phase);dy=.46*span*cos(5*u+phase)+.14*span*sin(14*u+phase);
  tilt=.09*sin(3*u+phase+.7)+.13*pop;break;
 case 'still':break;
 default:
  dx=span*.29*cos(beat);dy=span*.59*sin(beat);tilt=.052*sin(3*u+phase)+.18*pop;sy=1+.018*cos(beat)
 }
 if(mode!=='jump'){
  dy-=min(86,span)*(mode==='fly'||mode==='flutter'?1.15:.62)*p;
  sx*=1+.088*pop+.076*p;sy*=1-.083*pop+.089*p
 }
 dx+=sin(tilt)*anchor*h*sy;dy+=anchor*h*(1-cos(tilt)*sy);
 const ca=cos(a),sa=sin(a);
 return {x:x+dx*ca-dy*sa,y:y+dy*ca+dx*sa,a:a+tilt,s:sqrt(sx*sy),sx,sy}
}
// Each band is affine between two shared edge positions. The original crayon
// strokes remain continuous through a bend. Feet split only below a real gap.
function bands(o,img,t,tap,emit){
 const {mode,phase=0,w,h}=o,u=TAU*t/12;
 const d=min(w,h),fx=d/w,fy=d/h;
 const a=spring(tap),p=windowed(tap,1.3);
 const detail=max(w,h)<130?8:14;
 function series(vertical,start,end,n,offset,along,lo=0,hi=1){
  let z=start,v=offset(z),k=along(z);
  for(let i=1;i<=n;i++){
   const next=start+(end-start)*i/n,vo=offset(next),ko=along(next);
   emit(vertical,z,next,lo,hi,v,vo,k,ko);z=next;v=vo;k=ko
  }
 }
 const zero=()=>0;
 switch(mode){
 case 'nod':case 'swing':{
  const nod=mode==='nod',neck=nod?clamp(profile(img).neck,.36,.65):1;
  const beat=u*(nod?7:5)+phase,turn=.054*sin(beat)+.086*a;
  const dip=.046*(.5+.5*cos(beat*2))+.083*p;
  const z=y=>clamp(1-y/(neck+.16));
  series(false,0,1,detail,
    y=>fx*(nod?turn*z(y):.046*(1-y)**2*sin(beat+y*1.4)+.074*a*(1-y)**2),
    y=>nod?fy*dip*z(y)**.84:0);
  return true
 }
 case 'walk':{
  const k=profile(img),beat=u*11+phase;
  const knee=k.legs?1-k.legs:.71;
  const lean=y=>fx*(.039+.015*p)*cos(beat+2.1*y)*(1-y);
  series(false,0,knee,6,lean,zero);
  for(const side of k.legs?[-1,1]:[1]){
   const trig=beat+(side===1?0:PI),stride=sin(trig),lift=max(0,cos(trig));
   series(false,knee,1,4,
    y=>lean(y)+fx*(y-knee)*(.31+.095*p)*stride,
    y=>-fy*(y-knee)*(.28+.10*p)*lift*lift,
    k.legs&&side===1?k.split:0,k.legs&&side===-1?k.split:1)
  }
  return true
 }
 case 'flutter':case 'fly':{
  const flap=mode==='flutter',beat=u*(flap?14:9)+phase+.85*p;
  const fold=.18+.16*sin(beat)+.028*a;
  series(true,0,1,detail,
   x=>fy*(flap?(.125+.059*p)*abs(2*x-1)**1.48*sin(beat-1.2*abs(2*x-1)):
   .044*(x-.5)*2*sin(beat+x*4.2)+.057*a*(x-.5)),
   x=>flap?-(x-.5)*fold*abs(2*x-1):0);
  return true
 }
 default:return false
 }
}
function paint(g,img,o,t,tap=-1,selected=false){
 const {w,h}=o;
 if(selected||!['nod','walk','swing','fly','flutter'].includes(o.mode)||max(w,h)<26){
  g.drawImage(img,-w*.5,-h*.5,w,h);return
 }
 const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
 g.save();g.translate(-w*.5,-h*.5);g.scale(w,h);
 bands(o,img,t,tap,(vertical,z,next,lo,hi,v,vo,k,ko)=>{
  const step=next-z,scale=1+(ko-k)/step,shear=(vo-v)/step;
  const shift=z+k-z*scale,cross=v-z*shear;
  const bleed=min(step*.10,.42/(vertical?w:h));
  const start=max(0,z-bleed),len=min(1,next+bleed)-start;
  const x=vertical?start:lo,y=vertical?lo:start;
  const dw=vertical?len:hi-lo,dh=vertical?hi-lo:len;
  g.save();
  if(vertical)g.transform(scale,shear,0,1,shift,cross);
  else g.transform(1,0,shear,scale,cross,shift);
  g.drawImage(img,x*iw,y*ih,dw*iw,dh*ih,x,y,dw,dh);
  g.restore()
 });
 g.restore()
}
function local(o,img,x,y,t,tap=-1,selected=false){
 const p=pose(o,t,tap,selected),ca=cos(p.a),sa=sin(p.a);
 const u=((x-p.x)*ca+(y-p.y)*sa)/(p.sx*o.w)+.5;
 const v=(-(x-p.x)*sa+(y-p.y)*ca)/(p.sy*o.h)+.5;
 if(selected||max(o.w,o.h)<26)return [u,v];
 let found;
 const warped=bands(o,img,t,tap,(vertical,z,next,lo,hi,a,b,k,l)=>{
  const t0=((vertical?u:v)-z-k)/(next-z+l-k);
  if(t0<0||t0>1)return;
  const side=(vertical?v:u)-a-(b-a)*t0;
  if(side<lo||side>hi)return;
  const along=z+(next-z)*t0;
  found=vertical?[along,side]:[side,along]
 });
 return found||(warped?[-1,-1]:[u,v])
}
window.PaperAction={pose,paint,suggest,local};
})();
