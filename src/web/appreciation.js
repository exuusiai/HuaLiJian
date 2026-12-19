// 关卡封面与收藏的代表作共用素材。具体的鉴赏交互由各单元注册。
window.studyPicture=(art,thumb=false)=>Atelier.asset((thumb&&art.thumbnail)||art.src,'<span class="art-slot">'+Atelier.esc(art.title)+'</span>')
