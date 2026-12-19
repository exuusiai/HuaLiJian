import fs from 'node:fs'
import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'
const read=name=>fs.readFileSync(new URL('../'+name,import.meta.url),'utf8')
function boot(name){
  const html=read('../dist/components/'+name+'.html'),ids={},parts=[]
  let loader
  for(const [,attrs,payload] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
    const id=attrs.match(/\bid="([^"]+)"/)?.[1]
    if(id)ids[id]={textContent:payload,remove(){}}
    else loader=payload
  }
  const document={head:{appendChild:x=>parts.push(x)},body:{appendChild:x=>parts.push(x)},getElementById:id=>ids[id],currentScript:{remove(){}},createElement:tag=>({tag,dataset:{}})}
  vm.runInNewContext(loader,{document,TextDecoder,TextEncoder,atob,Uint8Array})
  for(const part of parts)if(part.tag==='script')new vm.Script(part.textContent)
  return {ids,parts}
}
test('绘本可复原 16 个导出部件、原始书页和原始图片',()=>{
  const {ids,parts}=boot('book')
  const shell=JSON.parse(ids.bookShell.textContent)
  const links=[...shell.matchAll(/(?:src|href)="([\w.-]+\.(?:css|js))"/g)]
  assert.equal(links.length,16)
  assert.equal(parts.length,links.length)
  for(const [i,part] of parts.entries()){
    assert.equal(part.dataset.bookCode,i)
    assert.equal(part.tag,links[i][1].endsWith('css')?'style':'script')
    assert(part.textContent.length>0)
  }
  assert.equal(ids.bookData.textContent,read('little-picturebook-studio/index.html').match(/<script id="bookData"[^>]*>(.*?)<\/script>/s)[1])
})
test('画廊保留本机模式、14 张画和 18 张头像',()=>{
  const {ids,parts}=boot('gallery')
  assert(parts.some(x=>x.textContent.includes('data-local-only')))
  const assets=JSON.parse(ids.galleryAssets.textContent)
  assert.deepEqual([assets.drawings.length,assets.artists.length],[14,18])
})
test('空中画室解包的 Worker 和四段二进制与原文件完全一致',()=>{
  const {ids}=boot('air')
  assert(ids.offlineVision.source()===read('airpaint-studio/hand-worker.js'))
})
test('抠图透明通道和白纸分支信号一致',()=>{
  const signal=[read('tests/fixtures/cutter.txt'),read('little-picturebook-studio/cutter.js')].map(code=>{
    return new Function('const {min,max}=Math,bound=(v,a,b)=>min(b,max(v,a));'+code.slice(code.indexOf('function signal('),code.includes('function trim(')?code.indexOf('function trim('):code.length)+';return signal')()
  })
  const p=Uint8ClampedArray.from({length:4096},(_,i)=>i*97%256),map=new Float32Array(3072)
  for(const alpha of [true,false])for(const light of [true,false]){
    const m={alpha,light}
    assert.deepEqual(signal[0](p,32,32,m,map),signal[1](p,32,32,m,alpha?null:map))
  }
})

const galleries=[read('tests/fixtures/gallery.txt'),read('citrus-atelier-walk/_next/static/chunks/page-wkUQHVkE.js')]
const extract=(code,start,end)=>{
  const a=code.indexOf(start), b=code.indexOf(end,a)
  if(b<0 && code===galleries[0] && end.startsWith('var {') && a>=0)return code.slice(a)
  assert(a>=0 && b>a, start)
  return code.slice(a,b)
}
test('画廊的色名在全部 24 位 RGB 取值下保持一致',()=>{
  const original=new Function(extract(galleries[0],'function qe(', 'function X()')+';return qe')()
  const optimized=new Function(extract(galleries[1],'const hueNames =', 'function Je(')+
    ';return (r,g,b)=>{const peak=Math.max(r,g,b);return hueNames[qe(r,g,b,peak,peak-Math.min(r,g,b))]}')()
  for(let red=0; red<256; red++)for(let green=0; green<256; green++)for(let blue=0; blue<256; blue++){
    if(original(red,green,blue)!==optimized(red,green,blue))assert.fail([red,green,blue].join(','))
  }
})
test('画廊在透明、纯白和非整分尺寸画布上生成相同点评，连续切换画家只读图一次',()=>{
  const review=galleries.map(s=>new Function(extract(s,'var Ve = [','var {\n    sin: Ze')+';return Xe')())
  for(const [width,height,fill] of [[1,1,0],[4,7,255],[2,5],[19,14],[239,173],[100,237]]){
    let reads=0
    const data=Uint8ClampedArray.from({length:width*height*4},(_,i)=>fill??((i*i+13*i+8)%257))
    const canvas={width,height,getContext:()=>({getImageData:()=>{reads++;return {data}}})}
    const run=fn=>Array.from({length:18},(_,i)=>fn(i+1,null,canvas))
    const expected=run(review[0])
    reads=0
    assert.deepEqual(run(review[1]),expected)
    if(fill===undefined)assert.equal(reads,1)
  }
})

