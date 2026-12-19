// 正式关卡。由上传的星月夜 HTML 接入主应用，复用选关、进度、笔墨、绘本和展厅。
;(()=>{
 const {catalog,read,write,prefs,level,reduced,getDraft,putDraft,go,run,collect}=Atelier
 const unit=catalog.units.find(u=>u.unitId==='starry-night')
 catalog.inks[unit.inkId]={...catalog.inks[unit.inkId],name:'星夜笔刷',air:'starry',
 materials:[
  {id:'starlight',name:'星芒',path:'M12 1Q14 10 23 12Q14 14 12 23Q10 14 1 12Q10 10 12 1Z'},
  {id:'crescent',name:'弯月',path:'M16 2C6 10 15 20 23 12C20 26 1 23 2 12Q3 1 16 2Z'},
  {id:'whirl',name:'旋风',line:true,path:'M1 12C8 12 9 3 16 6C24 9 22 18 16 17C11 16 13 10 16 11Q18 12 17 13 M3 17Q7 17 10 13 M6 20L10 18'}
 ],tip:'轻点画星，拖出一阵旋转的风',symbol:'star'}
 catalog.artworks[unit.artworkId]={title:'星月夜',get src(){return StarryMedia.painting},year:'1889'}
 ArtProviders.brushes[unit.inkId]=({ctx,path,point,size,color,base})=>{
   const last=path.at(-1)
   if(last&&Math.hypot(last[0]-point[0],last[1]-point[1])<.8)return
   path.push(point)
   ctx.putImageData(base,0,0)
   paintStarry(ctx,path,color,size*1.8)
 }
 const key='scene:'+unit.unitId+':'+unit.revision
 ArtViews.activities.starryNight=(root,c)=>{
   const frame=document.createElement('iframe')
   frame.id='starry-frame';frame.title='梵高《星月夜》互动关卡'
   root.innerHTML='<div class="loading" role="status">正在铺开画纸…</div>'
   const notice=root.firstElementChild
   let closed=false,api
   const active=()=>!closed&&c.current()
   function failed(){
     if(!active()||api)return
     notice.innerHTML='<span>暂时无法打开画作</span><a href="#levels" class="secondary">返回选关</a>'
   }
   const limit=setTimeout(failed,15000)
   const host=frame.museum={
     media:StarryMedia,prefs,reduced:reduced(),failed,
     sound:enabled=>{
       prefs.quiet=!enabled
       if(enabled&&!prefs.volume)prefs.volume=45
       level();write('art:settings:v2',prefs)
     },
     saveProgress:data=>{
       const copy=structuredClone(data)
       putDraft(key,copy)
       const seen=copy.stage===3?'finished':copy.index||copy.pos?'started':''
       if(read(key+':state','')!==seen)write(key+':state',seen)
     },
     complete:()=>c.complete(false),
     reveal:async()=>{if(await c.complete(true)&&active())ArtStudio.gift(unit,host.paint)},
     collect:url=>active()&&collect({url,inkId:unit.inkId}),
     exhibit:url=>{if(active())Museum.hang(url)},
     paint:()=>{if(active()){run.airTool='starry';go('draw')}},
     leave:target=>{if(active())go(target==='home'?'home':'levels')},
     ready:instance=>{
       if(!active())return
       api=instance;frame.dataset.ready='true'
       clearTimeout(limit);notice.remove()
     }
   }
   ;(async()=>{
     const [html,draft]=await Promise.all([Museum.source('night'),getDraft(key)])
     if(!active())return
     host.draft=c.again?null:draft
     if(c.again)history.replaceState(null,'','#'+c.path)
     frame.srcdoc=MuseumSkin.dress('night',html)
     root.append(frame)
   })().catch(failed)
   return ()=>{
     closed=true;clearTimeout(limit)
     try{api?.close()}finally{api=null;frame.museum=null;frame.remove()}
   }
 }
})()
