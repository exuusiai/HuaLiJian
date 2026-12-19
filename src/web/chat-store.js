// 在浏览器及 Node 中共用有限的记忆选项。永远不把自由文本写入长期偏好。
;(() => {
  const colors = { 红色:'#c93626', 黄色:'#ffcf32', 蓝色:'#2154b0', 绿色:'#2c8466',
    紫色:'#7944ab', 橙色:'#e37a20', 粉色:'#ed96ba', 黑色:'#202120', 白色:'#fffefa' }
  const topics = ['动物','植物','建筑','人物','风景','抽象画']
  const stages = { standalone: '独立聊天', appreciation: '鉴赏关', reward: '解锁奖励', design: '设计关' }
  const lifetime = 90 * 86400000
  const ttl = 30 * 60000
  function preferences(value) {
    const result = {}
    if (typeof value?.color === 'string' && Object.hasOwn(colors, value.color)) result.color = value.color
    if (topics.includes(value?.topic)) result.topic = value.topic
    return result
  }
  function history(list) {
    if (!Array.isArray(list)) return []
    return list.filter(t => typeof t?.q === 'string' && typeof t.a === 'string')
      .slice(-12).map(t => ({ q:t.q.slice(0,160), a:t.a.slice(0,160), source:t.source === 'model' ? 'model' : 'local' }))
  }
  function storageFor(key) {
    try { return globalThis[key] } catch { return null }
  }
  function open({ profileId, artistId, local = storageFor('localStorage'),
    session = storageFor('sessionStorage'), now = Date.now }) {
    if (!profileId || !artistId) throw Error('需要档案与艺术家编号')
    const prefix = 'artchat.v1:' + encodeURIComponent(profileId) + ':' + encodeURIComponent(artistId)
    const long = prefix + ':choice', short = prefix + ':turns'
    let cache = null
    function read(store,key) {
      if (!store) return null
      try {
        const item = JSON.parse(store.getItem(key))
        if (Number.isFinite(item?.expires) && item.expires > now()) return item.data
        store.removeItem(key)
      } catch { /* 不可读的记录不参与聊天 */ }
      return null
    }
    function save(store,key,data,duration) {
      if (!store) return false
      try {
        if (data === null) store.removeItem(key)
        else store.setItem(key,JSON.stringify({ expires:now()+duration, data }))
        return true
      } catch { return false }
    }
    function recent() {
      return history(session ? read(session,short) : cache?.expires > now() ? cache.data : [])
    }
    function write(list) {
      cache = { expires: now()+ttl, data:history(list) }
      if (!save(session,short,list.length ? cache.data : null,ttl)) session = null
    }
    return {
      recent, add(turn) { write([...recent(),turn]) }, clear() { write([]) },
      get() { return preferences(read(local,long)) },
      remember(v) {
        const data = preferences(v)
        return save(local,long,Object.keys(data).length ? data : null,lifetime)
      },
      forget() { write([]); return save(local,long,null,lifetime) },
    }
  }

  function privateText(q) {
    return /手机号|家庭住址|身份证|微信号|我的学校|我家住|我的名字|我叫|(?:\d[\s-]*){7}|[\w.-]+@[\w.-]+\.\w+/.test(q)
  }

  // 过滤旧轮次或模型偶发的角色说明，界面的 AI 标记由组件统一显示。
  function voice(text,artistId,question='') {
    if (artistId !== 'mondrian') return text
    text = text.replace(/(?:我是|我扮演的是|我扮演着?)(?:皮特·)?蒙德里安(?:的角色|这个角色)/g,'我是蒙德里安')
      .replace(/(?:可以介绍|我能告诉你|我只能说)(?:核实过的内容|这些事实|确定的事)[：:]/g,'')
      .replace(/(?:换作|如果是|要是|假如是)蒙德里安[^，。！？]{0,18}，(?=我)/g,'')
      .replace(/(^|[，。！？：])(?:他|(?:皮特·)?蒙德里安)(?=早年|曾经|以前|最初|出生于|画过|探索过|喜欢用|的作品|的画里)/gu,'$1我')
    const aside = /(?:\bAI\b|人工智能|语言模型|智能助手|模拟讲解员|冒称|冒充|本人|扮演|角色|虚拟画家|(?:模拟|模仿|虚拟|数字分身).{0,10}蒙德里安|蒙德里安的(?:AI|虚拟|数字|模拟)|(?:并非|不是真正的|不是|并不是|而非).{0,9}(?:蒙德里安|真正的画家))/i
    if (!aside.test(text)) return text
    const kept = text.split(/(?<=[，,。！？!？；;])/u).filter(part => !aside.test(part))
      .join('').replace(/^[，,、\s]+|[，,、\s]+$/gu,'').replace(/^(?:但是|不过|但)(?=我)/u,'')
    if(kept.length<=4)return '我是皮特·蒙德里安。我画过树，后来又迷上了线和色块。'
    const intro = /你是谁|你叫什么|自我介绍|介绍.{0,5}(自己|你)|你是.{0,6}蒙德里安/.test(question)
    return intro && !/我是(?:皮特·)?蒙德里安/.test(kept) ? '我是皮特·蒙德里安。'+kept : kept
  }
  // 离线演示词库，只按话题和有限的前文匹配，不模拟已经看到画作。
  function reply(q, stage, memory, turns) {
    const last = turns.at(-1)
    const said = [...turns].reverse().find(t => /我.*喜欢/.test(t.q))
    const colorIn = text => Object.keys(colors).find(c => text.includes(c))
    const color = colorIn(q) || colorIn(said?.q || '') || memory.color
    const topic = topics.find(t => q.includes(t)) || memory.topic
    if (privateText(q)) return '不用告诉我真实姓名或联系方式。我们可以只聊颜色和形状。'
    if (/记得|我喜欢什么|我的偏好|记住/.test(q)) {
      const prefs = [memory.color,memory.topic].filter(Boolean)
      if (prefs.length) return '你选过的绘画偏好是' + prefs.join('和') + '。要从这里开始吗？'
      if (color) return '刚才聊到了' + color + '。想下次还记得，可以点「记忆」选好再保存。'
      return '还没有保存偏好。点「记忆」，可以选一个你喜欢的颜色。'
    }
    if (/不想改|不改了|就这样|不想画/.test(q)) return '那就停在这里。哪一版留下来，由你决定。'
    if (/我画得不好|画得丑|不会画|太难/.test(q)) return '先画一个小点就好。再加一个，你想让它们靠在一起，还是隔远一点？'
    if (/你是谁|介绍自己|叫什么|你好|您好|^hi\b/i.test(q)) return '你好！我是皮特·蒙德里安。我喜欢看看，画里哪两块颜色正在互相吸引。'
    if (/关卡|这一关|怎么过关|过不了|下一步/.test(q)) return ({
      appreciation:'先看看画里哪一处抓住了你。具体的过关条件要看这一关的提示。',
      reward:'这次获得的画笔可以在「收藏」里找到。',
      design:'画你想画的东西。需要灵感时，可以挑一个角落，试一笔自己喜欢的颜色。',
      standalone:'从卧室点「鉴赏」，可以查看已经开放的关卡。'
    })[stage]
    if (/看到我的|看看我|评价|打分|我画得怎么样|这张画/.test(q)) return '这里我只能读到文字。说说画里最大的形状和最小的形状，好吗？'
    if (/百老汇|爵士|音乐|节奏/.test(q)) return '《百老汇爵士乐》里，颜色短短长长地排着。你能用手指敲出一段自己的节奏吗？'
    if (/红树|画过树|画过什么|只画|风景画/.test(q)) return '早年我也画过树。你看看树枝分开的地方，像不像几条线在跳舞？'
    if (/几岁|出生|哪年|哪里人/.test(q)) return '我出生于1872年，来自荷兰。你想聊我早期的树，还是后来的色块？'
    if (/三原色|红黄蓝|红蓝黄|只用|原色/.test(q)) return '把颜色减到几种，大小和距离就更容易看清。你也可以用自己喜欢的颜色试一试。'
    if (/黑线|直线|格子|方块|横线|竖线/.test(q)) return '一条线能把纸分成两块。把线移到边上，一大一小，你先看见哪块？'
    if (/平衡|对称|一样大|构图/.test(q)) return '平衡不一定要对称。左边画个大方块，右边只点一个亮点，远远看一眼。'
    if (/圆|弯|曲线/.test(q)) return '圆也可以。让两个圆挨在一起，再分开一点，哪种距离让你更舒服？'
    if (/换一个|再来|还有呢|再试|举例|为什么|怎么做|然后呢/.test(q) && last) {
      if (/距离|分开|靠|挨/.test(last.a)) return '像两扇窗。靠得近像一对，隔得远就能看见中间那一大块墙。'
      if (/点|大小|大方块|亮/.test(last.a)) return '试着把那个小点藏一会儿，再放回来。你第一眼看的地方变了吗？'
      return '换个办法，把纸转个方向。先不添东西，看看哪一块更显眼了。'
    }
    if (/画什么|灵感|开始|没想法|怎么画|设计/.test(q)) {
      const idea = { 动物:'小猫的两只耳朵', 植物:'伸向窗外的树枝', 建筑:'高低不同的窗户',
        人物:'同桌的两只袖口', 风景:'一排远山', 抽象画:'两块一大一小的形状' }[topic] || '你今天看到的一样东西'
      return '从' + idea + '开始吧。用' + (color || '喜欢的颜色') + '挑出一小处，让它最先被看见。'
    }
    if (color) return color + '可以占半张纸，也可以只占一个小角落。你更想让它待在哪儿？'
    if (/画|颜色|线条|笔墨|色块/.test(q)) return '想试试只改变一处吗？让一块颜色变小，看看旁边的空白有什么变化。'
    return '我还没听懂这句。可以问我「为什么画方块」，或说说你想画什么。'
  }
  const api = { open, colors, topics, stages, preferences, history, privateText, reply, voice }
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else globalThis.ArtChatStore = api
})()
