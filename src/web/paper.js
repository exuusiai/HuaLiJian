// 首页图标、标题笔迹与空白纸面，供主程序及三个组件使用。只引用已确认的卧室原图。
;(()=>{
const {catalog,esc}=Atelier
const palette=['#ac4432','#245f5b','#345d72','#633b2c']
function title(name){
 const colors=Array.from(name,(ch,i)=>`<span style="--c:${palette[i%4]}">${esc(ch)}</span>`).join('')
 return `<h1 class="brush-title" aria-label="${esc(name)}">${colors}</h1>`
}
const house=`<svg viewBox="-113 -63 226 123" class="museum-roof" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round" transform="rotate(-3)" filter="url(#dry-brush)">
   <path d="M-44 -8L-41 37 M0 -9L-1 35 M40 -10L45 37" stroke="#316b62" fill="none" stroke-width="18"/>
   <path d="M-66 -10 Q-8 -47 0 -54 L66 -9Q16 -4 -66 -10Z" fill="#b34830" stroke="#b34830" stroke-width="10"/>
   <circle cx="0" cy="-28" r="9.4" fill="#ffdfa0"/>
   <path d="M-62 40Q-47 38 -3 39L65 37" stroke="#70412b" fill="none" stroke-width="12"/>
   <path d="M-85 10l-20 4m24-37-16-15M77-24l17-16m-8 45 20 4" stroke="#d39523" stroke-width="8" fill="none"/>
 </g></svg>`
function heading(name){
 return `<div class="module-heading"><a class="module-home" href="#home" aria-label="回卧室" title="回卧室">${house}</a>${title(name)}</div>`
}
const defs=`<svg class="brush-defs" width="0" height="0" aria-hidden="true"><defs>
  <filter id="dry-brush" x="-12%" y="-25%" width="124%" height="150%" color-interpolation-filters="sRGB">
   <feTurbulence type="fractalNoise" baseFrequency=".42 .48" numOctaves="3" seed="7" result="rough"/>
   <feDisplacementMap in="SourceGraphic" in2="rough" scale="3.1" xChannelSelector="R" yChannelSelector="G" result="edge"/>
   <feColorMatrix in="rough" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 1 1 0 -.25" result="holes"/>
   <feComposite in="edge" in2="holes" operator="in"/>
  </filter>
 </defs></svg>`
const stock=`<svg id="paper-stock" aria-hidden="true" width="100%" height="100%">
 <defs>
  <svg id="stock-tile" width="512" height="320" viewBox="16 20 512 320" overflow="hidden">
    <image id="stock-source" width="1536" height="1024"/>
  </svg>
  <pattern id="stock-fiber" width="1024" height="640" patternUnits="userSpaceOnUse" patternTransform="scale(.87)">
   <use href="#stock-tile"/><use href="#stock-tile" transform="translate(1024 0) scale(-1 1)"/>
   <use href="#stock-tile" transform="translate(0 640) scale(1 -1)"/><use href="#stock-tile" transform="translate(1024 640) scale(-1 -1)"/>
  </pattern>
 </defs>
 <rect width="100%" height="100%" fill="url(#stock-fiber)"/>
</svg>`
document.body.insertAdjacentHTML('afterbegin',defs+stock)
document.getElementById('stock-source').setAttribute('href',catalog.cover)
function dress(name,html){
 const sheet=document.querySelector('#museum-skin')?.outerHTML||'<link rel="stylesheet" href="paper.css">'
 return html.replace('<html ',()=>'<html data-room="'+name+'" ')
   .replace('</head>',()=>sheet+'</head>')
   .replace(/<body[^>]*>/,tag=>tag+defs)
}
window.MuseumSkin={title,heading,dress}
})()
