// 直接调用展厅自身的写入、布局、取画和再创作流程。只自动放入空框。
  const museumHost=window.frameElement?.museum
  if(museumHost){
    function focusWork(piece){
      if(!piece||n||m.aborted)return
      if(w)delete w.face.dataset.active
      c.hidden=s.hidden=true;delete e.dataset.near;w=T=k=null;S=x=0
      _=(piece.base-(r.portrait?-.087:piece.sign>0?.024:-.003))/(r.portrait?2:1)
      R();F();L()
      museumHost.rememberSlot(piece.index)
    }
    const gallery=window.museumGallery={
      current:null,
      edit:flag=>museumHost.edit(flag),
      async hang(url){
        await ee.ready
        if(m.aborted||n)return false
        const image=await (await fetch(url)).blob()
        // 同一张原画只占一个画框。以实际内容判断，换画或取下后可再次挂上。
        for(const piece of i.filter(item=>item.face.hasAttribute('data-user'))){
          const other=await (await fetch(piece.img.src)).blob().catch(()=>null)
          if(other?.size!==image.size)continue
          const before=new Uint8Array(await other.arrayBuffer())
          const after=new Uint8Array(await image.arrayBuffer())
          if(before.every((v,k)=>v===after[k])){
            focusWork(piece);N('这幅画已经在这里了')
            return true
          }
        }
        const empty=i.find(item=>item.kind==='empty')
        if(!empty)throw Error('full')
        const piece=await ee.commit(empty,image,false)
        focusWork(piece)
        N('挂好啦！点这幅画，还能继续创作。',3200)
        return true
      },
      showMine(){
        const mine=i.filter(item=>item.face.hasAttribute('data-user')&&item.kind==='art')
        if(!mine.length)return N('还没有挂画，点空画框就能挂上第一幅。')
        const active=mine.findIndex(item=>item.index===museumHost.lastSlot)
        const next=mine[(active+1)%mine.length]
        focusWork(next)
        N('我的画  '+(mine.indexOf(next)+1)+' / '+mine.length,1500)
      },
      close(){p.abort();ee.destroy();cancelAnimationFrame(D);clearTimeout(O)}
    }
    ee.ready.then(()=>{
      if(m.aborted)return
      const last=i[museumHost.lastSlot]
      if(last?.kind==='art'&&last.face.hasAttribute('data-user'))focusWork(last)
      museumHost.ready(gallery)
    })
  }
