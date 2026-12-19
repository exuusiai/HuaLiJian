// 主菜单、章节册、奖励、自由画室选人、收藏。
;(() => {
const {$,catalog,esc,icon,btn,portrait,ink,read,write,ding,modal,access,pages,download,notify,go,run,asset}=Atelier
const link=(url,label,sym,style='textbtn')=>`<a class="${style}" href="#${url}">${icon(sym)}${label}</a>`
const home=window.mountBedroom
function chapters(){
 const list=[]
 for(const id of new Set([...catalog.chapters.map(ch=>ch.id),...catalog.units.map(u=>u.chapter)])){
   const chapter=catalog.chapters.find(ch=>ch.id===id)
   const units=catalog.units.filter(u=>u.chapter===id)
   if(units.length)list.push({title:chapter?.title||'画里的秘密',units})
 }
 return list
}
// 仅以发布清单中的单元生成选择页。换正式关卡时不用在选关页写专用路由。
function levels(root,c){
 const list=chapters(),available=list.flatMap(g=>g.units)
 if(!available.length){
  root.innerHTML='<section class="empty"><h2>新的画作正在准备中</h2><a class="primary" href="#home">回卧室</a></section>'
  return
 }
 const selected=available.find(u=>u.unitId===c.arg)||available.find(u=>!c.records[u.unitId]?.finished)||available[0]
 const group=list.find(g=>g.units.includes(selected))
 const completed=group.units.filter(u=>c.records[u.unitId]?.finished).length
 const entries=group.units.map(u=>{
  const record=c.records[u.unitId],art=catalog.artworks[u.artworkId],artist=catalog.artists[u.artistId]
  const path='play/'+u.unitId
  const saved=read('scene:'+u.unitId+':'+u.revision+':state','')
  const call=u.integrated?(saved==='finished'?'查看作品':saved==='started'?'接着画':'开始鉴赏'):record.phase==='design'?'继续创作':record.phase==='reward'?'查看奖励':'开始鉴赏'
  return `<article class="act">
    <a href="#${esc(path)}" class="play-act" data-lesson="${esc(u.unitId)}">
      <div class="painting">${studyPicture(art,true)}<span class="tape"></span>${record.finished?`<i aria-label="已完成">${icon('check')}</i>`:''}</div>
      <div class="act-copy"><small>${esc(artist.name)}《${esc(art.title)}》</small>
      <h3>${esc(u.title||art.title)}</h3>
      ${group.units.length===1?`<p>${esc(u.intro||'看看画里哪一块颜色最抢眼，再把它画进自己的作品。')}</p>`:''}
      <span class="act-verb">${call} ${icon('next')}</span></div>
    </a>
    ${record.receipt&&!u.integrated?`<div class="act-again">${link(path+'/again','重玩鉴赏','again')}${record.phase==='design'?link(path+'/gift','我的奖励','star'):''}</div>`:''}
   </article>`
 }).join('')
 root.innerHTML=`<section class="showcase">
  <div class="series"><h2>${esc(group.title)}</h2><span class="progress-tag">${icon('star')} ${completed} / ${group.units.length}</span></div>
  <div class="act-list" data-count="${group.units.length}">${entries}</div>
  ${list.length>1?`<nav class="additional">${list.filter(g=>g!==group).map(g=>link('levels/'+g.units[0].unitId,esc(g.title),'frame')).join('')}</nav>`:''}
 </section>`
}
function reward(root,c){
 const {unit,ink:paint,artist}=c
 root.innerHTML=`<section class="reward"><p class="over">${icon('star')} 鉴赏完成 ${icon('star')}</p>
 <h2>${c.replay?'再带上它们吧！':'收到了两份礼物！'}</h2>
 <div class="prizes">
 <article id="artistReward">${portrait(unit.artistId)}<small>画室里的艺术家</small><h3>${esc(artist.name)}</h3><p>陪你看看新画的每一笔</p></article>
 <article id="brushReward">${ink(unit.inkId)}<small>笔墨盒里的新画笔</small><h3>${esc(paint.name)}</h3><p>${esc(paint.tip||'试一试新的笔触')}</p></article>
 ${Array.from({length:12},(_,n)=>`<i style="--angle:${n*30+12}deg;--wait:${.08*n}s">${icon('star')}</i>`).join('')}</div>
 <button class="primary" id="accept">带进画室 ${icon('next')}</button></section>`
 ding([392,523,659,784,1047],.13)
 $('#accept').onclick=async e=>{
   const b=e.currentTarget;b.disabled=true
   try{await c.onContinue()}catch{b.disabled=false;notify('请再点一次带进画室。')}
 }
}
function jury(root,c){
 const carry=c.arg==='send'&&run.carry,air=c.arg==='air'
 const choices=[...new Set([...catalog.units.map(u=>u.artistId),...Object.keys(catalog.artists)])]
 const open=c.unlocked,back=carry?carry.back:air?'draw':'studio'
 let ids=(run.jury.length?run.jury:open).slice(0,3)
 const label=carry?'送给评审团':air?'回到画室':'进入画室'
 root.innerHTML=`<section id="jury-roster">
 <h2>${open.length?'请谁来看你的画？':'艺术家评审团'}</h2>
 <p>${open.length?'点头像邀请艺术家。其余画家暂未开放。':'完成《星月夜》鉴赏，就可以邀请梵高看画。'}</p>
 <div class="roster">${choices.map(k=>{
   const a=catalog.artists[k],locked=!open.includes(k)
   return `<button class="member" data-id="${esc(k)}" ${locked?'disabled':''} aria-label="${esc(a.name)}${locked?'，'+(k==='vangogh'?'鉴赏后解锁':'暂未开放'):''}">
    ${portrait(k)}<strong>${esc(a.name)}</strong><i>${icon(locked?'lock':'check')}</i></button>`
 }).join('')}</div>
 <div class="actions">${open.length?
   `<button class="secondary" id="skip-jury">${carry?'先回去画':'自己画'}</button><button class="primary" id="enter">${label} ${icon('next')}</button>`:
   `${link(back,carry?'回去画画':air?'回到画室':'直接画画','brush','secondary')}${link('levels','去鉴赏','frame','primary')}`
 }</div></section>`
 if(!open.length)return
 const buttons=root.querySelectorAll('.member:enabled')
 function sync(){
   for(const b of buttons)b.setAttribute('aria-pressed',ids.includes(b.dataset.id))
   $('#enter').disabled=!ids.length
 }
 for(const b of buttons)b.onclick=()=>{
   const k=b.dataset.id
   if(ids.includes(k))ids=ids.filter(id=>id!==k)
   else if(ids.length===3)return notify('先取消一位，就能换人啦。')
   else ids.push(k)
   ding([440+ids.length*66]);sync()
 }
 sync()
 $('#skip-jury').onclick=()=>{run.jury=[];write('art:jury',[]);go(back)}
 $('#enter').onclick=()=>{
   run.jury=ids;write('art:jury',ids)
   if(carry)c.submit({...carry,ids,group:true})
   else go(back)
 }
}
function book(root,c){
 root.innerHTML='<div class="shelf"></div>'
 const shelf=$('.shelf')
 async function show(){
  const data=await pages().catch(()=>null)
  if(!c.current())return
  if(!data?.length){
   shelf.innerHTML=`<div class="empty">${icon('book')}<h2>${data?'从第一幅画开始':'暂时无法读取原稿'}</h2><p>${data?'把喜欢的画收在这里，留住生活里的小事。':'请允许浏览器在本机存储作品。'}</p>${link('draw','去画一幅','brush','primary')}</div>`
   return
  }
  shelf.innerHTML=data.map((item,i)=>`<button class="page" data-index="${i}"><img src="${esc(item.url)}" alt="第 ${data.length-i} 幅画" loading="lazy"><small>${new Date(item.time).toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric'})}</small></button>`).join('')
  shelf.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>open(data[i]))
 }
 function open(p){
  modal('我的作品',`<img class="detail" alt="我的作品" src="${esc(p.url)}"><div class="actions">
    <button id="download" class="primary">${icon('save')}下载</button>
    ${p.original?'<button class="textbtn" id="original">看手稿</button>':''}<button class="textbtn" id="remove">删除原稿</button></div>`,(pop,close)=>{
    $('#download').onclick=()=>download($('.detail').src)
    if(p.original)$('#original').onclick=e=>{const old=$('.detail').src===p.url;$('.detail').src=old?p.original:p.url;e.target.textContent=old?'看作品':'看手稿'}
    $('#remove').onclick=()=>modal('删除这幅原稿？','<p>原稿删除后无法恢复。已经放进书页和展厅的副本会保留。</p><div class="actions"><button data-close class="primary">留下</button><button class="textbtn" id="yes">删除原稿</button></div>',()=>{
      $('#yes').onclick=async()=>{try{await access('pages','readwrite',s=>s.delete(p.time));close();show()}catch{notify('删除失败，请再试一次。')}}
    })
  },true)
 }
 show()
}
// 收藏、领奖和空中画室都按这份关卡回执决定可用笔刷。旧回执自动包含对应素材。
function tools(c){
 const regular=ArtPaper.basic.map(t=>({...t,air:t.id,group:'basic',icon:icon(t.id)}))
 const artists=[],seen=new Set(),stamps=[]
 for(const unit of catalog.units){
  const id=unit.inkId,t=catalog.inks[id],a=catalog.artists[unit.artistId]
  if(seen.has(id))continue
  seen.add(id)
  const locked=!c.inks.includes(id)
  artists.push({...t,id,unit,locked,artist:a.name,group:'artists',avatar:a.avatars.default})
  for(const stamp of t.materials||[])stamps.push({...stamp,air:stamp.id,locked,group:'stamps',icon:stampIcon(stamp)})
 }
 return [...regular,...artists,...stamps]
}
const stampIcon=t=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${t.path}" stroke="currentColor" fill="${t.line?'none':'currentColor'}" stroke-width="${t.line?2.3:1}" stroke-linecap="round"/></svg>`
function gift(unit,paint){
 const t=catalog.inks[unit.inkId],artist=catalog.artists[unit.artistId]
 modal('星夜里的礼物',`<div class="gifts">
  <div>${portrait(unit.artistId)}<small>艺术家</small><strong>${esc(artist.name)}</strong></div>
  <div><i>${icon('brush')}</i><small>新笔刷</small><strong>${esc(t.name)}</strong></div>
  <div><i>${t.materials.map(stampIcon).join('')}</i><small>新素材</small><strong>${t.materials.map(x=>x.name).join('、')}</strong></div>
 </div><p>礼物已放进收藏，去空中画室试试吧。</p>
 <div class="actions"><button class="secondary" data-close>看作品</button><button id="use-gift" class="primary">去试笔 ${icon('next')}</button></div>`,(pop,close)=>{
   pop.className='star-gift'
   $('#use-gift').onclick=()=>{close();paint()}
   ding([392,523,659,784,1047],.13)
 })
}
function brushes(root,c){
 const list=tools(c)
 function row(group,title){
  const items=list.filter(t=>t.group===group),special=group==='artists'
  return `<section class="rack ${group}"><h2>${title}</h2><div>${items.map(t=>`<button class="sample" data-tool="${t.id}" aria-haspopup="dialog">
   ${special?portrait(t.unit.artistId):`<span class="samplemark">${t.icon}</span>`}
   <span><strong>${esc(special?t.artist:t.name)}</strong>
   <small>${esc(special?t.name:t.tip)}</small>
   ${special?`<em>${t.locked?icon('lock')+'待解锁':icon('check')+'已收藏'}</em>`:''}</span>${t.air==='starry'?'<canvas class="pen-sample" width="500" height="145" aria-label="星夜笔触样本"></canvas>':''}${icon('next')}</button>`).join('')}</div></section>`
 }
 root.innerHTML=`<div id="brush-cabinet">${row('artists','艺术家笔刷')}${row('basic','普通笔刷')}</div>`
 const sample=root.querySelector('.pen-sample')?.getContext('2d')
 if(sample){
   paintStarry(sample,[[34,86],[126,45],[196,42],[259,76],[331,98],[395,77]],'#365897',47)
   paintStarry(sample,[[443,54]],'#efa62e',52)
 }
 for(const b of root.querySelectorAll('[data-tool]'))b.onclick=()=>{
  const t=list.find(t=>t.id===b.dataset.tool),u=t.unit,a=u&&catalog.artists[u.artistId],art=u&&catalog.artworks[u.artworkId]
  modal(a?.name||t.name,`${u?`<div class="artist-note">${portrait(u.artistId)}<p>${esc(a.bio||a.focus)}</p></div>`:''}
   <div class="tool-note">${u?`<div class="example">${studyPicture(art,true)}</div>`:`<span class="samplemark">${t.icon}</span>`}
    <div><h3>${esc(t.name)}</h3><p>${esc(t.tip)}</p>
    ${t.materials?`<p class="stamp-list">${t.materials.map(s=>stampIcon(s)+s.name).join(' ')}</p>`:''}</div>
   </div><div class="actions">${t.locked?link('play/'+u.unitId,'去鉴赏《'+esc(art.title)+'》','frame','primary'):
   '<button class="secondary" id="use-paper">纸上画室</button><button id="use-air" class="primary">空中画室 '+icon('next')+'</button>'}</div>`,(pop,close)=>{
    pop.className='tool-info'
    if(t.locked)return
    $('#use-paper').onclick=()=>{close();run.selectedTool=t.id;go(c.unlocked.length?'jury':'studio')}
    $('#use-air').onclick=()=>{close();run.airTool=t.air;go('draw')}
   })
 }
}
window.ArtStudio={home,levels,jury,reward,book,brushes,tools,gift,units:()=>chapters().flatMap(g=>g.units)}
})()
