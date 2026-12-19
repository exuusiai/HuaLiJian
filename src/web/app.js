;(() => {
const {$,catalog,icon,btn,esc,read,write,go,run,level,mute,settings,music,ding,getDraft,putDraft,notify,reduced}=Atelier
const screens=ArtStudio,extra=ArtViews,root=$('#root'),header=$('#top')
extra.exercises.default??=mountDesign
extra.rewards.default??=screens.reward
const params=new URLSearchParams(location.search)
const key=u=>'art-demo:guest:'+u.unitId+':'+u.revision
const themeId=params.get('theme')||catalog.defaultTheme

let version=0,dispose,transition
function headerFor(title,back,backLabel){
 document.title=title?title+' · 小小美术馆':'小小美术馆'
 header.innerHTML=`${title?MuseumSkin.heading(title):''}
  <div class="controls">${back&&back!=='home'?`<a class="back" href="#${esc(back)}">${icon('back')}<span>${backLabel||'返回'}</span></a>`:''}
  ${btn('sound','静音','id="sound"')}${btn('settings','设置','id="prefs"')}
  ${!title&&document.fullscreenEnabled?btn('expand','切换全屏','id="full"'):''}</div>`
 $('#sound').onclick=mute;$('#prefs').onclick=settings;level()
 if($('#full'))$('#full').onclick=async()=>{try{await(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}catch{notify('当前浏览器无法进入全屏。')}}
}
function failure(e){
 console.error(e);document.body.dataset.page='error';headerFor('暂时打不开','home')
 root.innerHTML=`<div class="empty"><h2>请检查关卡配置</h2><p>${esc(e.message)}</p><a href="#home" class="primary">回到首页</a></div>`
}
async function navigate(){
 const thisPage=++version,current=()=>version===thisPage
 transition?.skipTransition()
 const [where,arg,action]=location.hash.slice(1).split('/')
 const page=({artists:'jury',free:'draw'})[where]||where||'home'
 const records={},flows={},unlocked=new Set(catalog.guests),inks=new Set()
 for(const u of catalog.units){
   const flow=MuseumRewards.open({unit:u,read:()=>read(key(u)),save:v=>{write(key(u),v);return v}})
   flows[u.unitId]=flow
   const s=await flow.restore().catch(()=>flow.snapshot())
   records[u.unitId]={...s,finished:!!s.receipt&&!!read(key(u)+':finished')}
   s.unlocked.forEach(id=>unlocked.add(id));s.inks.forEach(id=>inks.add(id))
 }
 const allowed=ids=>Array.isArray(ids)?[...new Set(ids.filter(id=>unlocked.has(id)))].slice(0,3):[]
 const activeJury=allowed(run.jury)
 if(!Array.isArray(run.jury)||activeJury.length!==run.jury.length)write('art:jury',activeJury)
 run.jury=activeJury
 const resolve=unitId=>ArtExtensions.resolve(catalog,extra,{unitId,themeId})
 const c={arg,current,records,unlocked:[...unlocked],inks:[...inks],submit:result=>{
   if(!current())return
   result.ids=allowed(result.ids)
   if(!result.ids.length)return
   if(result.lesson&&c.unit){
     write(key(c.unit)+':finished',true)
     const units=screens.units()
     const next=units[units.indexOf(c.unit)+1]
     if(next)result.next=next.unitId
   }
   run.review=result;putDraft('last-review',result);go('review')
 }}
 let title='',back='',backLabel='',mount=screens.home,screen='home',unitAudio=null
 if(page==='play'){
   const requested=arg||params.get('unit')
   if(!catalog.units.length||requested&&!catalog.units.some(u=>u.unitId===requested)){
     history.replaceState(null,'','#levels');route();return
   }
   const bundle=resolve(requested)
   const {unit}=bundle.context,uid=unit.unitId
   const flow=flows[uid],record=flow.snapshot(),again=action==='again'
   screen=again||unit.integrated?'appreciation':action==='gift'&&record.receipt?'reward':record.phase
   const path='play/'+uid
   back='levels/'+uid;backLabel='选关';unitAudio=unit.audio
   title={appreciation:unit.title||'艺术鉴赏',reward:'鉴赏奖励',design:'创作关'}[screen]
   mount=bundle[screen]
   if(unit.integrated)screen='integrated'
   Object.assign(c,bundle.context,{replay:record.phase==='design',guide:read(key(unit)+':guide',''),path,again,
    // 发放和展示分开。末笔后立刻退出时，下次看作品再展示，旧回执不补弹。
    complete:show=>{
      const k=key(unit)
      const grant=async()=>{
        const saved=await flow.restore().catch(()=>flow.snapshot())
        if(!saved.receipt){
          await flow.onPass()
          write(k+':gift',true)
        }
        if(!read(k+':finished'))write(k+':finished',true)
        if(show&&current()&&read(k+':gift')){
          write(k+':gift',false)
          return true
        }
        return false
      }
      return navigator.locks?navigator.locks.request(k,grant):grant()
    },
    onPass:async data=>{
     if(!current())return
     await flow.onPass()
     if(!current())return
     write(key(unit)+':guide',data?.guide||'')
     history.replaceState(null,'','#'+path+'/gift');route()
    },
    onContinue:async()=>{
     if(!current())return
     await flow.enterDesign()
     if(!current())return
     ding([659,784]);history.replaceState(null,'','#'+path);route()
    }
   })
 }else if(page==='review'){
   const previous=run.review||await getDraft('last-review')
   if(!current())return
   const ids=allowed(previous?.ids)
   if(!previous?.url||!ids.length){go('draw');return}
   const result={...previous,ids}
   if(!catalog.units.some(u=>u.unitId===result.next))delete result.next
   if(result.lesson&&!catalog.units.some(u=>previous.back==='play/'+u.unitId)){go('draw');return}
   run.review=result;c.result=result
   screen='review';title=result.lesson&&!result.group?'我的作品':'评审团时间';back=result.back;backLabel=result.back==='gallery'?'回展厅':'回画室';mount=ArtCritique.review
 }else if(['draw','gallery','book'].includes(page)&&!(page==='draw'&&arg==='send')){
   c.component=page==='draw'?'air':page
   screen=page;title={draw:'空中画室',gallery:'漫游画廊',book:'我的绘本'}[page]
   back='home';mount=Museum.mount
 }else if(page==='studio'){
   c.ids=run.jury
   title='纸上画室';back='jury';backLabel='评审团';screen='studio';mount=ArtPaper.mount
 }else if(page==='jury'||page==='draw'){
   screen='jury';backLabel='返回';back=arg==='send'&&run.carry?(run.carry.lesson?'review':run.carry.back):'draw'
   title='我的评审团';mount=screens.jury
 }else if(['levels','works','brushes'].includes(page)){
   screen=page;back=page==='works'?'book':'home'
   title={levels:'鉴赏闯关',works:'作品原稿',brushes:'我的收藏'}[page]
   mount=page==='works'?screens.book:screens[page]
 }
 if(!current())return
 const from=document.body.dataset.page
 const change=()=>{
   if(!current())return
   dispose?.();dispose=null;music()
   $('#popup').close();$('#notice').hidden=true;root.replaceChildren()
   document.body.dataset.page=screen
   ArtExtensions.applyTheme(document.documentElement,catalog.themes[themeId]||catalog.themes.paper)
   if(screen==='integrated'){
     document.title=title+' · 小小美术馆';header.replaceChildren()
   }else headerFor(title,back,backLabel)
   const cleanup=mount(root,c)
   if(typeof cleanup==='function')dispose=cleanup
   if(unitAudio)music(unitAudio)
   if(from==='reward'&&screen==='design'&&!reduced()){
     root.querySelector('.tools [aria-pressed="true"]')?.classList.add('arrive')
     root.querySelector('.guide p')?.classList.add('arrive')
   }
   window.scrollTo(0,0)
   if(from)root.focus({preventScroll:true})
 }
 const animate=from&&!document.hidden&&!reduced()
 // 浏览器的整页快照会拦住落笔。可直接操作的页面只淡入真实画布，不移动点击位置。
 if(animate&&['integrated','draw','studio','book','gallery'].includes(screen)){
   change()
   root.animate?.([{opacity:.6},{opacity:1}],{duration:260,easing:'ease-out'})
 }else if(animate&&document.startViewTransition){
   transition=document.startViewTransition(change)
   // 快速切页或切到后台时，浏览器可跳过动效，页面更新仍须完成。
   transition.ready.catch(()=>{})
   await transition.updateCallbackDone
 }else change()
}
function route(){navigate().catch(failure)}
$('.skip').onclick=e=>{e.preventDefault();root.focus()}
document.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))ding([523])})
window.addEventListener('hashchange',route)
route()
})()
