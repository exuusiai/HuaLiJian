// 主应用只在「我的绘本」中按收录顺序增加新作品。自建绘本、原有排版和手改图层保持独立。
const museumHost=window.frameElement?.museum
const personalId='museum-picturebook-v1'
async function museumPage(item,mode){
 const img=await loadImage(item.url)
 const layer=picture({src:item.url,w:img.naturalWidth,h:img.naturalHeight},mode)
 layer.anim='still'
 return layer
}
async function museumBook(){
 const records=await museumHost.works()
 const personal=await query('get',personalId).catch(()=>null)||{...album('我的绘本'),id:personalId}
 const added=new Set(personal.museumRecords||[])
 let changed=false
 for(const item of records.slice().reverse()){
   if(added.has(item.time))continue
   const first=personal.pages.length===1&&personal.pages[0].cover&&!hasArt(personal.pages[0],'right')
   const layer=await museumPage(item,first?'right':'full').catch(()=>null)
   if(!layer)continue
   layer.museumTime=item.time
   if(first)personal.pages[0].layers.push(layer)
   else personal.pages.push({...blank(),layers:[layer]})
   added.add(item.time);changed=true
 }
 if(changed||!personal.museumRecords){
   personal.museumRecords=[...added]
   await persist(personal)
 }
 const recent=museumHost.recentBook
 if(!changed&&!museumHost.personal&&recent?.id){
   const previous=recent.id===personalId?personal:await query('get',recent.id).catch(()=>null)
   if(previous?.format===2&&previous.pages.length){
     idx=clamp(recent.idx||0,0,previous.pages.length-1)
     return previous
   }
 }
 idx=changed?personal.pages.length-1:0
 return personal
}
function connectBook(){
 const source=name=>$('#app [data-act="'+name+'"]')
 const sync=()=>museumHost.bookBar({
   reading,undo:source('undo').disabled,redo:source('redo').disabled,
   sound:source('sound').getAttribute('aria-label'),live:$('#app').classList.contains('live'),
   single:book.pages.length===1,auto:source('autoTurn').textContent,busy:!$('#veil').hidden
 })
 const observer=new MutationObserver(sync)
 for(const el of [$('#app'),$('#veil'),$('header'),$('#readTop')]){
   observer.observe(el,{attributes:true,attributeFilter:['hidden','class','disabled','aria-label'],subtree:el.matches('header,#readTop')})
 }
 museumHost.ready({
   command(name){
     if($('#veil').hidden)source(name)?.click()
     sync()
   },
   async insert(item){
     if(flipping||drag||pen||!$('#veil').hidden)throw Error('busy')
     const layer=await museumPage(item,'full')
     if(reading)setRead(false)
     insertPage({...blank(),layers:[layer]},idx)
     toast('已在这一页后面添了一幅画')
   },
   current(){
     if(flipping||drag||pen||!$('#veil').hidden)throw Error('busy')
     if(!page().layers.length&&!LivePages.fit(page()))throw Error('empty')
     render()
     return art.toDataURL('image/png')
   },
   close(){observer.disconnect();museumHost.rememberBook(book.id,idx)}
 })
 sync()
}