const bookSource=read('little-picturebook-studio/app.js')
test('同一张图的两个圈选互不覆盖，换选区或换图会重新计算',()=>{
  const asset={img:{id:1}}
  let calls=0
  const prepare=(img,regions)=>({width:1,height:1,img,regions,order:++calls})
  const get=new Function('imageCache','ArtMotion','canvas',extract(bookSource,'function motionCache(o)','function stroke(g,s)')+';return motionCache')(()=>asset,{prepare},()=>({}))
  const a={regions:[{mode:'jump'}]}, b={regions:[{mode:'spin'}]}
  const x=get(a), y=get(b)
  assert.notEqual(x,y)
  for(let i=0;i<60;i++){assert.equal(get(a),x);assert.equal(get(b),y)}
  assert.equal(calls,2)
  a.regions=[{mode:'float'}]
  assert.equal(get(a).anim.regions,a.regions)
  assert.equal(calls,3)
  asset.img={id:2}
  assert.equal(get(a).anim.img,asset.img)
  assert.equal(calls,4)
})
test('静态页保持播放和自动翻页，动态层、触碰和涂鸦按需刷新',()=>{
  const run=new Function('pg','touch','drawing','turn',[
    'let ready=true,flipping=false,document={hidden:false},autoTurn=turn,lastFrame=1,playing=true,scrub=false,drag=drawing,pen=drawing,clock=11.99,inkDirty=drawing,dirty=false,reading=true,idx=0,book={pages:[pg,pg]}',
    'let renders=0,progress=0,marks=0,next=0;const pulse=new WeakMap(),page=()=>pg,$=()=>({hidden:true}),requestAnimationFrame=()=>{},go=i=>next=i,LivePages={fit:p=>!!p.live,advance(){}}',
    'const render=()=>renders++,drawSelection=()=>marks++,updateProgress=()=>progress++;if(touch)pulse.set(pg.layers[0],20)',
    extract(bookSource,'function movesWithTime(o)','time.oninput='),
    'tick(25);return [renders,progress,marks,next]'
  ].join('\n'))
  const pg={layers:[{type:'text',mode:'still'},{type:'ink'}],effect:'none'}
  assert.deepEqual(run(pg,false,false,true),[0,1,0,1])
  assert.deepEqual(run(pg,true,false,false),[1,1,0,0])
  assert.deepEqual(run(pg,false,true,false),[0,0,1,0])
  for(const changes of [{live:true},{effect:'snow'},{layers:[{type:'text',mode:'jump'}]},{layers:[{type:'image',mode:'still',anim:'auto'}]},{layers:[{type:'cutout',mode:'still'}]}]){
    assert.deepEqual(run({...pg,...changes},false,false,false),[1,1,0,0])
  }
})
test('点评在透明轮廓、半透明边缘和纯色交界处一致',()=>{
  const classify=galleries.map(s=>new Function(extract(s,'var Ve = [','var {\n    sin: Ze')+';return Je')())
  for(let width=1;width<=26;width++){
    const height=29-width, data=new Uint8ClampedArray(width*height*4)
    for(let i=0;i<width*height;i++){
      const x=i%width, y=Math.floor(i/width)
      data.set([x*83%256,y*53%256,(x+y)*41%256,[0,0,0,0,14,16,128,255,0,255][(x*3+y*7)%10]],4*i)
    }
    const c={width,height,getContext:()=>({getImageData:()=>({data})})}
    assert.deepEqual(classify[0](c),classify[1](c))
  }
})
