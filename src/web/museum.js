// 三个独立组件在各自的文档中运行。通过当前 iframe 的私有接口交换作品和生命周期事件。
;(()=>{
const {$,go,read,write,run,putDraft,getDraft,modal,notify,icon,portrait,esc,pages,collect,loadImage}=Atelier
const connected=document.documentElement.dataset.museumApi==='local'&&location.hostname==='127.0.0.1'
if(connected)ArtProviders.review??=async({ids,stats,signal})=>{
 const res=await fetch('/api/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ids,stats}),signal})
 if(!res.ok)throw Error('review')
 return res.json()
}
const modules=window.MuseumModules=Object.create(null)
const payloads=window.MuseumPayload=Object.create(null)
const pending=new Map()
const titles={air:'空中画室',gallery:'漫游画廊',book:'我的绘本'}
function source(name){
 if(modules[name])return Promise.resolve(modules[name])
 const embedded=document.getElementById('module-'+name)
 if(embedded)return Promise.resolve(modules[name]=JSON.parse(embedded.textContent))
 if(!pending.has(name))pending.set(name,new Promise((resolve,reject)=>{
   const script=document.createElement('script')
   script.src='modules/'+name+'.js'
   script.onload=()=>{pending.delete(name);script.remove();resolve(modules[name])}
   script.onerror=()=>{pending.delete(name);script.remove();reject(Error('load'))}
   document.head.append(script)
 }))
 return pending.get(name)
}
const photoOK=target=>new Promise(resolve=>{
 const pop=$('#popup')
 let allow=false
 modal('保留画面合影？','<p>这张画里包含摄像头画面。确认后，合影会保存在这台设备的'+(target==='gallery'?'展厅':'绘本')+'里。</p><div class="actions"><button data-close class="secondary">取消</button><button id="include-photo" class="primary">确认保存</button></div>',(_,close)=>{
   $('#include-photo').onclick=()=>{allow=true;close()}
 })
 pop.addEventListener('close',()=>resolve(allow),{once:true})
})
function showError(error){
 notify(({full:'画框都用完啦。先取下一幅画，再来挂新画吧。',busy:'请先完成当前编辑，关掉面板后再试。',empty:'先在这一页添上一幅画吧。',load:'组件没有加载成功，请重新打开。'})[error?.message]||'作品暂时没有保存成功，请再试一次。')
}
function hang(url){
 if(!url)return false
 run.toGallery=url
 go('gallery')
 return true
}
async function submitArt(art,back,c){
 if(!art?.url||!c.unlocked.length)return
 // 只分析画笔图层，评审不会把黑底当成孩子选择的颜色。
 const img=await loadImage(art.ink||art.url)
 if(!c.current())return
 const paper=document.createElement('canvas')
 const ratio=Math.min(1,960/Math.max(img.naturalWidth,img.naturalHeight))
 paper.width=Math.max(1,Math.round(img.naturalWidth*ratio));paper.height=Math.max(1,Math.round(img.naturalHeight*ratio))
 const ctx=paper.getContext('2d');ctx.drawImage(img,0,0,paper.width,paper.height)
 const stats=ArtCritique.measure(ctx.getImageData(0,0,paper.width,paper.height))
 const ids=run.jury.filter(id=>c.unlocked.includes(id)).slice(0,3)
 const result={url:art.url,back,group:true,lesson:false,ids,stats}
 if(ids.length)c.submit(result)
 else{run.carry=result;go('jury/send')}
}
async function library(name,api,c){
 const items=await pages().catch(()=>null)
 if(!c.current())return
 if(!items?.length){
   modal('我的画',`<p>${items?'画好后点「收进绘本」，这里就有你的画啦。':'暂时无法读取作品。请允许浏览器在本机保存画作。'}</p><a href="#draw" class="primary">去画画 ${icon('brush')}</a>`)
   return
 }
 const action=name==='gallery'?'挂到展厅':'添加到当前页之后'
 modal('我的画',`<p>选择一幅画，${action}。</p><div class="my-art">${items.map((item,i)=>`<button data-index="${i}" aria-label="${action}，第 ${items.length-i} 幅画"><img alt="" src="${esc(item.url)}" loading="lazy"><small>${new Date(item.time).toLocaleDateString('zh-CN',{month:'long',day:'numeric'})}　#${items.length-i}</small></button>`).join('')}</div>`,(pop,close)=>{
  for(const button of pop.querySelectorAll('[data-index]'))button.onclick=async()=>{
   const item=items[button.dataset.index]
   close()
   try{
    if(name==='book')await api.insert(item)
    else await api.hang(item.url)
   }catch(e){showError(e)}
  }
 },true)
}
// 内页保留原本的按钮行为，宿主只摆一行入口。独立下载的绘本不依赖这一行。
function bookControls(action,link){
 const command=(id,symbol,label,extra='')=>`<button class="module-button ${extra}" data-book-act="${id}" aria-label="${label}" title="${label}" disabled>${icon(symbol)}<span>${label}</span></button>`
 return `${command('shelf','book','绘本架')}
  <div id="book-edit">
    ${command('undo','undo','撤销','tiny')}${command('redo','redo','重做','tiny')}
    ${action('module-library','add','选画')}
    ${command('read','book','阅读')}
  </div>
  <div id="book-read" hidden>
    ${command('quickUpload','add','上传画作')}
    ${command('autoTurn','play','连续翻页')}
    ${command('exit','brush','动手创作','accent')}
  </div>
  ${command('sound','sound','关闭音效','tiny')}
  ${command('save','save','保存绘本','accent')}
  <button class="module-button" id="book-more" popovertarget="book-options" aria-label="更多操作"><span>更多</span>${icon('down')}</button>
  <div popover id="book-options">
   ${link('draw','brush','画画')}${link('works','frame','原稿')}${action('module-hang','frame','展出这页')}
  </div>`
}
function mount(root,c){
 const name=c.component,title=titles[name],air=name==='air',book=name==='book'
 const header=$('#top')
 const action=(id,iconId,label,highlight=false)=>`<button id="${id}" class="module-button${highlight?' accent':''}" disabled>${icon(iconId)}<span>${label}</span></button>`
 const link=(hash,iconId,label)=>`<a href="#${hash}" class="module-button">${icon(iconId)}<span>${label}</span></a>`
 const members=run.jury.filter(id=>c.unlocked.includes(id)).slice(0,3)
 const jury=`<a class="module-button" id="jury-select" href="#jury/air"><span class="mini-faces">${members.map(id=>portrait(id)).join('')||icon('group')}</span>评审团</a>`
 header.innerHTML=`${MuseumSkin.heading(title)}
 <nav aria-label="${title}操作" class="module-actions">${air?
  link(c.unlocked.length?'jury':'studio','palette','纸上画室')+jury+(c.unlocked.length?action('module-review','check','送评'):'')+action('module-keep','book','收进绘本')+action('module-hang','frame','挂到展厅',true):
  book?bookControls(action,link):
  `<div id="walking">${link('draw','brush','画画')}${action('module-mine','frame','看我的画')}${action('module-library','add','选画挂上',true)}</div>
  <div id="editing" hidden>${c.unlocked.length?action('module-review','check','送评'):''}${action('module-keep','book','收进绘本',true)}</div>`
 }</nav>`
 root.innerHTML=`<div class="loading" role="status">正在打开${title}…</div>`
 const loader=root.firstElementChild
 const frame=document.createElement('iframe')
 frame.id='module-frame';frame.title=title;frame.allowFullscreen=true

 let disposed=false,api,timeout,cameraStream
 const active=()=>!disposed&&c.current()
 const guarded=fn=>async event=>{
  if(!active()||!api)return
  const el=event.currentTarget
  el.disabled=true
  try{await fn()}catch(e){showError(e)}finally{el.disabled=false}
 }
 function connect(id,handler){const el=$('#'+id);if(el)el.onclick=guarded(handler)}
 const obtain=()=>air?api.snapshot():{url:api.current()}
 connect('module-keep',()=>{const art=obtain();if(art)return collect({url:art.url})})
 connect('module-hang',()=>hang(obtain()?.url))
 connect('module-review',()=>submitArt(obtain(),air?'draw':'gallery',c))
 connect('module-library',()=>library(name,api,c))
 connect('module-mine',()=>api.showMine())
 if(book){
   $('#book-options').addEventListener('click',()=>$('#book-options')?.hidePopover())
   for(const b of header.querySelectorAll('[data-book-act]'))b.onclick=()=>{
     $('#notice').hidden=true
     api?.command(b.dataset.bookAct)
   }
 }
 function failed(){
   if(!active()||api)return
   loader.innerHTML=`<span>暂时打不开${title}</span><button class="secondary">再试一次</button><a href="#home" class="textbtn">回卧室</a>`
   loader.querySelector('button').onclick=()=>go(location.hash.slice(1))
 }
 const host=frame.museum={
   // 仅在画室发出明确的开机操作后由顶层页面申请相机。file: 下的内嵌页可能没有独立权限。
   openCamera:air&&navigator.mediaDevices?.getUserMedia?async(video)=>{
     if(!active())throw new DOMException('画室已退出','AbortError')
     const stream=await navigator.mediaDevices.getUserMedia({video,audio:false})
     if(!active()){
       stream.getTracks().forEach(t=>t.stop())
       throw new DOMException('画室已退出','AbortError')
     }
     cameraStream=stream
     return stream
   }:null,
   reviewers:c.unlocked.map(id=>Atelier.catalog.artists[id].number),
   payload:()=>payloads[name]??document.getElementById('payload-'+name).textContent,
   galleryArt:()=>{
     const drawings=JSON.parse(host.payload()).map(src=>Atelier.imageURL(src,frame.contentWindow))
     const artists=Object.values(Atelier.catalog.artists).map(a=>a.avatars.default)
     return {drawings,artists}
   },
   works:()=>pages().catch(()=>[]),personal:c.arg==='mine',
   bookBar:state=>{
     if(!active())return
     const button=id=>header.querySelector('[data-book-act="'+id+'"]')
     $('#book-edit').hidden=state.reading
     $('#book-read').hidden=!state.reading
     button('save').hidden=state.reading
     for(const id of ['undo','redo']){
       button(id).disabled=state[id]
       button(id).hidden=state.undo&&state.redo
     }
     const sound=button('sound')
     sound.hidden=!state.live
     if(sound.title!==state.sound){
       sound.title=state.sound;sound.setAttribute('aria-label',state.sound)
       sound.innerHTML=icon(state.sound==='关闭音效'?'sound':'mute')
     }
     const auto=button('autoTurn')
     auto.hidden=state.single
     auto.title=state.auto;auto.setAttribute('aria-label',state.auto)
     auto.querySelector('span').textContent=state.auto
     header.querySelector('nav').inert=state.busy
   },
   recentBook:read('art:recent-book'),rememberBook:(id,idx)=>write('art:recent-book',{id,idx}),
   lastSlot:read('art:gallery-slot'),rememberSlot:index=>{host.lastSlot=index;write('art:gallery-slot',index)},
   draftChanged:data=>putDraft('air-studio',structuredClone(data)),
   send:(target,url)=>active()&&(target==='gallery'?hang(url):collect({url})),
   confirmPhoto:photoOK,
   edit:editing=>{
     if(!active())return
     $('#walking').hidden=editing;$('#editing').hidden=!editing
   },
   ready(instance){
     if(!active())return
     api=instance;clearTimeout(timeout)
     frame.dataset.ready='true';loader.remove()
     header.querySelectorAll('button').forEach(el=>el.disabled=false)
     if(name==='gallery'&&run.toGallery){
       const url=run.toGallery
       run.toGallery=null
       api.hang(url).catch(e=>{
         if(!active())return
         modal(e.message==='full'?'没有空画框了':'还没能挂上这幅画',`<p>可以先收进绘本，留好原画。之后点「选画挂上」就能再试一次。</p><div class="actions"><button class="secondary" data-close>回展厅</button><button id="rescue" class="primary">收进绘本</button></div>`,(_,close)=>{
            $('#rescue').onclick=async()=>{if(await collect({url}))close()}
         })
       })
     }
   }
 }
 timeout=setTimeout(failed,15000)
 ;(async()=>{
   const [html,draft]=await Promise.all([source(name),air?getDraft('air-studio'):null])
   if(!active())return
   if(!html)throw Error('load')
   if(air){host.draft=draft;host.tool=run.airTool;host.tools=ArtStudio.tools(c);run.airTool=null}
   frame.srcdoc=MuseumSkin.dress(name,connected&&name==='gallery'?html.replace(' data-local-only',''):html)
   root.append(frame)
 })().catch(failed)
 return ()=>{
  disposed=true;clearTimeout(timeout)
  try{api?.close?.()}finally{cameraStream?.getTracks().forEach(t=>t.stop());api=null;frame.museum=null;frame.remove()}
 }
}
window.Museum={mount,hang,source}
})()
