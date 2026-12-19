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
const parts=unpack(payload.textContent)
document.body.hidden=false
for(const [tag,text] of parts){
  const el=document.createElement(tag)
  el.textContent=text
  if(tag==='style')document.head.appendChild(el)
  else document.body.appendChild(el)
}
payload.remove()
loader.remove()
