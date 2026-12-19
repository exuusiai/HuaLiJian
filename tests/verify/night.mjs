import {resolve} from 'node:path'
import {evidence,url} from './common.mjs'
import {fc,assert,prop,click,count,local,mode,note,screen,shot,spot,home as back,openNight,leaveNight,resize,box,hittable,night,session,saved,scene,grant,giftKey,until,download,pages,settle,ranges} from './kit.mjs'
import rewards from '../../src/web/rewards.js'

export const order=fc.shuffledSubarray([0,1,2,3],{minLength:4,maxLength:4})
export const palette=fc.array(fc.integer({min:0,max:2}),{minLength:3,maxLength:3})
export async function home(browser){
 await session(browser,'home',async p=>{
   for(const size of ranges){
    await resize(p,...size)
    assert.equal(await count(p,'.spot'),5)
    await hittable(p,'.spot,#top button')
   }
   await resize(p,1180,820)
   await shot(p,'卧室')
   await prop('设置改变、重开、静音再恢复',fc.integer({min:10,max:95}),3,async v=>{
    await click(p,'#prefs')
    const volume=p.locator('#volume')
    await volume.press('Home')
    for(let i=0;i<Math.floor(v/10);i++)await volume.press('PageUp')
    const actual=Number(await volume.inputValue())
    assert(actual>0)
    await click(p,'#slow')
    const slow=await p.locator('#slow').isChecked()
    await click(p,'#popup .full')
    await click(p,'#sound')
    assert.deepEqual(await local(p,'art:settings:v2'),{volume:actual,slow,quiet:true})
    await p.reload();await screen(p,'home')
    await click(p,'#sound');await click(p,'#prefs')
    assert.equal(await volume.inputValue(),String(actual))
    assert.equal(await p.locator('#slow').isChecked(),slow)
    await p.keyboard.press('Escape')
   })
   if(await count(p,'#full')){
     await click(p,'#full')
     await until(()=>p.evaluate(()=>!!document.fullscreenElement))
     await click(p,'#full')
     await until(()=>p.evaluate(()=>!document.fullscreenElement))
   }
   for(const [id,to] of Object.entries({journey:'levels',paint:'draw',book:'book',gallery:'gallery',collection:'brushes'})){
     const point=await p.locator('#hit-'+id).evaluate(path=>{
       const r=path.getBoundingClientRect()
       for(let j=2;j<9;j++)for(let i=2;i<9;i++){
        const x=r.x+r.width*i/10,y=r.y+r.height*j/10
        if(document.elementFromPoint(x,y)===path)return {x,y}
       }
     })
     assert(point,'物件触摸区 '+id)
     await p.mouse.click(point.x,point.y);await screen(p,to)
     assert.equal(new URL(p.url()).hash,'#'+to)
     await back(p)
   }
   await spot(p,'journey')
   assert.equal(await count(p,'[data-lesson]'),1)
   assert.equal(await p.locator('[data-lesson]').getAttribute('href'),'#play/starry-night')
   assert.match(await p.locator('.progress-tag').innerText(),/0\s*\/\s*1/)
   await shot(p,'鉴赏选关')
   await prop('撤下的关卡和未知旧地址一律回选关',fc.tuple(fc.constantFrom('mondrian-first-look','mondrian','trial','starry-night2','__proto__'),fc.constantFrom('','/again','/gift')),7,async ([name,tail])=>{
     await p.goto(url()+'#play/'+name+tail)
     await p.waitForURL('**#levels')
     await screen(p,'levels')
     assert.equal(await count(p,'[data-lesson=starry-night]'),1)
     assert.equal(await count(p,'#starry-frame'),0)
   })
   note('正式入口和房间区域',{objects:5,landscape:ranges,unit:'starry-night'})
 })
}
// 读取屏幕上虚线的几何形状，实际移动鼠标，不读内部轨迹或调用关卡函数。
async function drawPath(p,from=0,to=1){
 const f=night(p)
 await f.locator('#board').click({trial:true})
 const r=await box(f,'#board')
 const old=await f.locator('#march').getAttribute('d')
 const path=await f.locator('#march').evaluate((el,[from,to])=>{
   const l=el.getTotalLength(),n=Math.ceil(l*(to-from)/21)
   return Array.from({length:n+1},(_,i)=>{
     const v=el.getPointAtLength(l*(from+(to-from)*i/n))
     return [v.x/1000,v.y/792]
   })
 },[from,to])
 const move=([x,y])=>p.mouse.move(r.x+x*r.width,r.y+y*r.height)
 await move(path[0]);await p.mouse.down()
 for(const pt of path.slice(1))await move(pt)
 await p.mouse.up()
 if(to===1)await until(()=>f.locator('#march').evaluateAll(es=>es[0]?.getAttribute('d')),v=>v!==old,'没有完成描线 '+old.slice(0,22),800)
}
async function watchTurn(f){
 return f.locator('#chat').evaluateHandle(el=>{
  const lines=[el.textContent]
  const observer=new MutationObserver(()=>{if(lines.at(-1)!==el.textContent)lines.push(el.textContent)})
  observer.observe(el,{childList:true,characterData:true,subtree:true})
  return {lines,observer}
 })
}
async function changed(p,tracker,target){
 await mode(p,target)
 assert.equal(await count(night(p),'#next'),0)
 const lines=await tracker.evaluate(({lines,observer})=>{observer.disconnect();return lines})
 await tracker.dispose()
 assert.equal(lines.length,2,'过渡中出现了额外对白 '+JSON.stringify(lines))
 assert(lines.every(v=>v.length>10))
 return lines
}
export async function traceKeys(p){
 const f=night(p)
 await mode(p,'trace')
 await f.locator('#board').focus()
 for(let i=0;i<120;i++){
   const left=await f.locator('#march').count()
   if(!left)break
   await p.keyboard.press('ArrowRight')
 }
 await mode(p,'star')
 assert.equal(await count(f,'#targets button'),4)
}
export async function lightUp(p,ids=[2,1,3,0]){
 const f=night(p)
 for(const [k,id] of ids.entries()){
   await click(f,'#targets [data-i="'+id+'"]')
   if(k<3)assert.equal(await count(f,'#targets .light'),3-k)
 }
 await mode(p,'fill')
}
export async function fill(p,colors=[2,0,1],adjust=false){
 const f=night(p)
 if(adjust){await click(f,'#targets .fill');await click(f,'#undo')}
 for(const value of colors){
   await click(f,'.swatches button:nth-child('+(value+1)+')')
   await click(f,'#targets .fill')
 }
 if(colors.length===3)await mode(p,'done')
}
export async function reward(p){
 const dialog=p.locator('#popup.star-gift[open]')
 await dialog.waitFor()
 await settle(p,345)
 assert(await dialog.evaluate(d=>d.matches(':modal')))
 assert.deepEqual(await dialog.locator('.gifts strong').allTextContents(),['梵高','星夜笔刷','星芒、弯月、旋风'])
 const r=await dialog.boundingBox(),{width,height}=p.viewportSize()
 assert(Math.abs(r.x+r.width/2-width/2)<3&&Math.abs(r.y+r.height/2-height/2)<3,JSON.stringify(r))
 assert(r.x>=0&&r.y>=0&&r.width<=width&&r.height<=height)
 await prop('光标停在领奖按钮下缘，触摸区域不能来回移动',fc.tuple(fc.constantFrom('#use-gift','#popup .actions .secondary'),fc.integer({min:1,max:3})),4,async ([s,d])=>{
   const r=await box(p,s)
   await p.mouse.move(r.x+r.width*.5,r.y+r.height-d)
   const y=await p.locator(s).evaluate(async el=>{
     const v=[]
     for(let i=0;i<5;i++){await new Promise(requestAnimationFrame);v.push(el.getBoundingClientRect().y)}
     return v
   })
   assert.equal(new Set(y).size,1)
 })
 assert.equal(await local(p,giftKey+':gift'),false)
 return grant(p)
}
export async function earn(p,choice='#popup .actions [data-close]',ids,colors){
 await traceKeys(p)
 await lightUp(p,ids)
 await fill(p,colors)
 const record=await reward(p)
 await click(p,choice)
 return record
}
export async function unlock(p){
 await openNight(p)
 await earn(p)
 await leaveNight(p)
}
async function receiptProperties(){
 await prop('同一关卡任意连点、写入失败再试、重开均只发一次',fc.record({fail:fc.boolean(),count:fc.integer({min:1,max:24}),again:fc.integer({min:1,max:10}),design:fc.boolean()}),80,async ({fail,count,again,design})=>{
   let db=null,writes=0,lost=fail
   const init=()=>rewards.open({read:()=>structuredClone(db),save:data=>{
     if(lost){lost=false;throw Error('存储受限')}
     db=structuredClone(data);writes++;return structuredClone(db)
   }})
   const unit=init()
   await unit.restore()
   if(fail){await assert.rejects(unit.onPass());assert.deepEqual(unit.snapshot().inks,[])}
   await Promise.all(Array.from({length:count},()=>unit.onPass()))
   if(design)await unit.enterDesign()
   for(let j=0;j<again;j++){
    const reopened=init();await reopened.restore()
    const before=reopened.snapshot()
    assert.deepEqual(before.inks,['vangogh-swirl'])
    assert.deepEqual(before.unlocked,['vangogh'])
    assert.deepEqual(await reopened.onPass(),before)
   }
   assert.equal(writes,design?2:1)
 })
 await prop('错误回执不解锁',fc.tuple(fc.constantFrom('unitId','artistId','inkId','revision'),fc.string({maxLength:8})),50,async ([field,s])=>{
   const invalid={...rewards.unit,[field]:'invalid-'+s}
   const u=rewards.open({read:()=>({phase:'reward',receipt:invalid}),save:()=>assert.fail()})
   await assert.rejects(u.restore())
   assert.equal(u.snapshot().receipt,null)
 })
}
export async function starry(browser){
 await receiptProperties()
 await session(browser,'starry',async p=>{
   await openNight(p);const f=night(p)
   await mode(p,'trace')
   await click(f,'#original')
   assert(await f.locator('#painting').evaluate(img=>img.complete&&img.naturalWidth>600))
   await click(f,'#closeView')
   await click(f,'#demo')
   await f.getByRole('button',{name:'看示范'}).waitFor({timeout:11500})
   const demo=await saved(p,scene)
   assert(!demo||(!demo.pos&&!demo.index&&!demo.strokes.length))
   await drawPath(p);await drawPath(p,0,.42)
   await leaveNight(p,'choose')
   const savedLine=await until(()=>saved(p,scene),x=>x?.index===1&&x.pos>0)
   const last=savedLine.strokes[1].at(-1)
   await p.reload();await screen(p,'levels')
   assert.match(await p.locator('.act-verb').textContent(),/接着画/)
   await click(p,'[data-lesson]');await screen(p,'integrated')
   const xy=await f.locator('#pencil').getAttribute('transform')
   const [x,y]=xy.match(/[\d.]+/g).map(Number)
   assert(Math.hypot(x-last.x,y-last.y)<4,'存档起笔点偏移')
   await drawPath(p);await drawPath(p);await drawPath(p)
   await shot(p,'描线')
   const a=await watchTurn(f)
   await drawPath(p)
   await click(f,'#exitMenu');await p.waitForTimeout(1050)
   await mode(p,'trace');await click(f,'#stay')
   const lines=[await changed(p,a,'star')]
   assert.equal(await count(f,'#targets .light'),4)
   await shot(p,'点星')
   const ids=[2,0,1,3]
   for(const i of ids.slice(0,3))await click(f,'#targets [data-i="'+i+'"]')
   const b=await watchTurn(f);await click(f,'#targets [data-i="3"]')
   lines.push(await changed(p,b,'fill'))
   await fill(p,[2,1],true)
   await shot(p,'上色')
   const c=await watchTurn(f);await fill(p,[0])
   lines.push(await changed(p,c,'done'))
   const receipt=await reward(p)
   await shot(p,'梵高礼物')
   await click(p,'#popup .actions [data-close]')
   const final=await saved(p,scene)
   assert.deepEqual(final.palette,[2,1,0]);assert.equal(final.painted,3)
   assert.deepEqual(final.lit,ids);assert.equal(final.strokes.length,5)
   const png=await download(p,()=>click(f,'#save'),resolve(evidence,'星月夜-下载.png'))
   assert.equal(png.toString('ascii',1,4),'PNG')
   assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1800,1426]);assert(png.length>90000)
   await click(f,'#keepPainting')
   const [item]=await until(()=>pages(p),x=>x.length===1)
   assert.equal(item.inkId,'vangogh-swirl')
   await p.reload();await screen(p,'integrated');await mode(p,'done')
   assert.deepEqual(await saved(p,scene),final)
   assert.equal(await count(p,'#popup[open]'),0)
   await prop('换色再完成仍是同一张回执，不覆盖已收录原稿',palette,3,async colors=>{
     await click(f,'#edit');await mode(p,'fill');await fill(p,colors)
     await settle(p)
     assert.deepEqual((await saved(p,scene)).palette,colors)
     assert.deepEqual(await grant(p),receipt);assert.equal(await count(p,'#popup[open]'),0)
     assert.deepEqual(await pages(p),[item])
   })
   await click(f,'#reset');await click(f,'#cancel');await mode(p,'done')
   await click(f,'#reset');await click(f,'#confirm');await mode(p,'trace')
   await click(f,'#assist')
   const point=await f.locator('#march').evaluate(el=>{const v=el.getPointAtLength(53);return {x:v.x,y:v.y}})
   await f.locator('#board').click({trial:true})
 const r=await box(f,'#board')
   await p.mouse.click(r.x+point.x*r.width/1000,r.y+point.y*r.height/792)
   await until(()=>saved(p,scene),x=>x?.index===0&&x.pos>0&&x.assist)
   await traceKeys(p);await lightUp(p);await fill(p)
   await settle(p)
   assert.equal(await count(p,'#popup[open]'),0)
   assert.deepEqual(await grant(p),receipt)
   assert.deepEqual(await pages(p),[item])
   note('描线中断续画、暂停、自动切换、原稿下载及重来',{partial:[savedLine.index,savedLine.pos],lines,receipt,pngBytes:png.length})
 })
 await session(browser,'pending-gift',async p=>{
   await openNight(p)
   await traceKeys(p);await lightUp(p)
   await fill(p,[0,1]);await fill(p,[2])
   await leaveNight(p)
   const r=await grant(p)
   assert.equal(await local(p,giftKey+':gift'),true)
   await p.reload();await screen(p,'home')
   await openNight(p);assert.deepEqual(await reward(p),r)
   await click(p,'#popup .actions [data-close]')
   await p.reload();await screen(p,'integrated');await mode(p,'done')
   assert.equal(await count(p,'#popup[open]'),0)
   assert.deepEqual(await grant(p),r)
   note('涂完直接退出，重开补看一次礼物，再次重开不补发',{receipt:r.receipt,remaining:await local(p,giftKey+':gift')})
   await prop('已取得的旧回执没有弹窗字段也不再弹出',fc.shuffledSubarray(['design','reward'],{minLength:2,maxLength:2}),1,async phases=>{
     for(const phase of phases){
       await p.evaluate(([key,value])=>{
         localStorage.removeItem(key+':gift')
         localStorage.setItem(key,JSON.stringify(value))
       },[giftKey,{...r,phase}])
       await p.reload();await screen(p,'integrated');await mode(p,'done')
       await settle(p,350)
       assert.equal(await count(p,'#popup[open]'),0)
       assert.deepEqual(await grant(p),{...r,phase})
     }
   })
 })
 await prop('点亮顺序、选色、横屏尺寸变化时均可领到三项且只出现一次',fc.tuple(order,palette,fc.constantFrom(...ranges)),3,async ([ids,colors,[width,height]])=>{
   await session(browser,'starry-variants',async p=>{
     await openNight(p)
     await earn(p,undefined,ids,colors)
     const s=await saved(p,scene)
     assert.deepEqual(s.lit,ids);assert.deepEqual(s.palette,colors)
     await p.reload();await screen(p,'integrated');await mode(p,'done')
     assert.equal(await count(p,'#popup[open]'),0)
   },{trace:false,viewport:{width,height},reducedMotion:'reduce'})
 })
}
