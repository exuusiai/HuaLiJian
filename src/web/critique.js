// 只从画布读取颜色、位置与覆盖范围。演示语句是角色化模拟，未调用外部服务。
;(() => {
const {catalog,esc,icon,btn,portrait,run,go,collect,download,ding,reduced,notify}=Atelier
const colors=['黑','红','黄','蓝','绿','紫','粉','橙','灰']
const values=[[37,39,42],[215,69,50],[246,190,35],[39,84,171],[56,132,101],[129,89,175],[234,129,154],[232,123,50],[163,163,163]]
function hue(r,g,b){
 let k=0,min=Infinity
 values.forEach(([a,c,d],i)=>{let dist=(r-a)**2+(g-c)**2+(b-d)**2;if(dist<min){min=dist;k=i}})
 return colors[k]+'色'
}
function measure(image,base){
 const {data,width:w,height:h}=image,counts=new Map()
 let n=0,x=0,y=0,x1=w,x2=0,y1=h,y2=0,bright=0,sx=0,sy=0
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const p=(i+w*j)*4,r=data[p],g=data[p+1],b=data[p+2]
   if(data[p+3]===0||Math.min(r,g,b)>246||base&&base[p]===r&&base[p+1]===g&&base[p+2]===b)continue
   if(r>200&&g>153&&b<110){bright++;sx+=i;sy+=j}
   n++;x+=i;y+=j;x1=Math.min(x1,i);x2=Math.max(x2,i);y1=Math.min(y1,j);y2=Math.max(y2,j)
   if(n%11===1){const k=hue(r,g,b);counts.set(k,1+(counts.get(k)||0))}
 }
 const pair=[...counts].sort((a,b)=>b[1]-a[1]).map(a=>a[0])
 const place=!n?'画里':x/n<w*.37?'左边':x/n>w*.63?'右边':y/n<h*.35?'上面':y/n>h*.65?'下面':'中间'
 const yellow=bright&&bright/n<.6?(sx/bright<w*.37?"左边":sx/bright>w*.63?"右边":sy/bright<h*.35?"上面":sy/bright>h*.65?"下面":"中间"):""
 return {yellow,color:pair[0]||'浅色',second:pair[1]||'',place,space:n/(w*h),axis:(x2-x1)>(y2-y1)*1.25?'横着':(y2-y1)>(x2-x1)*1.25?'竖着':'向四周', count:n}
}
function guide({artistId,stats:s,tool}){
 if(!s.count)return '现在有了一块空地，你想让哪种颜色先住进来？'
 if(tool==='erase')return '擦掉了一点。现在的空白，让你更注意哪里？'
 if(s.turn%4===2)return '我注意到'+s.place+'的颜色。换个远一点的位置再点一笔，会怎样？'
 if(s.turn%4===3&&s.second)return s.color+'和'+s.second+'碰面了。你想让谁更抢眼？'
 if(s.turn%4===0)return s.space<.1?'留了这么多空白，刚才那一笔看起来特别清楚。':'把画拿远一点看，哪块颜色先跳了出来？'
 const a=catalog.artists[artistId]
 return '我先看见了'+s.color+'。从'+a.focus+'来看，你还想怎么画？'
}
const {local}=MuseumVoices
function review(root,c){
 const item=c.result,{ids,url,back}=item,single=!!(item.lesson&&!item.group)
 const controller=new AbortController()
 let data=local(item),timer,index=0,paused=false,started=false
 const q=s=>root.querySelector(s)
 root.innerHTML=`<section class="review">
 <div class="exhibit"><div class="print"><img src="${esc(url)}" alt="刚完成的作品"></div>
 <div class="actions"><button class="primary" id="keep">${icon('book')}收进绘本</button>${btn('save','下载作品','id="download"')}</div>
 <div class="actions"><button class="secondary" id="hang">${icon('frame')}挂到展厅</button></div>
 <div class="actions"><a class="textbtn" href="#${esc(back)}">${back==='gallery'?icon('frame')+'回到展厅':icon('brush')+'继续修改'}</a> <a class="textbtn" href="#book/mine">打开绘本 ${icon('next')}</a></div>
 ${single?'<button class="secondary" id="send">邀请评审团一起看</button>':''}
 ${item.next?'<a class="textbtn" href="#levels/'+esc(item.next)+'">去下一关 '+icon('next')+'</a>':''}
 </div>
 <div class="panel"><div class="row"><h2>${ids.length>1?'艺术家们聊起了你的画':'听听艺术家怎么说'}</h2>
 <div class="actions">${btn('pause','暂停','id="pause"')}<button id="all" class="textbtn">看全部</button></div></div>
 <small id="source">本地模拟 · 从不同角度看一幅画</small>
 <div id="lines" aria-live="polite"></div><section id="notes" hidden><h3>给你的留言</h3><div></div><button id="repeat" class="textbtn">${icon('again')}再看一次</button></section>
 </div></section>`
 q('#keep').onclick=async e=>{const b=e.currentTarget;b.disabled=true;if(await collect(item)){b.innerHTML=icon('check')+'已收录'}else b.disabled=false}
 q('#download').onclick=()=>download(url)
 q('#hang').onclick=()=>Museum.hang(item.url)
 if(single)q('#send').onclick=()=>{run.carry=item;go('jury/send')}
 function message({id,text},note){
   return `<article class="line ${note?'note':''}">${portrait(id,'review')}<div><strong>${esc(catalog.artists[id].name)}</strong><p>${esc(text)}</p></div></article>`
 }
 function play(all=false){
   clearTimeout(timer);started=true
   if(!c.current())return
   if(index<data.lines.length){
     do{q('#lines').insertAdjacentHTML('beforeend',message(data.lines[index++],false))}while(all&&index<data.lines.length)
     if(!all){ding([495+index*36]);timer=setTimeout(()=>play(),2350);return}
   }
   q('#pause').hidden=q('#all').hidden=true
   q('#notes div').innerHTML=data.notes.map(n=>message(n,true)).join('')
   q('#notes').hidden=false
 }
 function pause(){
   paused=!paused;clearTimeout(timer)
   q('#pause').innerHTML=icon(paused?'play':'pause')
   q('#pause').title=paused?'继续':'暂停';q('#pause').setAttribute('aria-label',q('#pause').title)
   if(!paused)play()
 }
 q('#all').onclick=()=>play(true)
 q('#pause').onclick=pause
 q('#repeat').onclick=()=>{
   paused=true;index=0;q('#lines').replaceChildren();q('#notes').hidden=true
   q('#pause').hidden=q('#all').hidden=false
   q('.panel').scrollTop=0;pause()
 }
 async function begin(){
   if(ArtProviders.review){
     timer=setTimeout(()=>{if(!paused)play(reduced())},4500)
     try{
       const res=await ArtProviders.review({...item,signal:controller.signal})
       if(!c.current()||started)return
       if(res.lines.length&&[...res.lines,...res.notes].every(m=>ids.includes(m.id)&&typeof m.text==='string')&&ids.every(k=>res.notes.some(n=>n.id===k))){
         data=res;q('#source').textContent=res.source==='local'?'本机模拟评审 · 从不同角度看一幅画':'艺术家模拟评审'
       }
     }catch{}
   }
   if(!started&&!paused)play(reduced())
 }
 begin()
 return ()=>{clearTimeout(timer);controller.abort()}
}
window.ArtCritique={measure,guide,review,local}
})()
