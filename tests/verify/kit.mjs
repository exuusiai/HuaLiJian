import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
import * as fc from 'fast-check'
import {evidence,url,demo,output} from './common.mjs'
export {fc,assert}
export const seed=Number(process.env.SEED||20261219)
export const giftKey='art-demo:guest:starry-night:1',scene='scene:starry-night:1'
export const child=p=>p.frameLocator('#module-frame'),night=p=>p.frameLocator('#starry-frame')
export const click=(p,s)=>p.locator(s).first().click()
export const count=(p,s)=>p.locator(s).count()
export const local=(p,key)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
export const mode=(p,id)=>night(p).locator('#board[data-mode="'+id+'"]').waitFor()
export const report=[]
export function note(caseName,data){
 report.push({case:caseName,data})
 console.log('  ✓',caseName,JSON.stringify(data).slice(0,270))
}
export async function prop(name,arb,runs,fn){
 const result=await fc.check(fc.asyncProperty(arb,fn),{seed,numRuns:runs,verbose:1,endOnFailure:runs<=8})
 if(result.failed){
  console.error('属性失败',name,'seed',seed,'path',result.counterexamplePath,JSON.stringify(result.counterexample)?.slice(0,320))
  throw result.errorInstance||Error(result.error)
 }
 note(name,{seed,runs:result.numRuns})
}
export async function until(fn,accept=x=>x,why='等待存档',ms=6500){
 let v
 const end=Date.now()+ms
 do{
  v=await fn()
  if(accept(v))return v
  await new Promise(r=>setTimeout(r,65))
 }while(Date.now()<end)
 throw Error(why+'，最后读数 '+JSON.stringify(v)?.slice(0,290))
}
export async function screen(p,id){
 await p.locator('body[data-page="'+id+'"]').waitFor({state:'attached'})
 if(['draw','gallery','book'].includes(id))await p.locator('#module-frame[data-ready]').waitFor()
 if(id==='integrated')await p.locator('#starry-frame[data-ready]').waitFor()
 await settle(p)
}
export async function settle(p,t=130){
 await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))})
 await p.waitForTimeout(t)
}
export async function shot(p,name){
 await settle(p,360)
 await p.screenshot({path:resolve(evidence,name+'.png'),timeout:15000})
}
export async function home(p){
 await click(p,'#top .module-home')
 await screen(p,'home')
}
export async function spot(p,key){
 await click(p,'#go-'+key)
 await screen(p,({journey:'levels',paint:'draw',collection:'brushes'})[key]||key)
}
export async function openNight(p){
 await spot(p,'journey')
 await click(p,'[data-lesson="starry-night"]')
 await screen(p,'integrated')
}
export async function leaveNight(p,where='toRoom'){
 const f=night(p)
 await click(f,'#exitMenu')
 await click(f,'#'+where)
 await screen(p,where==='toRoom'?'home':'levels')
}
export async function resize(p,width,height){
 await p.setViewportSize({width,height})
 await settle(p,270)
}
export async function box(p,s){
 const r=await p.locator(s).first().boundingBox()
 assert(r&&r.width&&r.height,'不可见 '+s)
 return r
}
export async function hittable(doc,s){
 const bad=await doc.locator(s).evaluateAll(nodes=>nodes.filter(b=>{
   const r=b.getBoundingClientRect()
   if(!r.width||!r.height)return false
   const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
   return !b.contains(hit)
 }).map(el=>el.id||el.textContent.slice(0,28)))
 assert.deepEqual(bad,[],'按钮中心不可点击 '+s+' '+bad.join(','))
}
export async function stroke(p,canvas,x=.21,y=.25,dx=.32,dy=.21){
 const r=await canvas.boundingBox()
 assert(r&&r.width>140)
 const move=(a,b,steps)=>p.mouse.move(r.x+a*r.width,r.y+b*r.height,{steps})
 await move(x,y,1);await p.mouse.down()
 await move(x+dx*.4,y+dy,9);await move(x+dx,y+dy*.3,9)
 await p.mouse.up()
}
export async function pixel(canvas){
 return canvas.evaluate(el=>{
   // 只读副本。直接反复读取正在画的画布，会使 Chromium 途中切换抗锯齿方式。
   const copy=document.createElement('canvas')
   copy.width=el.width;copy.height=el.height
   const ctx=copy.getContext('2d',{willReadFrequently:true})
   ctx.drawImage(el,0,0)
   const {data}=ctx.getImageData(0,0,el.width,el.height)
   let h=2166136261
   for(const x of new Uint32Array(data.buffer))h=Math.imul(x^h,16777619)
   return [el.width,el.height,h>>>0].join('/')
 })
}
export async function saved(p,key,table='draft'){
 // 只读浏览器业务库。图片留在浏览器内，证据只带来源、长度和校验值。
 return p.evaluate(async({key,table})=>{
  const name=table==='books'?'little-drawing-books':'art-studio-local'
  if(!(await indexedDB.databases()).some(e=>e.name===name))return null
  const read=req=>new Promise((ok,no)=>{req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)})
  const db=await read(indexedDB.open(name))
  try{
   if(!db.objectStoreNames.contains(table))return null
   const s=db.transaction(table).objectStore(table)
   const v=await read(key==null?s.getAll():s.get(key))
   const compact=(k,x)=>{
     if(x instanceof ImageData)return {width:x.width,height:x.height}
     if(typeof x!=='string'||x.length<2048)return x
     let h=0
     for(let i=0;i<x.length;i++)h=Math.imul(h,31)+x.charCodeAt(i)|0
     return x.slice(0,22)+'/'+x.length+'/'+(h>>>0)
   }
   return v===undefined?null:JSON.parse(JSON.stringify(v,compact))
  }finally{db.close()}
 },{key,table})
}
export const pages=async p=>(await saved(p,null,'pages'))||[]
export const personal=p=>saved(p,'museum-picturebook-v1','books')
export const grant=async p=>{
 const record=await until(()=>local(p,giftKey),r=>r?.receipt)
 assert.deepEqual(record.receipt,{unitId:'starry-night',revision:1,artistId:'vangogh',inkId:'vangogh-swirl'})
 assert.equal(await local(p,giftKey+':finished'),true)
 return record
}
export async function download(p,trigger,path){
 const [file]=await Promise.all([p.waitForEvent('download',{timeout:16000}),trigger()])
 await file.saveAs(path)
 assert.equal(await file.failure(),null)
 return readFileSync(path)
}
export const ranges=[[1482,790],[1180,820],[1024,768],[844,390],[667,375]]
export async function session(browser,name,fn,opts={}){
 const {base=url(demo),trace=true,viewport={width:1180,height:820},hash='',...rest}=opts
 const ctx=await browser.newContext({viewport,acceptDownloads:true,...rest})
 const errors=[],external=[]
 if(trace)await ctx.tracing.start({screenshots:true,snapshots:false,sources:false})
 const p=await ctx.newPage()
 p.setDefaultTimeout(8500)
 p.on('pageerror',e=>errors.push((e.stack||e.message).slice(0,600)))
 ctx.on('request',r=>{
   if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))external.push(r.url().split('?')[0].slice(0,180))
 })
 if(base.startsWith('file:'))await ctx.setOffline(true)
 try{
  await p.goto(base+hash)
  if(!hash)await screen(p,'home')
  const data=await fn(p,ctx)
  await settle(p,220)
  assert.deepEqual(errors,[])
  assert.deepEqual(external,[])
  return data
 }catch(e){
  await p.screenshot({path:resolve(evidence,name+'-failure.png'),timeout:3500}).catch(()=>{})
  if(errors.length)console.error('运行时错误',errors)
  throw e
 }finally{
  if(trace)await ctx.tracing.stop({path:resolve(evidence,name+'.zip')})
  await ctx.close()
 }
}
