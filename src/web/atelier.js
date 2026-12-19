// Shared UI, sound and the original local draft / album database. No remote calls.
;(() => {
const $=s=>document.querySelector(s), catalog=window.ArtCatalog
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
const glyph={
  back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',down:'m6 9 6 6 6-6',
  home:'m2 11 10-9 10 9M5 10v11h5v-7h4v7h5V10',exit:'M10 4H4v16h6M9 12h13m-5-5 5 5-5 5',
  settings:'M10 2h4l.8 3 2 .9 2.9-1 2 3.4-2.2 2.2v3l2.2 2.2-2 3.4-2.9-1-2 .9-.8 3h-4l-.8-3-2-.9-2.9 1-2-3.4 2.2-2.2v-3L2.3 8.3l2-3.4 2.9 1 2-.9z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  sound:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8m3-11q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6m0-6-6 6',
  close:'M5 5l14 14M5 19 19 5', check:'M4 12l5 5L20 6',again:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  frame:'M2 4h20v16H2zM2 17l6-6 5 4 3-3 6 5M17 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
  palette:'M12 2C6 2 2 6 2 12s5 10 10 10 0-5 4-6 6 0 6-5-5-9-10-9z M7 10h.3M11 6.8h.3M16 8h.3M6.8 14.5h.3',
  brush:'M8 15Q7 10 20 3q2 0 1 2Q14 17 10 17M6 15q-2 1-2 4l-2 2q9 1 8-4-1-3-4-2z',
  pen:'M4 16 17 3l4 4L8 20l-6 2zM13 7l4 4M5 15l4 4',
  dots:'M4 7h.5M12 6h.5M20 7h.5M7 14h.5M15 14h.5M10 20h.5',
  erase:'M3 14 15 2l7 7-12 12H8zM7 10l7 7M10 21h12',
  undo:'M8 5 3 10l5 5M3 10h11q7 0 6 9',redo:'m16 5 5 5-5 5m5-5H10q-7 0-6 9',
  save:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',add:'M12 4v16M4 12h16',
  star:'M10 4q1 8 8 9-7 0-8 9-1-8-8-9 7-1 8-9M19 1v6m-3-3h6',
  group:'M10 10a3.5 3.5 0 1 1 0-7 3.5 3.5 0 1 1 0 7M3 21v-2q0-6 7-6t7 6v2M16 4q6 3 1 6M19 14q4 1 3 7',
  compare:'M12 2v20M9 5H3v14h6m6 0h6V5h-6',
  lock:'M5 11h14v10H5zM8 11V7a4 4 0 1 1 8 0v4M12 15v2',
  expand:'M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4',pause:'M8 5v14M16 5v14',play:'M6 4v16l13-8z',
  leaf:'M3 21Q7 9 17 7M6 15Q4 4 21 3q-1 17-14 14'
}
function icon(n){return `<svg aria-hidden="true" class="icon ico-${n}" viewBox="0 0 24 24"><path d="${glyph[n]||glyph.star}"/></svg>`}
const btn=(n,label,extra='')=>`<button class="round" title="${label}" aria-label="${label}" ${extra}>${icon(n)}</button>`
function asset(url,fallback){
  return url?`<img class="replace" src="${esc(url)}" alt="">${fallback}`:fallback
}
document.addEventListener('error',e=>{if(e.target.matches?.('.replace'))e.target.remove()},true)
function portrait(id,mode='default'){
  const a=catalog.artists[id]
  return `<span class="portrait" aria-hidden="true">${asset(ArtExtensions.avatarFor(a||{},mode),'<i>'+esc(a?.name?.[0])+'</i>')}</span>`
}
function ink(id){return `<span class="inkmark">${asset(catalog.inks[id]?.icon,icon(catalog.inks[id]?.symbol||'brush'))}</span>`}
let timer
function notify(msg){const n=$('#notice');clearTimeout(timer);n.hidden=false;n.textContent=msg;timer=setTimeout(()=>n.hidden=true,3000)}
const cache=new Map()
function read(k,fallback=null){
  if(cache.has(k))return cache.get(k)
  try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}
}
function write(k,v){
  try{localStorage.setItem(k,JSON.stringify(v));cache.delete(k)}
  catch{cache.set(k,v); notify('当前只能临时保存，请下载喜欢的画。')}
}
const prefs=read('art:settings:v2',{volume:45,quiet:false,slow:false})
const reduced=()=>prefs.slow||matchMedia('(prefers-reduced-motion: reduce)').matches
let audio,master,song
function level(){
  const v=prefs.quiet?0:prefs.volume/100
  if(master)master.gain.value=v*.15
  if(song)song.volume=v*.55
  const b=$('#sound')
  if(b){b.innerHTML=icon(v?'sound':'mute');b.setAttribute('aria-label',v?'静音':'开启声音');b.title=b.getAttribute('aria-label')}
  document.body.classList.toggle('still',!!prefs.slow)
}
function ding(notes=[659],delay=.085){
  try{
    if(!audio){audio=new AudioContext();master=audio.createGain();master.connect(audio.destination);level()}
    if(audio.state==='suspended')audio.resume().catch(()=>{})
    if(song?.paused)song.play().catch(()=>{})
    if(prefs.quiet||!prefs.volume)return
    notes.forEach((hz,i)=>{
      const osc=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*delay
      osc.frequency.value=hz
      osc.connect(g);g.connect(master)
      g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.43,t+.017)
      g.gain.exponentialRampToValueAtTime(.001,t+.46);osc.start(t);osc.stop(t+.5)
    })
  }catch{}
}
function music(url){
  if(song){song.pause();song=null}
  if(!url)return
  song=new Audio(url);song.loop=true;level()
  song.play().catch(()=>{})
}
function modal(title,content,setup,wide=false){
  const pop=$('#popup')
  pop.className=wide?'wide':''
  pop.innerHTML=`<div class="dialogHead"><h2 id="popupTitle">${esc(title)}</h2>${btn('close','关闭','data-close')}</div>${content}`
  pop.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>pop.close())
  pop.onclick=e=>{if(e.target===pop){
    const r=pop.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pop.close()
  }}
  if(!pop.open)pop.showModal()
  setup?.(pop,()=>pop.close())
}
function settings(){
  modal('设置',`<label class="setting" for="volume">音量 <output id="number">${prefs.quiet?0:prefs.volume}%</output></label>
  <input type="range" id="volume" min="0" max="100" value="${prefs.quiet?0:prefs.volume}">
  <label class="setting">减少动画 <input id="slow" type="checkbox" ${prefs.slow?'checked':''}></label>
  <p class="hint">调整翻页、领奖动效和评审的显示速度。</p>
  <button class="primary full" data-close>完成</button>`,()=>{
    const save=()=>{level();write('art:settings:v2',prefs)}
    $('#volume').oninput=e=>{prefs.volume=+e.target.value;prefs.quiet=false;$('#number').value=prefs.volume+'%';save()}
    $('#volume').onchange=()=>ding([523,659])
    $('#slow').onchange=e=>{prefs.slow=e.target.checked;save()}
  })
}
function mute(){prefs.quiet=!(prefs.quiet||prefs.volume===0);if(!prefs.volume)prefs.volume=45;write('art:settings:v2',prefs);level();ding()}
let db
function access(table,mode,fn){
  if(!db)db=new Promise((resolve,reject)=>{
    const req=indexedDB.open('art-studio-local',1)
    req.onupgradeneeded=()=>{req.result.createObjectStore('draft');req.result.createObjectStore('pages')}
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
  })
  return db.then(d=>new Promise((res,rej)=>{
    const tx=d.transaction(table,mode),request=fn(tx.objectStore(table))
    tx.oncomplete=()=>res(request?.result);tx.onabort=()=>rej(tx.error)
  }))
}
const drafts=new Map()
async function getDraft(k){if(drafts.has(k))return drafts.get(k);return access('draft','readonly',s=>s.get(k)).catch(()=>null)}
async function putDraft(k,v){
  drafts.set(k,v)
  try{await access('draft','readwrite',s=>v==null?s.delete(k):s.put(v,k));if(drafts.get(k)===v)drafts.delete(k);return true}
  catch{notify('草稿仅在当前页面保留，请下载作品。');return false}
}
const pages=async()=>(await access('pages','readonly',s=>s.getAll())).sort((a,b)=>b.time-a.time)
async function collect(data){
  if(!data?.url)return
  try{
    const existed=await access('pages','readwrite',s=>{
      const list=s.getAll()
      list.onsuccess=()=>{if(!list.result.some(p=>p.url===data.url)){
        const time=Math.max(Date.now(),1+Math.max(0,...list.result.map(p=>p.time)))
        s.add({time,url:data.url,original:data.original,inkId:data.inkId},time)
      }}
      return list
    })
    notify(existed.some(p=>p.url===data.url)?'这幅画已经在绘本里了':'已收录到我的绘本')
    ding([523,659,784]);return true
  }catch{notify('没有成功收录，请先下载作品。');return false}
}
function download(url){const a=document.createElement('a');a.href=url;a.download='小小美术馆-'+Date.now()+'.png';a.click()}
// 画廊用子文档拥有的短地址，退出展厅后可随该文档一起释放。
function imageURL(src,owner=window){
 if(!src?.startsWith('data:'))return src
 const i=src.indexOf(','),body=src.slice(i+1)
 const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(body):Uint8Array.from(atob(body),c=>c.charCodeAt(0))
 return owner.URL.createObjectURL(new Blob([bytes],{type:src.slice(5,src.indexOf(';'))}))
}
function loadImage(src){const img=new Image();img.src=src;return img.decode().then(()=>img)}
function go(hash){
  if(location.hash==='#'+hash)window.dispatchEvent(new Event('hashchange'))
  else location.hash=hash
}
window.Atelier={$,catalog,esc,icon,btn,portrait,ink,asset,read,write,prefs,reduced,level,ding,music,notify,modal,settings,mute,access,getDraft,putDraft,pages,collect,download,loadImage,imageURL,go,
 run:{jury:read('art:jury',[]), review:null, import:null, carry:null, selectedTool:null}, id:()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10)}
})()
