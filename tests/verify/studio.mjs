import {fc,assert,prop,click,count,local,note,screen,shot,spot,home,openNight,leaveNight,resize,box,hittable,night,child,session,saved,grant,giftKey,until,pages,settle,ranges,pixel,stroke} from './kit.mjs'
import {earn,unlock,traceKeys,lightUp,fill,reward} from './night.mjs'
import {url,digest,main} from './common.mjs'
import {resolve} from 'node:path'
import catalog from '../../src/web/catalog.js'
import voices from '../../src/web/voices.js'
const regular=['pen','brush','dots'],stamps=['starlight','crescent','whirl']
const all=[...regular,'starry',...stamps]
const kind=id=>regular.includes(id)?'basic':stamps.includes(id)?'stamps':'artists'
const paper=p=>child(p).locator('#paper')
export async function manual(p){
 const f=child(p)
 if(await f.locator('#manual').isVisible())await click(f,'#manual')
 await f.locator('#manual').waitFor({state:'hidden'})
 await settle(p,220)
}
export async function choose(p,id){
 const f=child(p)
 await click(f,'#brush-kinds [data-kind="'+kind(id)+'"]')
 await click(f,'#brushList #'+id)
}
export async function draw(p,id,x=.22,y=.24){
 const f=child(p)
 if(id)await choose(p,id)
 const current=await f.locator('#brushList button[aria-pressed=true]').getAttribute('id')
 if(id)assert.equal(current,id)
 const initial=(await saved(p,'air-studio'))?.past?.length||0
 const before=await pixel(paper(p))
 await stroke(p,paper(p),x,y,.265,.165)
 const draft=await until(()=>saved(p,'air-studio'),s=>{
    const last=s?.past.at(-1)
    return s?.past.length===initial+1&&last?.tool===current&&Math.abs(last.points[0].x-x)<.004&&Math.abs(last.points[0].y-y)<.004&&last.points.length>=3
 },'真实笔迹未保存 '+current)
 assert.notEqual(await pixel(paper(p)),before,'笔迹像素没有变化 '+current)
 assert.equal(draft.brush,current)
 assert.equal(draft.past.at(-1).color,draft.color)
 return draft
}
export async function keep(p,n=1){
 await click(p,'#module-keep')
 await p.locator('#module-keep:enabled').waitFor()
 return until(()=>pages(p),a=>a.length===n,'收录数量')
}
async function portraits(p,unlocked){
 const roster=p.locator('#jury-roster .member')
 assert.equal(await roster.count(),18)
 const entries=await roster.evaluateAll(async nodes=>Promise.all(nodes.map(async b=>{
  const img=b.querySelector('img')
  await img.decode()
  const data=await (await fetch(img.src)).arrayBuffer()
  const sha=await crypto.subtle.digest('SHA-256',data)
  return {id:b.dataset.id,name:b.querySelector('strong').textContent,locked:b.disabled,width:img.naturalWidth,
   hash:Array.from(new Uint8Array(sha),n=>n.toString(16).padStart(2,'0')).join('')}
 })))
 assert.equal(new Set(entries.map(e=>e.id)).size,18)
 for(const a of entries){
  const expected=catalog.artists[a.id]
  assert.equal(a.name,expected.name)
  assert.equal(a.locked,!unlocked||a.id!=='vangogh')
  assert(a.width>32)
  assert.equal(a.hash,digest(resolve(main,expected.avatars.default)),a.name)
 }
 const enabled=entries.filter(a=>!a.locked).map(a=>a.name)
 assert.deepEqual(enabled,unlocked?['梵高']:[])
 note('名册逐人核对图片、姓名和可选项',{images:entries.length,enabled})
}
async function lockChecks(p){
 const f=child(p)
 assert.equal(await count(p,'#module-review'),0)
 assert.deepEqual(await f.locator('#brushList button').evaluateAll(bs=>bs.map(b=>b.id)),all)
 for(const id of ['starry',...stamps]){
  await choose(p,id)
  assert.equal(await f.locator('#'+id).getAttribute('data-locked'),'true')
  assert.equal(await f.locator('#brushList button[aria-pressed=true]').getAttribute('id'),'pen')
 }
 await stroke(p,paper(p))
 const s=await until(()=>saved(p,'air-studio'),v=>v?.past.length>0)
 assert.equal(s.past.at(-1).tool,'pen')
}
export async function access(browser){
 const hidden=Object.keys(catalog.artists).filter(id=>id!=='vangogh')
 await prop('未开放的艺术家无论单独或混入名单都不能出评语',fc.tuple(fc.constantFrom(...hidden),fc.boolean()),80,async ([id,mix])=>{
  assert.throws(()=>voices.local({ids:mix?[id,'vangogh']:[id],stats:{}}),/暂未开放/)
 })
 await session(browser,'access',async p=>{
   await spot(p,'paint');await manual(p);await lockChecks(p)
   await keep(p);await click(p,'#jury-select');await screen(p,'jury')
   await portraits(p,false)
   await shot(p,'评审团-未通关')
   for(const sz of ranges){
    await resize(p,...sz)
    await hittable(p,'#jury-roster .member,#jury-roster .actions a')
   }
   await resize(p,1180,820)
   await click(p,'#jury-roster a[href="#draw"]');await screen(p,'draw')
   await click(p,'a[href="#studio"]');await screen(p,'studio')
   assert.equal(await count(p,'#done:visible'),0)
   assert.deepEqual(await p.locator('.tools [data-tool]').evaluateAll(nodes=>nodes.map(n=>n.dataset.tool)),[...regular,'erase'])
   await home(p)
   // 隔离浏览器中只构造旧档输入，不用它当作新成功的证据。
   await p.evaluate(async()=>{
     localStorage.setItem('art-demo:guest:mondrian-first-look:1',JSON.stringify({phase:'design',receipt:{unitId:'mondrian-first-look',artistId:'mondrian',inkId:'mondrian-geometry',revision:1}}))
     const read=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
     const db=await read(indexedDB.open('art-studio-local'))
     const [art]=await read(db.transaction('pages').objectStore('pages').getAll())
     const tx=db.transaction('draft','readwrite')
     tx.objectStore('draft').put({url:art.url,ids:['mondrian','matisse'],back:'studio',stats:{}},'last-review')
     await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=no});db.close()
   })
   await prop('旧评审团重开自动移除未开放人物',fc.array(fc.constantFrom(...hidden,'vangogh'),{minLength:1,maxLength:7}),4,async ids=>{
     await p.evaluate(m=>localStorage.setItem('art:jury',JSON.stringify(m)),ids)
     await p.reload();await screen(p,'home')
     assert.deepEqual(await local(p,'art:jury'),[])
   })
   await p.goto(url()+'#review');await screen(p,'draw')
   assert.equal(await count(p,'#module-review'),0)
   await home(p);await spot(p,'collection')
   assert.equal(await count(p,'[data-tool]'),4)
   assert.doesNotMatch(await p.locator('#root').innerText(),/蒙德里安|方块|几何/)
   await home(p);await unlock(p)
   await spot(p,'paint');await click(p,'#jury-select');await screen(p,'jury')
   await portraits(p,true);await shot(p,'评审团')
   await click(p,'.member[data-id=vangogh]')
   assert(await p.locator('#enter').isDisabled())
   await click(p,'.member[data-id=vangogh]');await click(p,'#enter')
   await screen(p,'draw');await p.reload();await screen(p,'draw')
   assert.deepEqual(await local(p,'art:jury'),['vangogh'])
   assert.equal(await count(p,'#jury-select img'),1)
   assert.equal(await count(p,'#module-review:enabled'),1)
   assert.equal((await pages(p)).length,1)
   await click(p,'#jury-select');await screen(p,'jury');await portraits(p,true)
   await click(p,'#skip-jury');await screen(p,'draw')
   assert.deepEqual(await local(p,'art:jury'),[])
   note('未通关可画可收录，旧名单和旧评语不可送评',{pages:(await pages(p)).length,afterSkip:await local(p,'art:jury')})
 },{reducedMotion:'reduce'})
}
export async function collection(browser){
 await session(browser,'immediate-stroke',async p=>{
   await prop('开动画进画室立即落笔，第一笔完整保存',fc.tuple(fc.shuffledSubarray(regular,{minLength:3,maxLength:3}),fc.integer({min:15,max:145}),fc.integer({min:150,max:260})),1,async ([ids,short,long])=>{
     for(const [j,id] of ids.entries()){
       await spot(p,'collection')
       await click(p,'[data-tool="'+id+'"]');await click(p,'#use-air')
       await p.locator('#module-frame[data-ready]').waitFor({state:'attached'})
       if(j)await p.waitForTimeout(j===1?short:long)
       await stroke(p,paper(p),.23,.22+j*.15,.265,.165)
       const s=await until(()=>saved(p,'air-studio'),s=>s?.past.length===j+1,'进画室的第一笔没有写入')
       const last=s.past.at(-1)
       assert.equal(last.tool,id)
       assert(Math.abs(last.points[0].x-.23)<.004)
       assert(Math.abs(last.points[0].y-.22-j*.15)<.004)
       assert(last.points.length>3)
       await home(p)
     }
     await spot(p,'paint')
     assert.deepEqual((await saved(p,'air-studio')).past.map(s=>s.tool),ids)
   })
 },{reducedMotion:'no-preference'})
 await session(browser,'collection',async p=>{
  await spot(p,'collection')
  assert.equal(await count(p,'.rack.artists .sample'),1)
  assert.equal(await count(p,'.rack.basic .sample'),3)
  const img=p.locator('.rack.artists .portrait img')
  assert((await img.evaluate(async im=>{await im.decode();return im.naturalWidth}))>32)
  const src=await img.getAttribute('src')
  for(const size of ranges){
    await resize(p,...size)
    const a=await box(p,'.rack.artists'),b=await box(p,'.rack.basic')
    assert(a.y+a.height<=b.y+.5,'分行发生重叠')
    await hittable(p,'.rack .sample')
    await click(p,'[data-tool=vangogh-swirl]')
    await p.locator('.artist-note img').waitFor()
    assert.equal(await p.locator('.artist-note img').getAttribute('src'),src)
    assert.match(await p.locator('.artist-note p').textContent(),/荷兰.*星月夜/)
    assert.equal(await count(p,'#use-air'),0)
    await settle(p,370)
    await hittable(p,'.tool-info .actions a')
    await p.keyboard.press('Escape')
    assert.equal(await local(p,giftKey),null)
  }
  await resize(p,1180,820)
  await shot(p,'收藏-未解锁')
  await click(p,'[data-tool=vangogh-swirl]');await shot(p,'梵高介绍')
  await click(p,'.tool-info a.primary');await screen(p,'integrated')
  const record=await earn(p,'#use-gift')
  await screen(p,'draw')
  const d=await draw(p)
  assert.equal(d.past[0].tool,'starry')
  await home(p);await spot(p,'collection');await shot(p,'收藏')
  await click(p,'[data-tool=vangogh-swirl]');await click(p,'#use-air');await screen(p,'draw')
  assert.equal(await count(child(p),'#starry[aria-pressed=true]'),1)
  await home(p)
  await prop('从收藏选择任意普通笔，画室记录的实际笔迹一致',fc.shuffledSubarray(regular,{minLength:3,maxLength:3}),1,async order=>{
   for(const [j,id] of order.entries()){
    await spot(p,'collection');await click(p,'[data-tool="'+id+'"]');await click(p,'#use-air')
    await screen(p,'draw')
    const s=await draw(p,null,.21+j*.115,.39+j*.1)
    assert.equal(s.past.at(-1).tool,id);await home(p)
    await spot(p,'collection');await click(p,'[data-tool="'+id+'"]');await click(p,'#use-paper')
    await screen(p,'jury');await click(p,'#enter');await screen(p,'studio')
    assert.equal(await count(p,'.tools [data-tool="'+id+'"][aria-pressed=true]'),1)
    await home(p)
   }
  })
  await openNight(p);await night(p).locator('#keepPainting').waitFor()
  assert.equal(await count(p,'#popup[open]'),0)
  assert.deepEqual(await grant(p),record)
  note('头像介绍、分行、带笔、重开',{sizes:ranges,firstStroke:d.past[0].tool,receipt:record})
 },{reducedMotion:'reduce'})
}

