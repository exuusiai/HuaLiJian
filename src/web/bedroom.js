// 首页的标签和触摸轮廓使用 1536 × 1024 原图坐标。标题、图与链接相互独立。
;(() => {
const {catalog,esc}=Atelier
const places=[
 {"id":"journey","name":"鉴赏","to":"levels","spot":[302,521],"size":[182,93],"tilt":-4,"paint":"#ac4432","ink":"#fffbef","major":true,"area":"M36 796L60 483Q31 432 72 416Q113 397 136 458Q239 376 404 425Q442 367 480 404L469 547L521 560L540 597L624 586L650 788L574 802L545 795L195 819L177 870L116 864L133 777L92 768L83 806Z"},
 {"id":"paint","name":"创作","to":"draw","spot":[1031,609],"size":[177,91],"tilt":3,"paint":"#245f5b","ink":"#fffdf3","major":true,"area":"M873 612L897 568L943 331L1026 317L1050 248L1098 252L1090 311L1174 338L1162 506L1186 625L1146 639L1167 774L1119 774L1093 654L1080 742L1034 740L1026 643L958 635L907 760L864 749L911 632ZM779 754L770 651L786 642L775 546L819 548L827 592L844 561L880 576L854 651L873 661L854 754Z"},
 {"id":"book","name":"绘本","to":"book","spot":[665,835],"size":[140,78],"tilt":-3,"paint":"#fffaf1","ink":"#512e24","area":"M426 980L502 801Q615 757 716 799Q810 750 944 794L989 980L765 979Q717 1016 661 977Z"},
 {"id":"gallery","name":"展厅","to":"gallery","spot":[787,380],"size":[140,77],"tilt":2,"paint":"#fffaf1","ink":"#512e24","area":"M570 362L580 100L651 96L699 53L758 94L814 105L819 149L858 145L899 117L935 145L979 151L969 324L824 330L807 371Z"},
 {"id":"collection","name":"收藏","to":"brushes","spot":[1346,706],"size":[139,77],"tilt":3.5,"paint":"#fffaf1","ink":"#512e24","area":"M1174 879L1177 731L1231 692L1220 613L1262 610L1296 550L1418 548L1515 573L1520 625L1478 741L1466 850L1407 898Z"}
]
function badge(o,i){
 const [x,y]=o.spot,[w,h]=o.size
 const path=[
  'M11 23 Q27 13 49 14 L113 11 Q147 6 166 14 L169 25 L164 30 L171 33 L168 43 L172 47 L165 55 L167 64 L159 76 Q86 81 18 76 L12 69 L15 63 L8 61 L11 49 L6 45 L14 41 L9 37 L15 31Z',
  'M14 16 Q67 9 136 12 L162 15 L168 23 L164 28 L171 35 L169 44 L174 45 L166 62 L169 70 L159 76 Q100 78 59 77 L17 81 L13 72 L8 70 L12 61 L6 58 L13 47 L8 40 L14 31 L10 27Z'
 ][i%2]
 const bristle=`<svg viewBox="0 0 180 90" preserveAspectRatio="none" class="wash" aria-hidden="true"><g filter="url(#dry)" stroke-linecap="round" stroke-linejoin="round">
  <path d="${path}" fill="${o.paint}" stroke="${o.paint}" stroke-width="5"/>
  <path d="M11 24Q42 13 126 13M43 76L169 70M130 12L154 11 M7 56L25 51M19 80L77 77M151 34L174 31" stroke="${o.paint}" stroke-width="5.8" fill="none" opacity=".78"/>
  <path d="M20 19L59 14M52 12L129 8M33 82L95 80M92 78L152 78" stroke="${o.paint}" stroke-width="2" fill="none" opacity=".58"/>
  ${o.major?'':'<path d="M34 75Q87 68 145 73M64 76L139 75" stroke="#dfa43b" stroke-width="4.6" fill="none"/>'}
 </g></svg>`
 return `<a href="#${o.to}" aria-label="${o.name}" id="go-${o.id}" class="spot ${o.major?'major':'minor'}" data-id="${o.id}" style="--x:${100*x/1536}%;--y:${100*y/1024}%;--tilt:${o.tilt}deg;--ink:${o.ink};--w:${w};--h:${h};--rise:${i*.047}s">
  <span class="paper">${bristle}<span class="entry-name"><span>${o.name}</span></span></span>
 </a>`
}

function hotZone(o){
 return `<path id="hit-${o.id}" class="hit" data-id="${o.id}" d="${o.area}"/>`
}

function bedroom(root){
 root.innerHTML=`<section id="bedroom" aria-label="小小美术馆"> <div class="ambient" aria-hidden="true">
  <svg aria-hidden="true" width="100%" height="100%">
   <defs>
    <svg id="tile" width="512" height="320" viewBox="16 20 512 320" overflow="hidden">
     <image id="blank" width="1536" height="1024"/>
    </svg>
    <pattern id="texture" width="1024" height="640" patternUnits="userSpaceOnUse">
     <use href="#tile"/><use href="#tile" transform="translate(1024 0) scale(-1 1)"/>
     <use href="#tile" transform="translate(0 640) scale(1 -1)"/><use href="#tile" transform="translate(1024 640) scale(-1 -1)"/>
    </pattern>
   </defs>
   <rect width="100%" height="100%" fill="url(#texture)"/>
  </svg>

 </div>
 <div id="view">
  <div id="world">
   <div id="picture">
    <img id="room" src="${esc(catalog.cover)}" alt="画纸上的小卧室。左边的小床铺着蓝色星星被，床边有蘑菇灯，墙上挂着两幅画，窗前有画架和笔筒。地毯上摊着一本绘本，右边是绿色收藏箱。" width="1536" height="1024" draggable="false" fetchpriority="high">
   </div>
   <div class="logo"><div class="bloom"></div><svg viewBox="0 0 520 275" class="brand-art" aria-hidden="true">
 <defs>
  <filter id="hand" x="-18%" y="-20%" width="136%" height="140%" color-interpolation-filters="sRGB">
   <feTurbulence type="fractalNoise" baseFrequency=".45 .41" numOctaves="3" seed="11" result="grain"/>
   <feDisplacementMap in="SourceGraphic" in2="grain" scale="2.8" xChannelSelector="R" yChannelSelector="B"/>
  </filter>
  <filter id="dry" x="-13%" y="-30%" width="126%" height="160%" color-interpolation-filters="sRGB">
   <feTurbulence type="fractalNoise" baseFrequency=".41 .48" numOctaves="3" seed="7" result="rough"/>
   <feDisplacementMap in="SourceGraphic" in2="rough" scale="6.8" xChannelSelector="R" yChannelSelector="G" result="edge"/>
   <feColorMatrix in="rough" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 1 1 0 -.35" result="holes"/>
   <feComposite in="edge" in2="holes" operator="in"/>
  </filter>
 </defs>
 <g filter="url(#dry)" stroke-linecap="round" stroke-linejoin="round">
  <g transform="translate(255 59) rotate(-3)">
   <path d="M-44 -8L-41 37 M0 -9L-1 35 M40 -10L45 37" stroke="#316b62" fill="none" stroke-width="18"/>
   <path d="M-66 -10 Q-8 -47 0 -54 L66 -9Q16 -4 -66 -10Z" fill="#b34830" stroke="#b34830" stroke-width="10"/>
   <circle cx="0" cy="-28" r="9.4" fill="#ffdfa0"/>
   <path d="M-62 40Q-47 38 -3 39L65 37" stroke="#70412b" fill="none" stroke-width="12"/>
  </g>
  <path d="M145 68L120 71M163 42L140 28M348 39L366 21M358 66L391 65" stroke="#d39523" stroke-width="9" fill="none"/>
  <path d="M69 242 Q232 222 452 239Q343 240 311 243Q153 239 75 249" stroke="#d9982c" stroke-width="6.4" fill="#d9982c"/>
  <path d="M127 251Q225 240 360 247" stroke="#d9982c" stroke-width="4.5" fill="none"/>
 </g>
</svg>
<h1 aria-label="小小美术馆"><span>小</span><span>小</span><span>美</span><span>术</span><span>馆</span></h1></div>
   <svg id="objects" viewBox="0 0 1536 1024" preserveAspectRatio="none" aria-hidden="true">
    <defs>
     <filter id="haze" x="-45%" y="-55%" width="190%" height="210%"><feGaussianBlur stdDeviation="12"/></filter>
    </defs>
    <path id="halo" filter="url(#haze)"/>
    ${places.map(hotZone).join('')}
   </svg>
   
   <nav id="points" aria-label="卧室中的五个入口">
    ${places.map(badge).join('')}
   </nav>
  </div>
 </div>
</section>`
 const get=s=>root.querySelector(s)
 const home=get('#bedroom'),world=get('#world'),view=get('#view'),room=get('#room'),halo=get('#halo')
 const bound=(n,a,b)=>Math.min(b,Math.max(a,n)),px=n=>n.toFixed(3)+'px'
 const part=id=>get('#go-'+id), hit=id=>get('#hit-'+id)
 let basis=1
 function resize(){
 const W=home.clientWidth,H=home.clientHeight
 const w=Math.min(W,1.80*H),h=Math.min(H,w/1.245)
 const ratio=w/h,fit=bound(ratio,1.35,1.66)
 const width=Math.max(w,h*fit),height=Math.max(w/fit,h)
 const offX=(w-width)*.5,offY=(h-height)*.6
 basis=width/1536
 const label=bound(basis*(1+bound(1.01-basis,0,.65)*.62),Math.min(.602,w/798),2.3)
 Object.assign(view.style,{width:px(w),height:px(h)})
 Object.assign(world.style,{width:px(width),height:px(height),left:px(offX),top:px(offY)})
 home.style.setProperty('--one',px(basis))
 home.style.setProperty('--outer-height',px(height))
 home.style.setProperty('--outer-y',px(offY))
 home.style.setProperty('--outer-width',px(width))
 home.style.setProperty('--label',px(label))
 home.style.setProperty('--sign',px(basis*(.998-.078*bound((ratio-1.6)/.226,0,1))))
 home.style.setProperty('--brandLeft',px(width*.031-offX))
 home.style.setProperty('--brandTop',px(Math.max(height*.052-offY,height*.077)))
 home.classList.toggle('small',w<840)
 home.classList.toggle('compact',H>h+1)
 home.classList.toggle('broad',W>w+1)
 const widthExtra=(W-w)/2
 const x=widthExtra+w*.70
 const y=Math.max(32,h*.105+(H-h)/2)
 document.body.style.setProperty('--room-tools-x',px(x))
 document.body.style.setProperty('--room-tools-y',px(y))
 if(home.classList.contains('broad')||home.classList.contains('compact')){
   const block=get('#blank')
   if(!block.hasAttribute('href'))block.setAttribute('href',room.src)
   get('#texture').setAttribute('patternTransform','scale('+width/1536+' '+height/1024+')')
 }
}

 function mark(name){
   for(const {id} of places)part(id).classList.toggle('over',name===id)
   if(name)halo.setAttribute('d',hit(name).getAttribute('d'))
   halo.classList.toggle('on',!!name)
 }
 for(const {id} of places){
   const path=hit(id),link=part(id)
   path.onclick=()=>link.click()
   for(const node of [path,link]){
     node.onpointerenter=()=>mark(id)
     node.onpointerleave=()=>mark('')
     node.onpointerdown=()=>link.classList.add('down')
     node.onlostpointercapture=node.onpointercancel=node.onpointerup=()=>link.classList.remove('down')
   }
   link.onfocus=()=>mark(id)
   link.onblur=()=>mark('')
 }
 const adjacent={journey:['gallery','paint','book','collection'],paint:['gallery','collection','book','journey'],book:['gallery','collection','journey','journey'],gallery:['journey','paint','book','journey'],collection:['paint','journey','book','paint']}
 const key=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return
   if(e.key.toLowerCase()==='f'&&!e.repeat)getFull()?.click()
   const i=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key)
   if(i<0||e.target.closest('#top'))return
   e.preventDefault()
   part(adjacent[e.target.dataset?.id]?.[i]||'journey').focus({preventScroll:true})
 }
 function getFull(){return document.querySelector('#full')}
 const clear=()=>home.querySelectorAll('.down').forEach(n=>n.classList.remove('down'))
 const observer=new ResizeObserver(resize)
 observer.observe(home)
 resize()
 window.addEventListener('keydown',key)
 window.addEventListener('pointerup',clear)
 return ()=>{
   observer.disconnect()
   window.removeEventListener('keydown',key)
   window.removeEventListener('pointerup',clear)
   document.body.style.removeProperty('--room-tools-x')
   document.body.style.removeProperty('--room-tools-y')
 }
}
window.mountBedroom=bedroom
})()
