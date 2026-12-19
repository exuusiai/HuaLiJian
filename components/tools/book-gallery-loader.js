import {gunzipSync} from 'fflate'
// 只解包本地构建时写入的脚本和样式，不依赖网络。画室模型等到调用摄像头时才组装。
const loader = document.currentScript
const read = id => document.getElementById(id)
function unpack(encoded) {
  const binary = atob(encoded), bytes = new Uint8Array(binary.length)
  for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i)
  return JSON.parse(new TextDecoder().decode(gunzipSync(bytes)))
}
const vision=read('offlineVision')
if(vision){
  vision.source=()=>{
    const pieces=unpack(read('workerCode').textContent), weights=JSON.parse(vision.textContent)
    return pieces.map((part,i)=>part+(weights[i]||'')).join('')
  }
}
const payload=read('codePack')
const [parts,template]=unpack(payload.textContent)
if(template){
  const data=read('bookData'),images=JSON.parse(data.textContent)
  read('bookShell').textContent=JSON.stringify(template.shell)
  data.textContent=template.gaps.map((gap,i)=>gap+(images[i]||'')).join('')
}
document.body.hidden=false
for(const [i,[tag,text]] of parts.entries()){
  const el=document.createElement(tag)
  if(read('bookShell'))el.dataset.bookCode=i
  el.textContent=text
  if(tag==='style')document.head.appendChild(el)
  else document.body.appendChild(el)
}
payload.remove()
loader.remove()
