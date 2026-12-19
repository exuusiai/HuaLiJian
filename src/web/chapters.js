// 明天添加新的关卡组件，在这里登记；内容、美术和音频路径填 catalog.js。
// 签名 (root, context) => 清理函数。组件卸载时释放定时器和监听器。
// 示例  ArtViews.activities.light = (root,c) => { ...; button.onclick=()=>c.onPass({guide:'...'}) }
window.ArtViews ??= {activities:{}, exercises:{}, rewards:{}}
// 自选扩展。默认全部在本地运行。可按笔墨 ID 增加笔刷和转换器。
// brushes[id]({ctx,start,point,last,size,color,base}) 同步绘制。
// transforms[id](canvas) 同步在副本上画效果，原图保持不变。
// guide({artistId,stats,tool}) 返回一句话，可异步。
// review({ids,stats,url,signal}) 返回 {lines:[{id,text}],notes:[{id,text}]}，可异步。
window.ArtProviders ??= {brushes:{},transforms:{}}
