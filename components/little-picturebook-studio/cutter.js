// Local paper segmentation and cutout construction. No network, names or preset compositions.
(()=>{
'use strict';
const {min,max,abs,round,floor,ceil,hypot}=Math;
const bound=(x,a,b)=>x<a?a:x>b?b:x;
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const clamp=x=>x<0?0:x>1?1:x;
const quantile=(a,q)=>a.sort((i,j)=>i-j)[floor((a.length-1)*q)]||0;
const fail=(width,height,warning)=>({width,height,parts:[],base:null,warning});
// Estimate the dominant sheet in intensity/opponent-colour space, giving a
// small preference to the near border, but not to the table or a camera rim.
function sheet(p,w,h){
 const bins=new Uint32Array(32768),n=w*h;let peak=0,alpha=0,opaque=0;
 for(let i=0;i<n;i++){
  const k=i*4,x=i%w,y=i/w|0,r=p[k],g=p[k+1],b=p[k+2];
  if(p[k+3]<70){alpha++;continue}opaque++;
  const id=((r+g+g+b)>>5)*1024+((r-g+256)>>4)*32+((b-g+256)>>4);
  const edge=min(x/w,1-x/w,y/h,1-y/h);
  if((bins[id]+=edge<.05?1:edge<.14?2:4)>bins[peak])peak=id;
 }
 const score=new Uint32Array(32768);
 for(let k=0;k<32768;k++)if(bins[k]){
  let t=bins[k]*4;
  for(let z of [-2048,-1024,1024,2048])t+=2*(bins[k+z]||0);
  t+=(bins[k-1]||0)+(bins[k+1]||0)+(bins[k-32]||0)+(bins[k+32]||0);
  if((score[k]=t)>score[peak])peak=k
 }
 const L=8*(peak>>10)+4,U=16*((peak>>5)&31)-248,V=16*(peak&31)-248;
 let u=0,v=0,l=0,count=0;
 for(let i=0;i<p.length;i+=4){
  const r=p[i],g=p[i+1],b=p[i+2],Y=(r+2*g+b)/4;
  if(p[i+3]>110&&abs(Y-L)<22&&abs(r-g-U)<17&&abs(b-g-V)<17){u+=r-g;v+=b-g;l+=Y;count++}
 }
 count=max(count,1);
 return {alpha:alpha>n*.055,opaque,light:l/count>127,l:l/count,u:u/count,v:v/count,common:count/n}
}
// Robust local paper estimates compensate for the shading of a photographed
// sheet. Ignore tiles where ink dominates; propagate from valid neighbours.
function lighting(p,w,h,m){
 const size=max(14,round(max(w,h)/20)),a=ceil(w/size),b=ceil(h/size),d=a*b;
 const l=new Float32Array(d),u=new Float32Array(d),v=new Float32Array(d),wt=new Float32Array(d);
 for(let y=0;y<b;y++)for(let x=0;x<a;x++){
  let k=x+y*a,vals=[],U=0,V=0;
  for(let j=y*size;j<min(h,(y+1)*size);j+=2)for(let i=x*size;i<min(w,(x+1)*size);i+=2){
   let q=(j*w+i)*4,r=p[q],g=p[q+1],B=p[q+2],z=.25*(r+2*g+B);
   if(p[q+3]<125||z<m.l-62||z>m.l+56||abs(r-g-m.u)+abs(B-g-m.v)>33)continue;
   vals.push(z);U+=r-g;V+=B-g
  }
  if(vals.length>size*size*.02){l[k]=quantile(vals,m.light?.7:.3);u[k]=U/vals.length;v[k]=V/vals.length;wt[k]=min(1,vals.length/(size*size*.16))}
 }
 const out=new Float32Array(3*d);
 for(let y=0;y<b;y++)for(let x=0;x<a;x++){
  let k=x+y*a,W=.021,Y=m.l*W,U=m.u*W,V=m.v*W;
  for(let j=max(0,y-4);j<=min(b-1,y+4);j++)for(let i=max(0,x-4);i<=min(a-1,x+4);i++){
   let p=i+j*a,t=wt[p]/((i-x)**2+(j-y)**2+.72)**1.8;
   Y+=t*l[p];U+=t*u[p];V+=t*v[p];W+=t
  }
  out[k*3]=Y/W;out[k*3+1]=U/W;out[k*3+2]=V/W;
 }
 const map=new Float32Array(w*h*3);
 for(let y=0;y<h;y++){
  const yy=bound((y+.5)/size-.5,0,b-1),j=floor(yy),s=yy-j,dy=min(1,b-j-1)*a*3;
  for(let x=0;x<w;x++){
   const xx=bound((x+.5)/size-.5,0,a-1),i=floor(xx),f=xx-i,dx=min(1,a-i-1)*3;
   let from=(j*a+i)*3,to=(y*w+x)*3;
   for(let t=0;t<3;t++,from++,to++)map[to]=(1-s)*((1-f)*out[from]+f*out[from+dx])+s*((1-f)*out[from+dy]+f*out[from+dy+dx]);
  }
 }
 return map
}
function signal(p,w,h,m,map){
 const n=w*h,d=new Uint8Array(n)
 if(m.alpha){
  for(let i=0;i<n;i++)d[i]=p[i*4+3]
  return {d,th:68}
 }
 const hist=new Uint32Array(256);
 for(let i=0,k=0,j=0;i<n;i++,k+=4,j+=3){
  const r=p[k],g=p[k+1],b=p[k+2],a=p[k+3];
  const lum=.25*(r+2*g+b),dl=map[j]-lum,du=r-g-map[j+1],dv=b-g-map[j+2];
  const chrom=max(0,du,dv)-min(0,du,dv);
  d[i]=min(255,max(chrom*1.34,(m.light?dl:-dl)*.88)*a/255);
  hist[d[i]]++
 }
 let q=0,sum=0;while(q<255&&(sum+=hist[q])<n*.30)q++;
 const th=bound(2.5*q+5,17,39);
 return {d,th}
}
// Recover a straight or slightly tilted edge of the paper when the photograph
// includes a table. A long edge with stable endpoints is required.
function trim(d,w,h,th,p){
 for(let side=0;side<4;side++){
  const along=side<2?h:w,depth=side<2?w:h,limit=floor(depth*.29);
  const start=[0,w-1,0,(h-1)*w][side],step=[1,-1,w,-w][side],stride=side<2?w:1;
  const raw=new Int32Array(along);let count=0;
  for(let y=0;y<along;y++){
   const k=start+y*stride;let z=0;
   for(let x=0;x<limit;x++){
    if(d[k+x*step]<th){if(++z>=4){raw[y]=x-3;if(x>5)count++;break}}else z=0
   }
  }
  if(count<.22*along)continue;
  let best=0,base=0,slope=0;
  const skip=max(1,round(along/29)),tol=max(2,depth*.007);
  for(let i=0;i<along;i+=skip)if(raw[i]>1)for(let j=i+skip*4;j<along;j+=skip)if(raw[j]>1){
   const s=(raw[j]-raw[i])/(j-i),b=raw[i]-s*i;if(abs(s)>.52)continue;
   let n=0;for(let z=0;z<along;z+=2)if(raw[z]>1&&abs(raw[z]-s*z-b)<tol)n+=2;
   if(n>best){base=b;slope=s;best=n}
  }
  if(best<along*.19||best<count*.26)continue;
  let coloured=0,total=0;
  for(let y=0;y<along;y+=3){
   const k=start+y*stride;
   for(let x=0;x<min(limit,base+slope*y);x+=3){
    let i=(k+x*step)*4,r=p[i],g=p[i+1],b=p[i+2];
    if(max(r,g,b)-min(r,g,b)>49)coloured++;total++
   }
  }
  if(coloured>.62*total&&best<along*.52&&abs(slope)<.08)continue;
  for(let y=0;y<along;y++){
   const k=start+y*stride,expected=base+slope*y;if(expected<=0)continue;
   const to=min(limit,ceil((abs(raw[y]-expected)<tol*2?raw[y]:expected)+1));
   for(let i=0;i<to;i++)d[k+i*step]=0;
  }
 }
}
function visit(q,seen,w,h,limit,fn){
 let head=0,tail=limit;
 const add=i=>{if(!seen[i]){seen[i]=1;q[tail++]=i}};
 while(head<tail){
  const i=q[head++],x=i%w;
  if(fn)fn(i);if(x)add(i-1);if(x+1<w)add(i+1);if(i>=w)add(i-w);if(i+w<w*h)add(i+w)
 }
 return tail
}
function border(bits,w,h,q){
 const seen=bits.slice();let k=0;
 const add=i=>{if(!seen[i]){seen[i]=1;q[k++]=i}};
 for(let x=0;x<w;x++){add(x);add(w*h-x-1)}
 for(let i=0;i<w*h;i+=w){add(i);add(i+w-1)}
 visit(q,seen,w,h,k);
 return seen
}
function dilate(data,w,h,steps=1){
 let a=data,b=new Uint8Array(w*h);
 for(let s=0;s<steps;s++){
  for(let i=0;i<a.length;i++)b[i]=a[i]||a[i-w]||a[i+w]||(i%w&&a[i-1])||(i%w!==w-1&&a[i+1])||0;
  const t=a;a=b;b=t===data?new Uint8Array(w*h):t
 }
 return a
}
function components(mask,w,h,q){
 const seen=new Uint8Array(mask.length),groups=[];
 for(let k=0;k<mask.length;k++)if(mask[k]&&!seen[k]){
  let l=w,r=-1,t=h,b=-1,j=0,n=1;q[0]=k;seen[k]=1;
  const add=i=>{if(mask[i]&&!seen[i]){seen[i]=1;q[n++]=i}};
  while(j<n){
   const i=q[j++],x=i%w,y=i/w|0;
   l=min(l,x);r=max(r,x);t=min(t,y);b=max(b,y);
   if(x){add(i-1);add(i-w-1);add(i+w-1)}
   if(x+1<w){add(i+1);add(i-w+1);add(i+w+1)} add(i-w);add(i+w)
  }
  if(n>2)groups.push({l,r,t,b,n,bits:q.slice(0,n)})
 }
 return groups.sort((a,b)=>b.n-a.n)
}
function metric(o){o.w=o.r-o.l+1;o.h=o.b-o.t+1;o.cx=(o.r+o.l)/2;o.cy=(o.b+o.t)/2;o.ext=max(o.w,o.h);o.area=o.w*o.h;return o}
function combine(a,b){
 a.l=min(a.l,b.l);a.t=min(a.t,b.t);a.r=max(a.r,b.r);a.b=max(a.b,b.b);a.n+=b.n;
 a.items.push(...b.items);metric(a)
}
function groupSmall(obs,w,h,level){
 const N=w*h,S=max(w,h),fine=level==='fine',coarse=level==='coarse',out=[];
 for(const obj of obs){
  if(out.length>1050)break;
  const b=metric(obj);b.items=[b.bits];
  if(b.n<max(6,round(N*.000014))||b.ext<3)continue;
  let a=null,score=Infinity;
  for(let p of out){
   const x=max(0,b.l-p.r,p.l-b.r),y=max(0,b.t-p.b,p.t-b.b);
   const contained=b.l>=p.l&&b.t>=p.t&&b.r<=p.r&&b.b<=p.b;
   const dist=hypot(x,y),cx=abs(p.cx-b.cx),cy=abs(p.cy-b.cy);
   const gap=dist+.28*hypot(cx,cy);
   const tiny=b.n<N*.00085&&b.n<p.n*.58;
   const radial=b.ext<p.ext*.47&&max(cx/(p.w+5),cy/(p.h+5))<.89&&b.n<p.n*.14&&p.ext<.37*S;
   const dot=contained&&b.n<min(p.n*.07,N*.0007)&&b.ext<min(S*.055,p.ext*.24);
   if((dot||!fine&&((tiny&&dist<S*.013&&gap<.083*S)||(radial&&dist<S*.019))||
     coarse&&(dist<.032*S&&gap<.12*S))&&gap<score){a=p;score=gap}
  }
  if(a)combine(a,b);else out.push(b)
 }
 return out.sort((a,b)=>b.n-a.n)
}
// Split only broad lobes joined by a thin bridge. A multi-source geodesic
// growth returns every stroke to one seed and does not cross paper gaps.
function untangle(groups,w,h,q,level,p,ink,m){
 if(level==='coarse')return groups;
 const fine=level==='fine',N=w*h,output=[],r=bound(round(max(w,h)*(fine?.019:.007)),2,20);
 for(let a of groups){
  if(a.n<N*(fine?.012:.035)){output.push(a);continue}
  const mask=new Uint8Array(N);for(let i of a.bits)mask[i]=1;
  const inside=mask.slice();
  let tail=0,head=0;
  for(let i of a.bits)if(!mask[i-w]||!mask[i+w]||!mask[i-1]||!mask[i+1]||i%w===0||i%w===w-1){inside[i]=0;q[tail++]=i}
  const strip=i=>{if(inside[i]){inside[i]=0;q[tail++]=i}};
  for(let j=1;j<r;j++){
   let stop=tail;while(head<stop){const i=q[head++];strip(i-1);strip(i+1);strip(i-w);strip(i+w)}
  }
  let coloured=false;let seeds=components(inside,w,h,q).filter(z=>z.n>max(a.n*(fine?.015:.03),N*.002)).map(metric);
  if(!m.alpha&&m.light&&a.n>N*.40&&(a.r-a.l)>.89*w&&seeds.length<2){
   // Large touching characters often share an ink contour. Grow from
   // coloured interiors separated by those contours instead of bounding boxes.
   coloured=true;const cores=new Uint8Array(N);
   for(const i of a.bits){
    const k=i*4,R=p[k],G=p[k+1],B=p[k+2];
    if(!ink[i]||max(R,G,B)<66||max(R,G,B)-min(R,G,B)<29)continue;
    cores[i]=1;
   }
   const thin=cores.slice();
   for(const i of a.bits)if(!cores[i-1]||!cores[i+1]||!cores[i-w]||!cores[i+w])thin[i]=0;
   seeds=components(thin,w,h,q).filter(z=>z.n>a.n*(fine?.016:.023)).map(metric);
  }
  if(seeds.length<2||!seeds.some(s=>s!==seeds[0]&&hypot(s.cx-seeds[0].cx,s.cy-seeds[0].cy)>max(w,h)*(fine?.091:.24))){
   output.push(a);continue
  }
  const owner=new Uint16Array(N);head=tail=0;
  seeds.forEach((s,k)=>{for(let i of s.bits){owner[i]=k+1;q[tail++]=i}s.arr=[];s.n=0});
  const delayed=[];
  const region=(i,k)=>{if(mask[i]&&!owner[i]){
   owner[i]=k;
   if(coloured&&!ink[i])delayed.push(i);
   else q[tail++]=i
  }};
  let next=0;
  while(head<tail||next<delayed.length){
   if(head===tail){let stop=delayed.length;while(next<stop)q[tail++]=delayed[next++]}
   const i=q[head++],k=owner[i],s=seeds[k-1],x=i%w,y=i/w|0;
   s.arr.push(i);s.l=min(s.l,x);s.r=max(s.r,x);s.t=min(s.t,y);s.b=max(s.b,y);s.n++;
   if(x){region(i-1,k);region(i-w-1,k);region(i+w-1,k)}if(x+1<w){region(i+1,k);region(i-w+1,k);region(i+w+1,k)}
   region(i-w,k);region(i+w,k)
  }
  for(const s of seeds){s.bits=Int32Array.from(s.arr);delete s.arr;output.push(s)}
 }
 return output.sort((a,b)=>b.n-a.n)
}
function split(img,opts={}){
 const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
 const scale=min(1,1800/max(iw,ih)),width=max(1,round(iw*scale)),height=max(1,round(ih*scale));
 const level=opts.level||'normal',fine=level==='fine',coarse=level==='coarse';
 const f=min(1,(fine?896:740)/max(width,height)),w=round(width*f),h=round(height*f),n=w*h,S=max(w,h);
 if(min(w,h)<4)return fail(width,height,'画面太窄，请圈出想动的角色。');
 const small=canvas(w,h),ctx=small.getContext('2d',{willReadFrequently:true});
 ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,w,h);
 const p=ctx.getImageData(0,0,w,h).data,m=sheet(p,w,h);
 const map=m.alpha?null:lighting(p,w,h,m);
 const {d,th}=signal(p,w,h,m,map);
 if(!m.alpha){
  trim(d,w,h,th,p);
  // Fine neutral scan lines at a photograph's rim can join distant motifs.
  const band=max(1,round(min(w,h)*.004));
  for(let side=0;side<4;side++){
   const horizontal=side<2,along=horizontal?w:h,start=[0,n-w,0,w-1][side],step=[w,-w,1,-1][side],stride=horizontal?1:w;
   for(let depth=0;depth<band;depth++){
    let line=0;
    for(let j=0;j<along;j++){
     const i=start+depth*step+j*stride,k=4*i;
     if(d[i]>th&&max(p[k],p[k+1],p[k+2])-min(p[k],p[k+1],p[k+2])<40)line++;
    }
    if(line>along*.16)for(let j=0;j<along;j++)d[start+depth*step+j*stride]=0
   }
  }
 }
 const q=new Int32Array(n),ink=new Uint8Array(n);
 let count=0,edge=0;
 for(let i=0;i<n;i++)if(d[i]>th){
  ink[i]=1;count++;if(i%w<3||i%w>=w-3||i<3*w||i>=n-3*w)edge++
 }
 if(count<3)return fail(width,height,'没看清笔画，请换一张光线均匀的画。');
 const busy=!m.alpha&&(count>n*.67&&m.common<.28||count>n*.78||count>n*.53&&edge>(w+h)*3.3||m.common<.055);
 if(busy){
  // On densely painted pages look for dark, closed contours. Preserve
  // interior pigments directly, avoiding an opaque background rectangle.
  const hint='这幅画的颜色铺得很满，请圈出想动的角色。';
  if(m.common<.08)return fail(width,height,hint);
  count=0;
  for(let i=0;i<n;i++){
   const k=i*4,lum=.25*(p[k]+2*p[k+1]+p[k+2]);
   ink[i]=lum<106?1:0;count+=ink[i];
  }
  if(count>n*.34||count<n*.02)return fail(width,height,hint);
 }
 const expanded=dilate(ink,w,h,fine||busy?0:coarse?max(2,round(.004*S)):1);
 const walls=border(expanded,w,h,q),solid=expanded.slice();
 if(!m.alpha&&!busy&&count>n*.38){
  const sealed=border(ink,w,h,q);
  for(let i=0;i<n;i++)if(sealed[i]&&!ink[i])walls[i]=1;
 }
 if(!m.alpha){
  let holes=0;
  for(let i=0;i<n;i++)if(!walls[i])holes++;
  if(holes+count<.89*n)for(let i=0;i<n;i++)if(!walls[i])solid[i]=1
 }
 const sorted=untangle(components(solid,w,h,q),w,h,q,level,p,ink,m);
 const obs=groupSmall(sorted,w,h,level);
 const active=[],residual=[];
 const largest=obs[0]?.n||0,cutoff=min(largest*.08,n*(fine?.00048:coarse?.0022:.00105));
 for(const o of obs){
  const rim=(o.l<3)+(o.r>=w-3)+(o.t<3)+(o.b>=h-3);
  const slim=min(o.w,o.h)/o.ext;
  if(o.ext<max(4,S*.009)||o.n<n*.00006)continue;
  if(rim>=2&&o.area<.14*n&&slim<.065)continue;
  if(rim&&o.ext<.29*S&&o.n>.46*o.area&&!m.alpha){
   let tinted=0,black=0;
   for(let seq of o.items)for(let i of seq){
    let k=4*i,r=p[k],g=p[k+1],b=p[k+2];if(max(r,g,b)-min(r,g,b)>36)tinted++;
    if(max(r,g,b)<70)black++;
   }
   if(tinted+black<.02*o.n)continue;
  }
  if(!m.alpha&&o.area>n*.83&&o.n>.885*o.area){
   return fail(width,height,'轮廓和背景连在一起了，请圈出想动的角色。')
  }
  const busyGround=(o.w>w*.89&&o.h<h*.31&&o.b>h*.90);
  if(o.n>=cutoff&&o.ext>S*.036&&(o.area>n*.00135||o.n>n*.001)&&!busyGround&&active.length<16)active.push(o);
  else residual.push(o)
 }
 if(!fine&&active.length>=4){
  // Nearby, similarly scaled rows of letter-like strokes belong together.
  const letters=active.filter(o=>{
   if(o.ext>=S*.17||o.n>=n*.009)return false;
   let filled=0;
   for(const seq of o.items)for(const i of seq)if(ink[i])filled++;
   return filled<o.area*.54
  });
  const connected=new Set();
  function collect(o,a){
   connected.add(o);a.push(o);
   for(const b of letters)if(!connected.has(b)&&
    (abs(b.cy-o.cy)<max(o.h,b.h)*.7&&abs(b.cx-o.cx)<(b.w+o.w)*.5+S*.035||
     abs(b.cx-o.cx)<max(o.w,b.w)*.6&&abs(b.cy-o.cy)<(b.h+o.h)*.5+S*.041))collect(b,a)
  }
  for(const z of letters)if(!connected.has(z)){
   const a=[];collect(z,a);
   if(a.length>=3&&a.length<active.length){
    for(const o of a)active.splice(active.indexOf(o),1);
    residual.push(...a)
   }
  }
 }
 if(!active.length)return fail(width,height,'请圈出想单独活动的部分。');
 const owner=new Uint8Array(n),drawables=active.slice();
 if(residual.length)drawables.push({l:0,r:w-1,t:0,b:h-1,items:residual.flatMap(z=>z.items),base:true});
 drawables.forEach((o,k)=>{for(const seq of o.items)for(const i of seq)owner[i]=k+1});
 // Soft one-pixel coverage at the source resolution, retaining the original
 // colour-pencil texture while neutralising shadows in enclosed paper.
 const full=canvas(width,height),g=full.getContext('2d',{willReadFrequently:true});
 g.drawImage(img,0,0,width,height);
 const src=g.getImageData(0,0,width,height).data,sw=w/width,sh=h/height,parts=[];
 const col=new Uint16Array(width);for(let i=0;i<width;i++)col[i]=min(w-1,floor((i+.5)*sw));
 let base=null;
 for(let k=0;k<drawables.length;k++){
  const o=drawables[k],x=floor(o.l/sw),y=floor(o.t/sh),ww=min(width,ceil((o.r+1)/sw))-x,hh=min(height,ceil((o.b+1)/sh))-y;
  const image=canvas(ww,hh),cg=image.getContext('2d'),out=cg.createImageData(ww,hh),dest=out.data;
  let visible=0;
  for(let v=y;v<y+hh;v++){
   const offset=min(h-1,floor((v+.5)*sh))*w;
   for(let u=x;u<x+ww;u++){
    const i=offset+col[u];if(owner[i]!==k+1)continue;
    const to=4*((v-y)*ww+u-x),from=4*(v*width+u);
    const r=src[from],G=src[from+1],b=src[from+2],a=src[from+3];
    if(busy){
     const l=.25*(r+G*2+b),opacity=!walls[i]||ink[i]?1:clamp((145-l)/50);
     if(opacity<.01)continue;
     dest[to]=r;dest[to+1]=G;dest[to+2]=b;dest[to+3]=a*opacity;visible++;continue;
    }
    if(m.alpha){dest[to]=r;dest[to+1]=G;dest[to+2]=b;dest[to+3]=a;if(a>55)visible++;continue}
    const z=3*i,L=map[z],du=r-G-map[z+1],dv=b-G-map[z+2],lum=(r+2*G+b)*.25;
    const chrom=max(0,du,dv)-min(0,du,dv);
    const diff=max(chrom*1.34,(m.light?L-lum:lum-L)*.88);
    const inside=!walls[i],opacity=inside||(!m.light&&ink[i])?1:clamp((diff-th*.5)/(th*1.18));
    if(opacity<.03||!d[i]&&!inside&&!ink[i]&&diff<th*.85)continue;
    const gain=m.light?bound(245/max(1,L),1,1.28):1.016;
    const paper=inside&&m.light?1-clamp((diff-th*.45)/(th*1.05)):0;
    dest[to]=r*gain*(1-paper)+255*paper;dest[to+1]=G*gain*(1-paper)+253*paper;dest[to+2]=b*gain*(1-paper)+249*paper;
    dest[to+3]=a*opacity;if(opacity>.18)visible++;
   }
  }
  cg.putImageData(out,0,0);
  if(o.base){if(visible>0)base=image;continue}
  if(visible<max(7,n*.00003))continue;
  const cy=(y+hh*.5)/height,aspect=ww/hh,area=ww*hh/width/height;
  const roundish=aspect>.85&&aspect<1.16&&o.n/o.area>.64&&o.n/o.area<.88;
  const mode=roundish&&area<.055?'spin':area>.50?'swing':cy<.39?(aspect>1.19?'fly':'float'):aspect<.73?'swing':aspect>1.55?'float':k%3===1?'swing':'jump';
  parts.push({x,y,w:ww,h:hh,image,mode});
 }
 full.width=small.width=1;
 if(!parts.length)return fail(width,height,'请圈出一位角色试试。');
 const warning=busy?'按深色轮廓提取了角色，请检查是否有遗漏。':count>n*.42&&parts.length>1?'画面有连在一起的部分，可以合并或重新圈选。':parts.length===1&&active[0].area>n*.68?'笔画连在一起，可以尝试分得更细，或手动圈选。':'';
 return {width,height,parts,base,warning}
}
window.InkCutter={split};
})();
