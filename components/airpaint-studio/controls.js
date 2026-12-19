import {brushes} from './brushes.js'

// 笔刷按钮和画笔使用同一组 ID。头像载入失败时保留原图标。
export function setupBrushes(nav,select){
  const list=nav.querySelector('#brushList'),next=nav.querySelector('#moreBrushes')
  const portraits=JSON.parse(document.getElementById('portraits')?.textContent||'{}')
  for(const [id,spec] of Object.entries(brushes)){
    const b=document.createElement('button')
    b.id=id
    b.type='button'
    b.dataset.air=''
    b.setAttribute('aria-label',spec.name)
    b.innerHTML='<svg aria-hidden="true"><use href="#i-'+(spec.icon||'pen')+'"/></svg>'
    const src=portraits[id]||spec.avatar
    if(src){
      const img=new Image()
      img.alt=''
      img.draggable=false
      img.onload=()=>b.replaceChildren(img)
      img.src=src
    }
    b.onclick=()=>select(id)
    list.append(b)
  }
  function fit(){
    const space=nav.clientWidth-list.offsetLeft
    next.hidden=list.scrollWidth<=space+1
  }
  next.onclick=()=>{
    const wrap=list.scrollLeft+list.clientWidth>=list.scrollWidth-2
    list.scrollLeft=wrap?0:list.scrollLeft+list.clientWidth-12
  }
  new ResizeObserver(fit).observe(nav)
  return tool=>{
    for(const b of list.children){
      const active=tool===b.id
      b.setAttribute('aria-pressed',String(active))
      if(active&&!next.hidden)b.scrollIntoView({block:'nearest',inline:'nearest'})
    }
  }
}

export function setupTips(tip){
  let target,source
  function hide(){
    target=null
    source=null
    tip.hidden=true
  }
  function show(el,kind){
    if(!el)return hide()
    const text=el.dataset.tip||el.getAttribute('aria-label')||el.textContent.trim()
    if(!text)return hide()
    if(target===el&&source===kind&&tip.textContent===text)return
    target=el
    source=kind
    const parent=el.closest('dialog')||document.body
    if(tip.parentNode!==parent)parent.append(tip)
    tip.textContent=text
    tip.classList.toggle('pigment',!!el.dataset.color)
    tip.style.setProperty('--chip',el.dataset.color||'transparent')
    tip.hidden=false
    const r=el.getBoundingClientRect(), w=tip.offsetWidth, h=tip.offsetHeight
    const center=(r.left+r.right)/2
    const x=Math.max(8,Math.min(center-w/2,innerWidth-w-8))
    const below=r.top<h+16 || (r.top<innerHeight/2&&r.bottom+h+16<innerHeight)
    tip.classList.toggle('below',below)
    tip.style.left=x+'px'
    tip.style.top=(below?r.bottom+10:r.top-h-10)+'px'
    tip.style.setProperty('--arrow',Math.max(12,Math.min(w-12,center-x))+'px')
  }
  const control=node=>node?.closest?.('button,#snap,.size')
  document.addEventListener('pointerover',e=>{
    if(e.pointerType!=='touch'&&!e.buttons)show(control(e.target),'pointer')
  })
  document.addEventListener('pointerout',e=>{
    if(source==='pointer'&&control(e.relatedTarget)!==target)hide()
  })
  document.addEventListener('focusin',e=>{
    if(e.target.matches(':focus-visible'))show(control(e.target),'keyboard')
  })
  document.addEventListener('focusout',()=>{if(source==='keyboard')hide()})
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()})
  document.addEventListener('pointerdown',hide,true)
  document.addEventListener('scroll',hide,true)
  window.addEventListener('blur',hide)
  window.addEventListener('resize',hide)
  return {hide,hand(el){
    if(el)show(el,'hand')
    else if(source==='hand')hide()
  }}
}