async function camera(browser){
 await session(browser,'camera',async p=>{
  await spot(p,'paint')
  const f=child(p)
  await click(f,'#start')
  await f.locator('body.live').waitFor({timeout:18000})
  const track=await p.evaluateHandle(()=>document.getElementById('module-frame').contentDocument.querySelector('#feed').srcObject.getVideoTracks()[0])
  assert.equal(await track.evaluate(t=>t.readyState),'live')
  await click(f,'#save')
  await f.locator('#options [data-kind=photo][aria-pressed=true]').waitFor()
  for(const dest of ['book','gallery']){
    await click(f,'[data-send="'+dest+'"]')
    await p.locator('#include-photo').waitFor()
    await click(p,'#popup .actions [data-close]')
    assert.equal((await pages(p)).length,0)
    assert.equal(await local(p,'art:gallery-slot'),null)
    assert.equal(await count(f,'#dialog[open]'),1)
  }
  await click(f,'#close')
  await click(f,'#hideVideo');await click(f,'#pause')
  await click(f,'#camera')
  await until(()=>track.evaluate(t=>t.readyState),v=>v==='ended')
  await click(f,'#camera')
  await f.locator('body.live').waitFor({timeout:12500})
  const second=await p.evaluateHandle(()=>document.getElementById('module-frame').contentDocument.querySelector('#feed').srcObject.getVideoTracks()[0])
  await home(p)
  assert.equal(await second.evaluate(t=>t.readyState),'ended')
  assert.equal((await pages(p)).length,0)
  note('模拟视频流、合影取消、主动关闭和退出释放',{manual:await track.evaluate(t=>t.readyState),exit:await second.evaluate(t=>t.readyState),pages:0})
 },{permissions:['camera']})
 await session(browser,'camera-denied',async p=>{
   await spot(p,'paint');const f=child(p)
   await click(f,'#start')
   await f.getByRole('button',{name:'直接绘画'}).click()
   const d=await draw(p,'pen')
   assert.equal(await count(f,'body.live'),0)
   note('相机权限被拒后手绘照常保存',{stroke:d.past[0].tool})
 },{permissions:[]})
}
export async function air(browser){
 await session(browser,'air',async p=>{
   await unlock(p);await spot(p,'paint')
   const f=child(p)
   await manual(p)
   await click(p,'#module-keep')
   assert.equal((await pages(p)).length,0)
   for(const sz of ranges){
     await resize(p,...sz)
     await hittable(p,'#top a,#top button')
     await hittable(f,'#brush-kinds button,#brushList button,.dock button')
   }
   await resize(p,1180,820)
   await click(f,'#shade')
   const order=fc.shuffledSubarray(all,{minLength:all.length,maxLength:all.length})
   const colors=fc.array(fc.integer({min:0,max:7}),{minLength:all.length,maxLength:all.length})
   await prop('任意顺序切换七个工具，笔触、颜色、粗细、撤销及重开一致',fc.tuple(order,colors),2,async ([ids,palette])=>{
    const current=(await saved(p,'air-studio'))?.past.length||0
    for(const [i,id] of ids.entries()){
      await choose(p,id)
      await f.locator('.swatch').nth(palette[i]).click()
      const size=f.locator('#size')
      await size.press('ArrowRight')
      const width=Number(await size.inputValue())
      const s=await draw(p,null,.115+(i%3)*.22,.20+i*.067)
      assert.equal(s.past.length,current+i+1)
      assert.equal(s.past.at(-1).tool,id)
      assert.equal(s.sizes[id],width)
      assert.equal(s.color,await f.locator('.swatch').nth(palette[i]).getAttribute('data-color'))
      assert.equal(s.night,true)
      assert.equal(await count(f,'#brush-kinds [data-kind="'+kind(id)+'"][aria-pressed=true]'),1)
      const mark=await pixel(paper(p))
      await click(f,'#undo')
      const undone=await until(()=>saved(p,'air-studio'),v=>v?.future?.length===1)
      assert.deepEqual(undone.future[0],s.past.at(-1))
      await click(f,'#redo')
      const again=await until(()=>saved(p,'air-studio'),v=>v?.future?.length===0)
      assert.deepEqual(again.past,s.past)
      assert.equal(await pixel(paper(p)),mark,'重做像素不一致 '+id)
    }
    const before=await saved(p,'air-studio')
    const beforeColor=await pixel(paper(p))
    await click(f,'#clear')
    await click(f,'#actions .alternate');await p.waitForTimeout(270)
    assert.deepEqual(await saved(p,'air-studio'),before)
    await p.reload();await screen(p,'draw')
    assert.equal(await pixel(paper(p)),beforeColor,'重新打开时回放不一致')
    assert.equal(await count(f,'#'+before.brush+'[aria-pressed=true]'),1)
    assert.deepEqual(await saved(p,'air-studio'),before)
   })
   await prop('用橡皮时重开保留上支笔及类别，换颜色后仍能接着画',fc.tuple(fc.constantFrom('pen','brush','dots'),fc.constantFrom('whirl','crescent','starlight')),1,async ([regular,stamp])=>{
     for(const id of [regular,'starry',stamp]){
       await choose(p,id);await click(f,'#eraser')
       await until(()=>saved(p,'air-studio'),s=>s?.tool==='erase'&&s.brush===id)
       await p.reload();await screen(p,'draw')
       assert.equal(await count(f,'#eraser[aria-pressed=true]'),1)
       assert.equal(await count(f,'#brush-kinds [data-kind="'+kind(id)+'"][aria-pressed=true]'),1)
       await click(f,'.swatch:not([aria-pressed=true])')
       await until(()=>saved(p,'air-studio'),s=>s?.tool===id&&s.brush===id)
       assert.equal(await count(f,'#'+id+'[aria-pressed=true]'),1)
     }
   })
   await choose(p,'starry');await shot(p,'空中画室')
   await choose(p,'crescent');await shot(p,'素材笔')
   const start=await pixel(paper(p))
   await click(f,'#eraser');await stroke(p,paper(p),.115,.20,.265,.165)
   await until(()=>saved(p,'air-studio'),v=>v?.past.at(-1)?.tool==='erase')
   assert.notEqual(await pixel(paper(p)),start)
   await click(f,'#undo')
   await click(f,'#clear');await click(f,'#actions .primary')
   await until(()=>saved(p,'air-studio'),v=>v?.past.at(-1)?.clear===true)
   assert.notEqual(await pixel(paper(p)),start)
   await click(f,'#undo')
   assert.equal(await pixel(paper(p)),start)
   await click(f,'#save')
   for(const id of ['white','alpha','dark']){
     await click(f,'#options [data-kind='+id+']')
     await f.locator('#preview').evaluate(img=>img.decode())
   }
   await click(f,'[data-send=book]')
   const [record]=await until(()=>pages(p),s=>s.length===1)
   assert.match(record.url,/^data:image\/png/)
   note('空画布不写原稿，手绘预览切背景后保存',{time:record.time,png:record.url})
 },{reducedMotion:'reduce'})
 await session(browser,'touch',async p=>{
   await spot(p,'paint');await manual(p)
   const f=child(p),r=await box(f,'#paper')
   const path=p.context()
   const cdp=await path.newCDPSession(p)
   const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:r.x+r.width*x,y:r.y+r.height*y}]})
   await touch('touchStart',.25,.22)
   for(let i=1;i<=8;i++)await touch('touchMove',.25+.035*i,.22+.04*i)
   await touch('touchEnd');await home(p)
   const draft=await until(()=>saved(p,'air-studio'),v=>v?.past.length===1)
   assert(draft.past[0].points.length>2)
   await spot(p,'paint')
   assert(await paper(p).evaluate(el=>el.getContext('2d').getImageData(0,0,el.width,el.height).data.some(n=>n!==0)))
   note('触屏落笔后立即离开，重进能看到画',{points:draft.past[0].points.length})
 },{hasTouch:true,viewport:{width:1024,height:768}})
 await camera(browser)
}
export async function reviewResult(p,back){
 await screen(p,'review')
 await p.locator('#lines .line').waitFor()
 if(await p.locator('#all').isVisible())await click(p,'#all')
 await p.locator('#notes .note').waitFor()
 assert.deepEqual(await p.locator('#lines .line strong,#notes .note strong').allTextContents(),['梵高','梵高'])
 const v=await until(()=>saved(p,'last-review'),q=>q?.back===back)
 assert.deepEqual(v.ids,['vangogh']);assert(v.stats.count>0)
 assert.match(v.url,/^data:image\/png/)
 return v
}
export async function jury(browser){
 await session(browser,'jury',async p=>{
   await spot(p,'paint');await click(p,'#top a[href="#studio"]')
   await screen(p,'studio')
   assert.equal(await count(p,'#done:visible'),0)
   await click(p,'#collect');assert.equal((await pages(p)).length,0)
   const canvas=p.locator('.pad canvas')
   await click(p,'[data-color="#d74532"]')
   await stroke(p,canvas,.22,.32)
   const first=await pixel(canvas)
   await click(p,'#convert')
   assert.match(await p.locator('#styled').textContent(),/彩色圆点/)
   await click(p,'#raw')
   assert.equal(await pixel(canvas),first)
   await click(p,'#collect')
   const [original]=await until(()=>pages(p),s=>s.length===1)
   await home(p);await unlock(p)
   await spot(p,'collection');await click(p,'[data-tool=vangogh-swirl]');await click(p,'#use-paper')
   await screen(p,'jury')
   await click(p,'#enter');await screen(p,'studio')
   assert.equal(await count(p,'[data-tool=vangogh-swirl][aria-pressed=true]'),1)
   assert.equal(await pixel(canvas),first)
   await click(p,'[data-color="#2754ab"]')
   await stroke(p,canvas,.37,.44)
   const raw=await pixel(canvas)
   await click(p,'#convert');await click(p,'#styled')
   await p.locator('#chosen').evaluate(img=>img.decode())
   const selected=await until(()=>saved(p,'free'),v=>v?.selected?.inkId==='vangogh-swirl')
   await click(p,'#collect')
   const [,styled]=await until(()=>pages(p),s=>s.length===2)
   assert.equal(styled.url,selected.selected.url)
   assert.notEqual(styled.original,styled.url)
   await p.reload();await screen(p,'studio')
   await p.locator('#chosen').waitFor()
   assert.equal(await pixel(canvas),raw)
   await click(p,'#done')
   const result=await reviewResult(p,'studio')
   assert.equal(result.url,styled.url)
   await shot(p,'梵高评审')
   await p.reload();await reviewResult(p,'studio')
   await click(p,'.exhibit a[href="#studio"]');await screen(p,'studio')
   await stroke(p,canvas,.17,.5)
   await until(()=>saved(p,'free'),s=>s?.selected===null)
   assert.equal(await count(p,'#chosen:visible'),0)
   await click(p,'#new');await click(p,'#popup .actions [data-close]')
   assert.notEqual(await pixel(canvas),first)
   await prop('每次换纸、选色、送评都使用新画面的实际主色',fc.shuffledSubarray([['#2754ab','蓝色'],['#d74532','红色'],['#388465','绿色']],{minLength:3,maxLength:3}),1,async cases=>{
    for(const [hex,color] of cases){
      await click(p,'#new');await click(p,'#fresh');await click(p,'[data-tool=pen]')
      await click(p,'[data-color="'+hex+'"]')
      await stroke(p,canvas,.24,.28);await click(p,'#done')
      const review=await reviewResult(p,'studio')
      assert.equal(review.stats.color,color)
      assert((await p.locator('#lines .line').textContent()).includes(color))
      await click(p,'.exhibit a[href="#studio"]');await screen(p,'studio')
    }
   })
   assert.deepEqual((await pages(p))[0],original)
   note('手稿、风格版、评语保存和重开',{artist:result.ids,original:original.url,style:styled.url,styleOriginal:styled.original,stats:result.stats})
 },{reducedMotion:'reduce'})
}
