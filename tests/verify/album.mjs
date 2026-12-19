import {mkdtempSync,rmSync,readdirSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {createHash,randomUUID} from 'node:crypto'
import {once} from 'node:events'
import {chromium} from 'playwright'
import {fc,assert,prop,click,count,local,note,screen,shot,spot,home,openNight,leaveNight,resize,box,hittable,night,child,session,saved,personal,grant,giftKey,until,pages,settle,ranges,pixel,stroke,download,mode} from './kit.mjs'
import {earn,unlock,fill} from './night.mjs'
import {manual,draw,keep,reviewResult,choose} from './studio.mjs'
import {url,evidence,main} from './common.mjs'
import {localChatServer} from '../../src/server/chat-server.mjs'
import catalog from '../../src/web/catalog.js'

const top=(p,key)=>click(p,'[data-book-act="'+key+'"]')
const inner=(p,key)=>click(child(p),'[data-act="'+key+'"]:visible')
const recent=p=>local(p,'art:recent-book')
const counter=async(p,n)=>until(()=>child(p).locator('#number').textContent(),v=>Number(v)===n,'书页页码')
const library=async(p,i=0)=>{
 await click(p,'#module-library')
 await click(p,'.my-art [data-index="'+i+'"]')
}
async function exportAndReopen(p,title,n){
 const f=child(p)
 await top(p,'save')
 await f.locator('#bookTitle').fill(title)
 const file=resolve(evidence,title+'.html')
 const html=await download(p,()=>inner(p,'download'),file)
 assert(html.length>15000)
 // 新浏览器目录，确保下载本只用文件内的实际内容。
 const ctx=await p.context().browser().newContext({viewport:{width:1180,height:820},offline:true})
 try{
  const childPage=await ctx.newPage(),errors=[]
  childPage.on('pageerror',err=>errors.push(err.message))
  childPage.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,100))})
  await childPage.goto(url(file));await childPage.locator('#app.read').waitFor({timeout:8500})
  await settle(childPage,510)
  assert((await childPage.title()).includes(title))
  assert.equal(Number(await childPage.locator('#count').innerText()),n)
  const before=await pixel(childPage.locator('#art'))
  if(n>1){
   await click(childPage,'.nav.next')
   await childPage.waitForFunction(()=>document.getElementById('number').textContent==='2')
   await settle(childPage,1050)
   assert.notEqual(await pixel(childPage.locator('#art')),before)
  }
  await shot(childPage,'离线重开-'+title)
  assert.deepEqual(errors,[])
  note('导出文件在独立离线窗口打开及翻页',{name:title,bytes:html.length,pages:n})
 }finally{await ctx.close()}
}
async function bookshelf(p){
 const f=child(p)
 await top(p,'shelf');await inner(p,'create')
 await until(()=>recent(p),a=>a&&a.id!=='museum-picturebook-v1')
 await top(p,'save');await f.locator('#bookTitle').fill('另一册');await inner(p,'saveLocal')
 const book=await recent(p)
 await until(()=>saved(p,book.id,'books'),b=>b?.title==='另一册')
 await top(p,'shelf')
 await f.locator('.volume').filter({hasText:'另一册'}).locator('[data-act^="copyBook:"]').click()
 const copy=await until(()=>recent(p),a=>a.id!==book.id)
 await until(()=>saved(p,copy.id,'books'),b=>b?.title==='另一册（副本）')
 await top(p,'shelf');await click(f,'.pickCover[title="我的绘本"]')
 await until(()=>recent(p),b=>b?.id==='museum-picturebook-v1')
 await top(p,'shelf')
 const remove=()=>f.locator('.volume').filter({hasText:'另一册（副本）'}).locator('[data-act^="rmBook:"]').click()
 await remove();await inner(p,'shelf')
 assert(await saved(p,copy.id,'books'))
 await remove();await click(f,'[data-act^="confirmBook:"]')
 await until(()=>saved(p,copy.id,'books'),v=>v===null)
 await f.locator('.volumes').waitFor();await inner(p,'close')
 assert.equal((await saved(p,book.id,'books')).title,'另一册')
 note('书架新建、复制、取消和确认删除',{original:book.id,removed:copy.id})
}
export async function book(browser){
 await session(browser,'book',async p=>{
   await spot(p,'book')
   const f=child(p)
   assert.deepEqual((await personal(p)).museumRecords,[])
   await click(p,'#module-library');await p.locator('#popup a[href="#draw"]').waitFor()
   await p.keyboard.press('Escape')
   await prop('空白页展出提示在工具栏上方，切到书架不残留',fc.shuffledSubarray(ranges,{minLength:ranges.length,maxLength:ranges.length}),1,async sizes=>{
     for(const [w,h] of sizes){
       await resize(p,w,h)
       await click(p,'#book-more');await click(p,'#module-hang')
       await p.locator('#notice').waitFor()
       const msg=await box(p,'#notice'),dock=await box(f,'#dock')
       assert(msg.y+msg.height<=dock.y,JSON.stringify({w,h,msg,dock}))
       assert.equal(await local(p,'art:gallery-slot'),null)
       assert.equal(await count(p,'[data-page=book]'),1)
     }
     await top(p,'shelf')
     assert.equal(await count(p,'#notice:visible'),0)
   })
   await f.locator('.pickCover[title="最初的绘本集"]').click()
   await f.locator('#app.live').waitFor()
   await settle(p,870)
   assert.equal(await f.locator('#count').innerText(),'10')
   const dims=[]
   for(const [width,height] of ranges){
     await resize(p,width,height)
     const book=await box(f,'#book'),dock=await box(f,'#dock'),controls=await box(f,'#transport'),header=await box(p,'#top')
     assert(book.x>=0&&book.x+book.width<=width&&book.y>=header.y+header.height-1)
     assert(book.y+book.height<=Math.min(dock.y,controls.y)+1,JSON.stringify({width,book,dock,controls}))
     assert(dock.x+dock.width<controls.x&&controls.x+controls.width<=width+1)
     await hittable(p,'#top button,#top a')
     await hittable(f,'#dock button,.nav,#counter,#toggle')
     dims.push([width,height,book.width,book.height])
     if(width===1482){
       assert(book.width>935&&book.height>610)
       await shot(p,'绘本')
     }
     if(width===844)await shot(p,'绘本-小横屏')
     await top(p,'read');await f.locator('#app.read').waitFor()
     await settle(p,220)
     await hittable(p,'#top button,#top a')
     assert.equal(await count(f,'#dock:visible'),0)
     await top(p,'exit');await f.locator('#app:not(.read)').waitFor()
   }
   note('五种横屏下书页与工具栏分开，顶栏按钮中心可操作',dims)
   await resize(p,1482,790)
   const sound=p.locator('[data-book-act=sound]')
   const prev=await sound.getAttribute('aria-label')
   await sound.click()
   assert.notEqual(await sound.getAttribute('aria-label'),prev)
   await sound.click()
   await top(p,'read')
   await top(p,'autoTurn')
   assert.equal(await p.locator('[data-book-act=autoTurn]').getAttribute('aria-label'),'停止连播')
   await top(p,'autoTurn');await top(p,'exit')
   const plus=await box(f,'#dock [data-act=add]')
   await click(f,'.nav.next')
   await p.mouse.click(plus.x+plus.width/2,plus.y+plus.height/2)
   await counter(p,2)
   assert.equal(await f.locator('#count').innerText(),'10')
   const recentBook=await until(()=>recent(p),v=>v?.idx===1,'翻页要记住页码')
   await p.reload();await screen(p,'book');await counter(p,2)
   assert.equal((await personal(p)).pages.length,1)
   assert.deepEqual(await recent(p),recentBook)
   await exportAndReopen(p,'星夜样书',10)
   await home(p);await spot(p,'book');await counter(p,2)
   assert.equal((await saved(p,recentBook.id,'books')).title,'星夜样书')
 },{viewport:{width:1482,height:790}})
 await session(browser,'book-file',async p=>{
   await spot(p,'book')
   const f=child(p),initial=(await personal(p)).pages
   const pick=async files=>{
     const [chooser]=await Promise.all([p.waitForEvent('filechooser'),inner(p,'upload')])
     await chooser.setFiles(files)
   }
   await pick([]);await settle(p,290)
   assert.deepEqual((await personal(p)).pages,initial)
   const src=resolve(main,'assets/portraits/7.webp')
   await pick(src);await f.locator('#usePhoto').waitFor()
   await p.keyboard.press('Escape')
   await f.locator('#veil').waitFor({state:'hidden'})
   assert.deepEqual((await personal(p)).pages,initial)
   await pick(src)
   await click(f,'#usePhoto');await click(f,'#putPieces')
   const entry=await until(()=>personal(p),b=>b?.pages?.[0].layers.length===1)
   const layer=entry.pages[0].layers[0]
   assert.equal(layer.type,'image');assert.match(layer.src,/^data:image\//)
   await p.reload();await screen(p,'book')
   assert.deepEqual((await personal(p)).pages,entry.pages)
   assert.deepEqual(await pages(p),[])
   note('绘本上传两处取消都不改动，保留原画后重开有同一图片层',{pages:entry.pages.length,image:layer.src})
 })
 await session(browser,'book-edit',async p=>{
   await spot(p,'book');const f=child(p)
   await bookshelf(p)
   await inner(p,'add');await counter(p,2)
   await until(()=>personal(p),v=>v.pages.length===2)
   await top(p,'undo');await until(()=>personal(p),v=>v.pages.length===1)
   await top(p,'redo');await until(()=>personal(p),v=>v.pages.length===2)
   await inner(p,'text');await f.locator('#textVal').fill('今天，风把画纸吹起来了。')
   await inner(p,'applyText')
   const text=await until(()=>personal(p),v=>v.pages[1].layers.some(l=>l.type==='text'))
   assert.equal(text.pages[1].layers[0].text,'今天，风把画纸吹起来了。')
   await inner(p,'pen')
   await stroke(p,f.locator('#art'),.52,.30,.16,.29)
   await inner(p,'finishPen')
   const doc=await until(()=>personal(p),v=>v.pages[1].layers.some(l=>l.type==='ink'))
   assert(doc.pages[1].layers.find(l=>l.type==='ink').strokes.length)
   await inner(p,'sticker')
   if(await count(f,'[data-act=otherStickers]'))await inner(p,'otherStickers')
   await click(f,'#panel [data-act^="useSticker:"]')
   const changed=await until(()=>personal(p),v=>v.pages[1].layers.length===3)
   await p.reload();await screen(p,'book');await counter(p,2)
   assert.deepEqual((await personal(p)).pages,changed.pages)
   await prop('加页和撤销次数相同时保留先前所有图层',fc.integer({min:1,max:4}),3,async n=>{
     for(let i=0;i<n;i++)await inner(p,'add')
     await until(()=>personal(p),v=>v.pages.length===n+2)
     for(let i=0;i<n;i++)await top(p,'undo')
     const b=await until(()=>personal(p),v=>v.pages.length===2)
     assert.deepEqual(b.pages,changed.pages)
   })
   await exportAndReopen(p,'我画的风',2)
   note('自建书页真实编辑和重开',{layers:changed.pages[1].layers.map(l=>l.type)})
 },{reducedMotion:'reduce'})
}

async function wall(p,n){
 const f=child(p)
 await until(()=>count(f,'.front[data-user]'),v=>v===n,'画框数量 '+n)
 return f.locator('.front[data-user]').evaluateAll(async buttons=>Promise.all(buttons.map(async b=>{
    const img=b.querySelector('img');await img.decode()
    const r=await fetch(img.src)
    if(!r.ok||!img.naturalWidth)throw Error('画没有实际内容')
    const a=await r.arrayBuffer()
    return {slot:Number(b.closest('.piece').dataset.slot),width:img.naturalWidth,bytes:a.byteLength,
     sha256:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),n=>n.toString(16).padStart(2,'0')).join('')}
 })))
}
async function localWall(p){
 return p.evaluate(async()=>{
   const read=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
   if(!(await indexedDB.databases()).some(d=>d.name==='atelier-drift-1'))return []
   const db=await read(indexedDB.open('atelier-drift-1'))
   try{
     const s=db.transaction('images').objectStore('images')
     const [keys,values]=await Promise.all([read(s.getAllKeys()),read(s.getAll())])
     return Promise.all(values.flatMap((v,i)=>!v?[]:(async()=>{
      const a=await v.arrayBuffer()
      return {slot:Number(keys[i]),bytes:a.byteLength,sha256:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),n=>n.toString(16).padStart(2,'0')).join('')}
     })()))
   }finally{db.close()}
 })
}
async function storedWall(p,n){
 const frames=await wall(p,n)
 const actual=await localWall(p)
 assert.deepEqual(actual,frames.map(({width,...r})=>r))
 return frames
}
async function edit(p,slot){
 const f=child(p)
 await click(f,'.piece[data-slot="'+slot+'"] .front[data-user]')
 await f.locator('.workshop').waitFor()
 await p.locator('#editing:visible #module-keep:enabled').waitFor()
 await settle(p,450)
}
async function more(p,name){
 const f=child(p)
 await click(f,'.additional button')
 await f.locator('.ws-menu').getByRole('button',{name,exact:true}).click()
 await f.locator('.ws-dialog').waitFor()
}
async function takeDown(p){
 const f=child(p)
 await more(p,'取下画作')
 await f.locator('.ws-dialog').getByRole('button',{name:'取下',exact:true}).click()
 await f.locator('.workshop').waitFor({state:'hidden'})
}
async function galleryPermissions(p,open){
 const f=child(p)
 await f.locator('.side-tabs button').first().click()
 const entries=f.locator('.portraits button[data-artist]')
 await entries.first().waitFor()
 assert.equal(await entries.count(),18)
 assert.deepEqual(await entries.evaluateAll(nodes=>nodes.filter(n=>!n.disabled).map(n=>n.dataset.artist)),open?['7']:[])
 assert.equal(await count(f,'.response .review'),Number(open))
 assert.equal(await count(f,'.restyle'),Number(open))
 assert.equal(await count(p,'#module-review'),Number(open))
 if(open){
  assert.match(await f.locator('.response').textContent(),/梵高/)
  await click(f,'.restyle')
  await f.locator('.restyle:enabled').waitFor({timeout:17000})
 }else assert.equal(await count(f,'.locked-review'),1)
 await shot(p,open?'展厅-已解锁':'展厅-未开放')
}
export async function gallery(browser){
 await session(browser,'gallery',async p=>{
   await spot(p,'gallery');const f=child(p)
   await click(p,'#module-mine');await click(p,'#module-library')
   await p.locator('#popup a[href="#draw"]').waitFor();await p.keyboard.press('Escape')
   await storedWall(p,0)
   await home(p);await spot(p,'paint');await manual(p)
   await draw(p,'brush')
   const [original]=await keep(p)
   await click(p,'#module-hang');await screen(p,'gallery')
   const [only]=await storedWall(p,1)
   assert.equal(await local(p,'art:gallery-slot'),only.slot);await shot(p,'展厅')
   await library(p);await settle(p,450)
   assert.deepEqual(await storedWall(p,1),[only])
   await p.reload();await screen(p,'gallery')
   assert.deepEqual(await storedWall(p,1),[only])
   await click(p,'#module-mine');await edit(p,only.slot)
   await galleryPermissions(p,false)
   for(const name of ['取下画作','更换画作']){
      await more(p,name);await f.locator('.ws-dialog').getByRole('button',{name:'取消'}).click()
      assert.deepEqual(await storedWall(p,1),[only])
   }
   await f.locator('.side-tabs button').last().click()
   await click(f,'.stamp')
   const records=await keep(p,2)
   assert.notEqual(records[1].url,original.url)
   assert.deepEqual(records[0],original)
   assert.deepEqual(await storedWall(p,1),[only])
   await home(p);await unlock(p);await spot(p,'gallery')
   await click(p,'#module-mine');await edit(p,only.slot)
   await galleryPermissions(p,true)
   const savedArt=await keep(p,3)
   assert.equal(new Set(savedArt.map(r=>r.url)).size,3)
   await takeDown(p)
   await storedWall(p,0)
   await p.reload();await screen(p,'gallery')
   await storedWall(p,0)
   assert.deepEqual(await pages(p),savedArt)
   await prop('任意顺序挂不同原稿，同一张重复挂不会多占画框',fc.shuffledSubarray([0,1,2],{minLength:3,maxLength:3}),1,async order=>{
     for(const [i,j] of order.entries()){
       await library(p,j)
       const visible=await storedWall(p,i+1)
       await library(p,j);await settle(p,280)
       assert.deepEqual(await storedWall(p,i+1),visible)
     }
   })
   const all=await storedWall(p,3)
   assert.equal(new Set(all.map(q=>q.sha256)).size,3)
   const before=await local(p,'art:gallery-slot')
   await click(p,'#module-mine');assert.notEqual(await local(p,'art:gallery-slot'),before)
   note('离线画框、素材再创作和取下后重开',{initial:only,afterRemoval:0,originals:savedArt.length,distinct:all.map(x=>x.slot)})
 },{reducedMotion:'reduce'})
 await session(browser,'gallery-full',async p=>{
   await spot(p,'gallery')
   const capacity=await count(child(p),'.front[data-blank=yes]')
   assert(capacity>0&&capacity<20)
   let full
   for(let i=0;i<=capacity;i++){
     await home(p);await spot(p,'paint');await manual(p)
     await draw(p,'dots',.135+.045*i,.22+.052*i)
     await click(p,'#module-hang');await screen(p,'gallery')
     if(i<capacity)full=await storedWall(p,i+1)
   }
   await p.locator('#rescue').waitFor()
   assert.deepEqual(await storedWall(p,capacity),full)
   await click(p,'#rescue')
   const list=await until(()=>pages(p),a=>a.length===1)
   await p.reload();await screen(p,'gallery')
   assert.deepEqual(await storedWall(p,capacity),full)
   note('满框保护已有作品并另存新画',{capacity,saved:list[0].time})
 },{reducedMotion:'reduce'})
}

