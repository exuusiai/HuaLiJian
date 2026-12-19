// 与空中画室共用同一套星夜笔触算法。
;(()=>{
// 「星夜邮局」画信创作页的 windStroke、dab 与 star。只依赖 Canvas 2D。
// 42 是原画笔五条色带合起来的标称宽度；轨迹使用画室的相对坐标。
function random(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function dab(ctx, x, y, angle, w, t, color, rnd) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(-w*.52, -t*.12)
  ctx.quadraticCurveTo(-w*.36, -t*.61, w*.34, -t*.44)
  ctx.lineTo(w*.51, -t*.22)
  ctx.lineTo(w*.39, t*.33)
  ctx.quadraticCurveTo(0, t*.52, -w*.44, t*.32)
  ctx.closePath()
  ctx.fill()
  for (let i=0; i<6; i++) {
    ctx.fillStyle = i%3 ? '#fffbd332' : '#00144638'
    ctx.fillRect(-w*(.34+rnd()*.24), t*(rnd()-.5)*.82, w*(.53+rnd()*.47), .5+rnd()*.72)
  }
  ctx.restore()
}

function star(ctx, x, y, color, r=17) {
  const halo = ctx.createRadialGradient(x,y,0,x,y,r*3.3)
  halo.addColorStop(0, color+'ff')
  halo.addColorStop(.28, color+'76')
  halo.addColorStop(1, color+'00')
  ctx.fillStyle=halo
  ctx.fillRect(x-4*r,y-4*r,8*r,8*r)
  const rnd=random(Math.floor(x*10+y))
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.arc(x,y,r*.57,0,7)
  ctx.fill()
  for(let j=1; j<=2; j++){
    const n=7*j
    for(let i=0; i<n; i++){
      const a=2*Math.PI*i/n+j*.3
      dab(ctx,x+Math.cos(a)*j*r*.86,y+Math.sin(a)*j*r*.86,a+Math.PI/2,
        r*.73,r*(.23+rnd()*.25),i%3?color:'#fff5c6',rnd)
    }
  }
}

const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function even(points, step){
  const out=[points[0]]
  let carry=step
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1], [u,v]=points[i], length=Math.hypot(u-x,v-y)
    if(length<.001)continue
    while(carry<=length){
      out.push([x+(u-x)*carry/length,y+(v-y)*carry/length])
      carry+=step
    }
    carry-=length
  }
  if(distance(out.at(-1),points.at(-1))>step/3)out.push(points.at(-1))
  return out
}
function smooth(points, step){
  if(points.length<=2)return points
  const p=even(points,step)
  for(let pass=0;pass<3;pass++){
    let [ax,ay]=p[0]
    for(let i=1;i<p.length-1;i++){
      const point=p[i], x=point[0], y=point[1]
      point[0]=(ax+2*x+p[i+1][0])/4
      point[1]=(ay+2*y+p[i+1][1])/4
      ax=x; ay=y
    }
  }
  return p
}

// 按弧长而不是输入事件数落笔，保证手势和触屏的疏密一致。
function wind(ctx, path, color){
  const n=path.length
  for(let j=-2;j<=2;j++){
    const rng=random(8349+j*42), wid=j===0?11:Math.abs(j)===1?7:4
    const pigment=j===-1?'#fff8d3':j===-2?'#a8cfff':color
    ctx.globalAlpha=j===0?1:Math.abs(j)===1?.84:.64
    let i=Math.abs(j*2)
    if(i>=n)i=0
    while(i<n){
      const a=path[Math.max(0,i-3)], b=path[Math.min(n-1,i+3)]
      const t=Math.atan2(b[1]-a[1],b[0]-a[0])
      const offset=j*(9+1.9*Math.sin(i*.054+j*1.7)+.74*Math.cos(i*.21+j))*
        (.35+.65*Math.min(1,i/12,(n-i)/13))
      const x=path[i][0]-Math.sin(t)*offset, y=path[i][1]+Math.cos(t)*offset
      dab(ctx,x,y,t+(rng()-.5)*.18,14+rng()*8,wid*(.92+rng()*.24),pigment,rng)
      i+=6+Math.floor(rng()*3)
    }
  }
}

// 可在其他画板上调用。points 为 [x,y] 数组，颜色使用 #RRGGBB。
function paintStarry(ctx, points, color, width=42){
  if(!points.length||!(width>0))return
  const scale=width/42
  const p=points.map(([x,y])=>[x/scale,y/scale])
  // 极细画笔限制采样密度，避免长线产生过量的亚像素路径。
  const density=Math.max(1,.24/scale)
  const curve=smooth(p,4*density)
  ctx.save()
  ctx.globalCompositeOperation='source-over'
  ctx.globalAlpha=1
  ctx.scale(scale,scale)
  if(curve.length===1||(curve.length<4&&distance(curve[0],curve.at(-1))<8)){
    star(ctx,curve[0][0],curve[0][1],color)
  }else{
    wind(ctx,even(curve,3.3*density),color)
  }
  ctx.restore()
}


// 换风格时只处理手稿副本。沿明暗边缘排布和画笔相同的短笔触，白纸保持留白。
function applyStarry(canvas){
  const ctx=canvas.getContext('2d'), w=canvas.width, h=canvas.height
  const data=ctx.getImageData(0,0,w,h).data
  const rnd=random(1889)
  function tone(x,y){
    const i=(Math.max(0,Math.min(h-1,y))*w+Math.max(0,Math.min(w-1,x)))*4
    return data[i]*.28+data[i+1]*.57+data[i+2]*.15
  }
  ctx.save()
  for(let y=1;y<h;y+=6)for(let x=1;x<w;x+=9){
    const u=Math.min(w-1,x+Math.floor(rnd()*7)),v=Math.min(h-1,y+Math.floor(rnd()*5))
    const i=(u+v*w)*4, r=data[i],g=data[i+1],b=data[i+2]
    if(!data[i+3]||Math.min(r,g,b)>239)continue
    const dx=tone(u+5,v)-tone(u-5,v),dy=tone(u,v+5)-tone(u,v-5)
    const angle=(Math.abs(dx)+Math.abs(dy)>12?Math.atan2(dx,-dy):.52*Math.sin(u*.026+v*.009)+.44*Math.cos(v*.042))+(rnd()-.5)*.22
    const color='rgb('+r+' '+g+' '+b+')'
    ctx.globalAlpha=.88
    dab(ctx,u,v,angle,13+8*rnd(),4.8+3*rnd(),color,rnd)
    ctx.globalAlpha=.42
    dab(ctx,u+Math.sin(angle)*3,v-Math.cos(angle)*3,angle,8+6*rnd(),1.5+rnd()*1.1,r>b?'#fff1ab':'#b1dcf5',rnd)
  }
  ctx.restore()
}
ArtProviders.transforms['vangogh-swirl']=applyStarry
window.paintStarry=paintStarry
})()
