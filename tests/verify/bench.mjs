// 每轮全新浏览器、临时用户目录。仅计真实界面，不改存档，不调用应用内部方法。
import {demo,digest,url,launch,output} from './common.mjs'
import {execFileSync} from 'node:child_process'
import {platform,arch,cpus} from 'node:os'
import {statSync} from 'node:fs'
import assert from 'node:assert/strict'
const viewport={width:1482,height:790}, rows=[]
const [source=demo,label='after',n='7']=process.argv.slice(2)
const sample=Number(n)
const base={viewport,platform:platform(),arch:arch(),cpu:cpus()[0].model,sha256:digest(source),bytes:statSync(source).size}
const memory=async(c,b)=>{
 const metrics=Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]))
 const processes=(await b.send('SystemInfo.getProcessInfo')).processInfo.filter(p=>p.type==='renderer')
 const rss=processes.reduce((s,p)=>{
   try{return s+Number(execFileSync('ps',['-p',String(p.id),'-o','rss='],{encoding:'utf8'}).trim())}catch{return s}
 },0)
 return {heapMiB:+(metrics.JSHeapUsedSize/1048576).toFixed(2),rssMiB:+(rss/1024).toFixed(2),renderers:processes.length,documents:metrics.Documents}
}
async function run(iteration){
 const browser=await launch()
 try{
  base.browser=browser.version()
  const p=await browser.newPage({viewport,deviceScaleFactor:1,offline:true})
  const c=await p.context().newCDPSession(p),b=await browser.newBrowserCDPSession()
  await c.send('Performance.enable')
  const errors=[];p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(15000)
  await p.addInitScript(()=>{
    if(window===top)document.addEventListener('click',()=>{window.benchClick=performance.now()},true)
  })
  await p.goto(url(source),{waitUntil:'load'})
  async function measure(name,selector,next){
   if(selector)await p.locator(selector).first().click()
   await p.waitForFunction(sel=>!!document.querySelector(sel),next)
   const result=await p.evaluate(async name=>{
     const frame=document.querySelector('#module-frame,#starry-frame')
     const doc=frame?.contentDocument||document
     await Promise.all([document.fonts.ready,doc.fonts.ready,...[...doc.images].filter(i=>i.src&&i.offsetWidth&&!i.loading.startsWith('lazy')).map(img=>img.decode().catch(()=>{}))])
     await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
     const ms=performance.now()-(window.benchClick||0)
     const book=doc.querySelector('#book')?.getBoundingClientRect()
     return {ms:+ms.toFixed(2),...(name==='book'&&book?{width:book.width,height:book.height}:{})}
   },name)
   // 动画、懒加载和销毁的余量相同。自然驻留与回收后保留分开记录。
   await p.waitForTimeout(620)
   const m=await memory(c,b)
   await c.send('HeapProfiler.collectGarbage')
   const retained=await memory(c,b)
   rows.push({iteration,name,...result,...m,retained})
  }
  await measure('home',null,'#go-journey')
  await measure('levels','#go-journey','[data-lesson="starry-night"]')
  await measure('starry','[data-lesson="starry-night"]','#starry-frame[data-ready]')
  const night=p.frameLocator('#starry-frame')
  await night.locator('#exitMenu').click();await night.locator('#toRoom').click()
  for(const [name,spot] of [['collection','collection'],['air','paint'],['book','book'],['gallery','gallery']]){
    await p.waitForSelector('#go-'+spot)
    await measure(name,'#go-'+spot,name==='collection'?'[data-tool]':'#module-frame[data-ready]')
    await p.locator('#top .module-home').click()
  }
  await p.waitForSelector('#go-book')
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
async function bench(){
 for(let i=0;i<sample;i++){
  await run(i+1)
  output('bench-'+label+'.json',{...base,rows})
  console.log(i+1,rows.slice(-7).map(r=>[r.name,r.ms,r.rssMiB,r.width].join('/')).join(' '))
 }
}
await bench()
