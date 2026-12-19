// 仅开放已发布的画家。展示头像与允许生成评语是两件事。
;(()=>{
const artists=['vangogh']
function local({ids,stats:s}){
 if(ids.length!==1||!artists.includes(ids[0]))throw Error('这位画家暂未开放')
 const id=ids[0],{place,color,axis,second}=s
 return {
   lines:[{id,text:'我先看见了'+place+'的'+color+'。跟着你的笔尖，目光就'+axis+'走了。'}],
   notes:[{id,text:second?'把'+color+'和'+second+'放在一起，哪一种更像在发光？试试在旁边加几道短线。':'你画的线条有自己的节奏。如果用手指敲一敲，你会在哪儿停一下？'}]
 }
}
const api={artists,local}
if(typeof module!=='undefined'&&module.exports)module.exports=api
else window.MuseumVoices=api
})()
