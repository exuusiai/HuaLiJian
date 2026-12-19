import {renderStarry} from './starry.js'

// 键名唯一，供选择、历史回放及离线头像绑定使用。avatar 为相对于 index.html 的本地路径。
export const brushes={
  pen:{name:'普通画笔',icon:'pen',avatar:'',size:18},
  starry:{name:'特殊笔刷',icon:'starry',avatar:'',size:42,render:renderStarry}
}

// 纹理笔刷共用临时画布，松手后再把整笔写到作品上。
export function createPreview(paper,overlay){
  let layer,frame
  return {
    draw(stroke,w,h){
      if(frame!=null)return
      frame=requestAnimationFrame(()=>{
        frame=null
        if(!layer){
          layer=document.createElement('canvas')
          layer.style.pointerEvents='none'
          layer.setAttribute('aria-hidden','true')
        }
        if(!layer.isConnected)paper.after(layer)
        if(layer.width!==overlay.width||layer.height!==overlay.height){
          layer.width=overlay.width
          layer.height=overlay.height
        }
        const ctx=layer.getContext('2d')
        ctx.setTransform(layer.width/w,0,0,layer.height/h,0,0)
        ctx.clearRect(0,0,w,h)
        brushes[stroke.tool].render(ctx,stroke,w,h)
      })
    },
    clear(){
      if(frame!=null)cancelAnimationFrame(frame)
      frame=null
      layer?.remove()
    }
  }
}