async function withServer(test){
 const directory=mkdtempSync(resolve(tmpdir(),'museum-inventory-'))
 const server=localChatServer(null,null,{directory})
 try{
   server.listen(0,'127.0.0.1');await once(server,'listening')
   const origin='http://127.0.0.1:'+server.address().port
   await test(origin,directory)
 }finally{
   server.closeAllConnections()
   await new Promise(ok=>server.close(ok))
   rmSync(directory,{recursive:true,force:true})
 }
}
const sha=data=>createHash('sha256').update(data).digest('hex')
async function coldReopen(){
 const dir=mkdtempSync(resolve(tmpdir(),'museum-cold-profile-'))
 const run=async(name,test)=>{
   const ctx=await chromium.launchPersistentContext(dir,{channel:process.env.CHANNEL||'chrome',headless:true,offline:true,
     viewport:{width:1180,height:820},reducedMotion:'reduce',args:['--mute-audio','--use-fake-device-for-media-stream']})
   const p=ctx.pages()[0]||await ctx.newPage(),errors=[]
   try{
     await ctx.tracing.start({screenshots:true,snapshots:false,sources:false})
     p.on('pageerror',e=>errors.push(e.message))
     p.setDefaultTimeout(8500)
     await p.goto(url());await screen(p,'home')
     await test(p)
     await settle(p,280)
     assert.deepEqual(errors,[])
   }finally{
     try{await ctx.tracing.stop({path:resolve(evidence,name+'.zip')})}
     finally{await ctx.close()}
   }
 }
 let receipt,draft,work,book,pieces
 try{
   await run('cold-write',async p=>{
     await unlock(p);receipt=await grant(p)
     await spot(p,'paint');await manual(p);draft=await draw(p,'starry')
     ;[work]=await keep(p)
     await home(p);await spot(p,'book')
     book=await until(()=>personal(p),b=>b?.museumRecords?.includes(work.time))
     assert.equal(book.pages[0].layers[0].src,work.url)
     await click(p,'#book-more');await click(p,'#module-hang');await screen(p,'gallery')
     pieces=await storedWall(p,1)
   })
   await run('cold-read',async p=>{
     assert.deepEqual(await grant(p),receipt)
     assert.equal(await local(p,giftKey+':gift'),false)
     assert.deepEqual(await saved(p,'air-studio'),draft)
     assert.deepEqual(await pages(p),[work])
     assert.deepEqual((await personal(p)).pages,book.pages)
     await spot(p,'gallery');assert.deepEqual(await storedWall(p,1),pieces)
     await home(p);await spot(p,'book')
     assert.deepEqual((await personal(p)).pages,book.pages)
     await home(p);await openNight(p);await mode(p,'done')
     await settle(p,450)
     assert.equal(await count(p,'#popup[open]'),0)
   })
   note('离线写入后退出整个浏览器，再用同一临时目录启动回读',{brush:draft.brush,time:work.time,pages:book.pages.length,frame:pieces[0],gift:false})
 }finally{rmSync(dir,{recursive:true,force:true})}
}
export async function storage(browser){
 await coldReopen()
 await withServer(async (origin,directory)=>{
  const base=origin+'/index.html',gallery=origin+'/api/gallery'
  const api=(path,body)=>fetch(origin+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)})
  const health=await (await fetch(origin+'/api/health')).json()
  assert.deepEqual(health,{app:'little-museum',version:1,gallery:true,review:'local',chat:'closed'})
  assert.equal((await fetch(origin+'/chat.html')).status,404)
  assert.equal((await api('/api/chat',{})).status,403)
  const hidden=Object.keys(catalog.artists).filter(k=>k!=='vangogh')
  const stats={color:'蓝色',place:'中间',space:.21,axis:'横着',second:'红色'}
  for(const id of hidden)for(const ids of [[id],['vangogh',id]]){
   const result=await api('/api/review',{ids,stats})
   assert.equal(result.status,400);assert(!('lines' in await result.json()))
  }
  await prop('接口拒绝任何混入未开放艺术家的名单',fc.array(fc.constantFrom(...hidden),{minLength:1,maxLength:4}),32,async ids=>{
   assert.equal((await api('/api/review',{ids:[...ids,'vangogh'],stats})).status,400)
  })
  await session(browser,'storage',async(p,ctx)=>{
   const trace=[]
   p.on('response',r=>{
     if(r.url().startsWith(origin+'/api/'))trace.push([r.request().method(),r.url().slice(origin.length).split('&')[0],r.status()])
   })
   await unlock(p);await spot(p,'paint');await manual(p)
   await click(child(p),'#shade')
   await click(child(p),'.swatch[data-color="#ff525e"]')
   await draw(p,'pen')
   const [a]=await keep(p)
   const pending=p.waitForResponse(r=>r.url()===origin+'/api/review'&&r.request().method()==='POST')
   await click(p,'#module-review');await screen(p,'jury')
   assert.equal(await count(p,'.member:enabled'),1)
   await click(p,'#enter')
   const review=await pending
   assert.equal(review.status(),200)
   const body=review.request().postDataJSON()
   assert.deepEqual(Object.keys(body).sort(),['ids','stats'])
   assert.deepEqual(body.ids,['vangogh']);assert.equal(body.stats.color,'红色')
   assert(!/data:|blob:|base64/.test(JSON.stringify(body)))
   const returned=await review.json()
   assert.deepEqual(returned.notes.map(n=>n.id),body.ids)
   const last=await reviewResult(p,'draw')
   assert.equal(last.url,a.url)
   assert.equal(await p.locator('#notes .note p').textContent(),returned.notes[0].text)
   await click(p,'#hang');await screen(p,'gallery')
   const [frame]=await wall(p,1)
   const key=frame.slot,slot=gallery+'?slot='+key
   assert(trace.some(([m,u,s])=>m==='PUT'&&u==='/api/gallery?slot='+key&&s===200))
   const got=await ctx.request.get(slot)
   assert.equal(got.status(),200)
   const bytes=await got.body()
   assert.equal(sha(bytes),frame.sha256)
   const [dir]=readdirSync(directory)
   const file=resolve(directory,dir,'frames',key+'.art')
   assert.equal(sha(readFileSync(file)),frame.sha256)
   const list=await (await ctx.request.get(gallery)).json()
   assert(list.frames[key])
   const other=await browser.newContext()
   try{
    assert.deepEqual((await (await other.request.get(gallery)).json()).frames,{})
    assert.equal((await other.request.get(slot)).status(),404)
    const page=await other.newPage();await page.goto(base);await screen(page,'home')
    await spot(page,'gallery');assert.equal((await wall(page,0)).length,0)
   }finally{await other.close()}
   await p.reload();await screen(p,'gallery')
   assert.deepEqual(await wall(p,1),[frame])
   await click(p,'#module-mine');await edit(p,key)
   await galleryPermissions(p,true)
   await takeDown(p)
   assert(trace.some(([m,u,s])=>m==='DELETE'&&u==='/api/gallery?slot='+key&&s===200))
   assert.equal((await ctx.request.get(slot)).status(),404)
   assert.equal(readFileSync(file).length,0)
   assert.equal((await (await ctx.request.get(gallery)).json()).frames[key],null)
   await p.reload();await screen(p,'gallery');await wall(p,0)
   assert.deepEqual(await pages(p),[a])
   const headers={Origin:origin,'X-Gallery':'1','Content-Type':'image/png'}
   const assetKey=Date.now()+'-'+randomUUID()
   const library=gallery+'?library=1&slot='+assetKey
   assert.equal((await ctx.request.put(library,{headers,data:bytes})).status(),200)
   assert.equal(sha(await (await ctx.request.get(library)).body()),frame.sha256)
   assert.equal(readFileSync(file).length,0)
   assert.equal((await ctx.request.delete(library,{headers})).status(),200)
   assert.equal((await ctx.request.get(library)).status(),404)
   note('本机评审、画框写入、文件和重开回读、用户隔离、取下及素材库',{trace,frame,removed:true,request:body})
  },{base,reducedMotion:'reduce'})
  await session(browser,'error-paths',async p=>{
    await spot(p,'paint');await manual(p);await draw(p,'brush')
    const [original]=await keep(p)
    await p.route('**/api/gallery?slot=*',route=>route.request().method()==='PUT'?route.fulfill({status:503,json:{message:'存储临时不可用'}}):route.continue())
    await click(p,'#module-hang');await screen(p,'gallery')
    await p.locator('#rescue').waitFor()
    await wall(p,0)
    await click(p,'#rescue')
    await p.reload();await screen(p,'gallery')
    await wall(p,0)
    assert.deepEqual(await pages(p),[original])
    note('服务拒绝挂画后，重开仍保留原稿',{prior:original.time,after:(await pages(p)).length})
  },{base,reducedMotion:'reduce'})
  // 已经写过数据的连接可能继续使用早先分配的空间。全新浏览器在第一次打开存储前限制配额。
  await session(browser,'quota',async p=>{
    const cdp=await p.context().newCDPSession(p)
    await cdp.send('Storage.overrideQuotaForOrigin',{origin,quotaSize:1})
    try{
      const limits=await cdp.send('Storage.getUsageAndQuota',{origin})
      assert.equal(limits.quota,1);assert.equal(limits.overrideActive,true)
      await spot(p,'paint');await manual(p)
      await stroke(p,child(p).locator('#paper'),.46,.46)
      await p.waitForTimeout(350);await click(p,'#module-keep')
      await p.locator('#module-keep:enabled').waitFor()
      assert.match(await p.locator('#notice').textContent(),/没有成功|暂时无法|仅在当前/)
      assert.deepEqual(await pages(p),[])
      await shot(p,'空间不足')
      await home(p);await spot(p,'paint')
      assert.equal(await count(child(p),'#manual:visible'),0,'同一窗口暂存应可继续绘画')
      await p.reload();await screen(p,'draw')
      assert.deepEqual(await pages(p),[])
      assert.equal(await saved(p,'air-studio'),null)
      note('存储配额耗尽不能误报保存成功',{quota:limits.quota,records:0,draft:null})
    }finally{await cdp.send('Storage.overrideQuotaForOrigin',{origin})}
  },{base,reducedMotion:'reduce'})
 })
}
export async function journey(browser){
 await session(browser,'journey',async p=>{
   assert.deepEqual(await pages(p),[])
   assert.equal(await personal(p),null)
   assert.equal(await local(p,giftKey),null)
   assert.deepEqual(await localWall(p),[])
   await spot(p,'journey');await click(p,'[data-lesson]');await screen(p,'integrated')
   const record=await earn(p)
   await leaveNight(p);await spot(p,'collection')
   await click(p,'[data-tool=vangogh-swirl]')
   await click(p,'#use-air');await screen(p,'draw')
   const f=child(p)
   const one=await draw(p)
   assert.equal(one.past.at(-1).tool,'starry')
   await click(f,'.swatch[data-color="#ffda45"]')
   const two=await draw(p,'crescent',.49,.33)
   assert.deepEqual(two.past.map(s=>s.tool),['starry','crescent'])
   await shot(p,'连贯演示-画室')
   const [work]=await keep(p)
   await keep(p);assert.deepEqual(await pages(p),[work])
   await home(p);await spot(p,'book')
   let b=await personal(p)
   assert.deepEqual(b.museumRecords,[work.time])
   const layer=b.pages[0].layers.find(l=>l.museumTime===work.time)
   assert.equal(layer.src,work.url)
   await p.reload();await screen(p,'book')
   assert.deepEqual((await personal(p)).pages,b.pages)
   await library(p)
   await counter(p,2)
   b=await until(()=>personal(p),v=>v.pages.length===2)
   assert.equal(b.pages[1].layers[0].src,work.url)
   assert.deepEqual(b.museumRecords,[work.time])
   await shot(p,'连贯演示-书页')
   await click(p,'#book-more');await click(p,'#module-hang');await screen(p,'gallery')
   const [piece]=await storedWall(p,1)
   await click(p,'#module-mine');await p.reload();await screen(p,'gallery')
   assert.deepEqual(await storedWall(p,1),[piece])
   await home(p);await spot(p,'paint')
   assert.deepEqual((await saved(p,'air-studio')).past,two.past)
   await click(p,'#module-review');await screen(p,'jury');await click(p,'#enter')
   const review=await reviewResult(p,'draw')
   assert.equal(review.url,work.url)
   await click(p,'#keep')
   await p.locator('#keep:disabled').waitFor()
   await click(p,'a[href="#book/mine"]');await screen(p,'book')
   assert.deepEqual((await personal(p)).pages,b.pages)
   await click(p,'#book-more');await click(p,'#book-options a[href="#works"]');await screen(p,'works')
   await click(p,'.shelf [data-index="0"]');await click(p,'#remove')
   await click(p,'#popup .actions [data-close]')
   assert.deepEqual(await pages(p),[work])
   await click(p,'.shelf [data-index="0"]');await click(p,'#remove');await click(p,'#yes')
   await until(()=>pages(p),v=>!v.length)
   await home(p);await spot(p,'book')
   assert.deepEqual((await personal(p)).pages,b.pages)
   await home(p);await spot(p,'gallery');assert.deepEqual(await storedWall(p,1),[piece])
   await home(p);await openNight(p);await mode(p,'done')
   await click(night(p),'#edit');await fill(p,[0,1,2]);await settle(p,450)
   assert.equal(await count(p,'#popup[open]'),0);assert.deepEqual(await grant(p),record)
   await leaveNight(p,'choose')
   assert.match(await p.locator('.progress-tag').innerText(),/1\s*\/\s*1/)
   assert.deepEqual(await local(p,'art:jury'),['vangogh'])
   note('一次完整演示，删除测试原稿后，书页和展厅副本仍保留',{receipt:record.receipt,source:work,automatic:b.museumRecords,layers:b.pages.map(v=>v.layers.length),piece,reviewers:review.ids})
 })
}
