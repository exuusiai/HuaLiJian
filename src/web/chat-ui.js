// 普通脚本可直接由关卡或独立页面加载。Shadow DOM 隔开宿主的画板与对话样式。
;(() => {
  const css = new URL('chat.css', document.currentScript.src).href
  const store = window.ArtChatStore
  const face = '<span aria-hidden="true" class="face"><i></i><i></i></span>'
  const beginnings = {
    standalone: ['为什么画方块？','一定要用红黄蓝吗？','给我一点灵感'],
    appreciation: ['这一关怎么看？','画面为什么不对称？','你还画过什么？'],
    reward: ['下一步是什么？','什么是平衡？','给我一点灵感'],
    design: ['你建议画什么？','怎么让画面平衡？','我不想画方块'],
  }
  function mount(host, options = {}) {
    const { profileId = 'guest', artistId = 'mondrian', floating = false, endpoint, name = '蒙德里安' } = options
    const db = store.open({ profileId, artistId })
    const moma = options.provider === 'MoMA'
    const voice = (answer,question) => store.voice(answer,artistId,question)
    if (moma && !floating) {
      try {
        const text = sessionStorage.getItem('moma-welcome')
        if (text) {
          sessionStorage.removeItem('moma-welcome')
          db.add({q:'你好，为什么你画里的方块不一样大？',a:voice(text),source:'model'})
        }
      } catch { /* 禁用浏览器存储时仍可发消息。 */ }
    }
    const wrap = document.createElement('div')
    host.append(wrap)
    const shadow = wrap.attachShadow({ mode:'open' })
    const $ = selector => shadow.querySelector(selector)
    let current = 'standalone', busy, draftColor, draftTopic
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = css
    const box = document.createElement(floating ? 'dialog' : 'section')
    box.setAttribute('aria-labelledby','chat-title')
    box.className = 'box'
    box.innerHTML = '<div class="top">' + face +
      '<div class="identity"><strong id="chat-title"></strong><span class="mode"></span></div>' +
      '<button class="memory">记忆</button>' +
      (floating ? '<button class="close" aria-label="收起聊天">×</button>' : '') +
      '</div><div class="log" role="log" aria-label="聊天记录" aria-relevant="additions" tabindex="0"></div>' +
      '<div class="composer"><div class="quick" aria-label="可以这样问"></div>' +
      '<form><textarea autofocus aria-label="消息" placeholder="说说你想画什么…" rows="2" maxlength="160"></textarea>' +
      '<button class="send" type="submit" disabled>发送 <span aria-hidden="true">↑</span></button></form>' +
      '<div class="foot"><span class="hint">只聊画，不用告诉我真实姓名和地址。</span><button class="clear">清空对话</button></div></div>' +
      '<dialog class="prefs" aria-labelledby="mem-title"><h2 id="mem-title">我的绘画偏好</h2>' +
      '<p>只在这台设备上记住你选的内容，90 天后过期。聊天最多保留 12 轮，半小时不聊就清空。</p>' +
      '<fieldset><legend>喜欢的颜色</legend><div class="colors"></div></fieldset>' +
      '<fieldset><legend>喜欢画什么</legend><div class="topics"></div></fieldset>' +
      '<p class="feedback" role="status"></p><div class="actions"><button class="erase">全部忘记</button>' +
      '<button class="cancel" autofocus>取消</button><button class="save">保存偏好</button></div></dialog>' +
      '<dialog class="confirm" aria-labelledby="confirm-title"><h2 id="confirm-title"></h2><p></p>' +
      '<div class="actions"><button class="keep" autofocus>取消</button><button class="delete">确认清除</button></div></dialog>'
    shadow.append(link,box)
    const log = $('.log'), field = $('textarea'), prefs = $('.prefs'), confirm = $('.confirm')
    const launch = document.createElement('button')
    launch.className = 'launch'
    launch.innerHTML = face + '<span></span>'
    launch.setAttribute('aria-haspopup','dialog')
    launch.lastElementChild.textContent = '问问' + name
    if (floating) {
      if (options.customLaunch) launch.hidden = true
      shadow.prepend(launch)
      launch.onclick = open
      $('.close').onclick = () => box.close()
    } else wrap.style.height = '100%'
    $('#chat-title').textContent = name
    if (moma) {
      const connect = document.createElement('a')
      connect.href = '/connect.html'
      connect.textContent = '更换 Key'
      connect.style.cssText = 'color:var(--blue);font-size:13px'
      $('.identity').after(connect)
    }
    const mode = () => {
      $('.mode').textContent = store.stages[current] + ' · ' + (moma ? 'MoMA AI' : endpoint ? 'AI 对话' : '本地示例')
    }
    function push(role, text, source) {
      const item = document.createElement('div')
      item.className = 'turn ' + role
      const by = document.createElement('small')
      by.textContent = role === 'me' ? '我' : role === 'error' ? '连接提示' :
        name + (source === 'local' ? ' · 本地示例' : '')
      const msg = document.createElement('div')
      msg.textContent = text
      item.append(by,msg)
      log.append(item)
      log.scrollTop = log.scrollHeight
      return item
    }
    function refresh() {
      if (busy) return
      log.replaceChildren()
      const past = db.recent(), { color, topic } = db.get()
      const chosen = [color,topic].filter(Boolean)
      const welcome = current === 'standalone'
        ? '你好！今天想聊一幅画，还是一起想想下一张画什么？'
        : '随时可以问我。收起对话后，你还会留在这一关。'
      if (!moma || !past.length)
        push('artist', chosen.length ? '还记得你选过' + chosen.join('和') + '。今天想从哪儿开始？' : welcome)
      past.forEach(({q,a,source}) => { push('me',q); push('artist',voice(a,q),source) })
    }
    function stage(id) {
      current = Object.hasOwn(beginnings,id) ? id : 'standalone'
      mode()
      $('.quick').replaceChildren()
      for (const q of beginnings[current]) {
        const b = document.createElement('button')
        b.textContent = q
        b.onclick = () => { if (!busy) submit(q) }
        $('.quick').append(b)
      }
      refresh()
    }
    function open() {
      if (floating && !box.open) box.showModal()
      refresh()
      field.focus()
    }
    function sync() {
      $('.send').disabled = !!busy || !field.value.trim()
      shadow.querySelectorAll('.quick button').forEach(b => { b.disabled = !!busy })
    }
    function cancelPending() {
      busy?.abort()
      busy = null
      sync()
    }
    async function submit(raw) {
      const q = raw.trim().slice(0,160)
      if (!q || busy) return
      if (moma && /(?:\bBearer\s+|\bsk-)[a-z0-9._-]{8,}|^[a-z0-9._-]{24,}$/i.test(q)) {
        field.value = ''
        sync()
        push('error','这条消息看起来像密钥，没发出去。请在「更换 Key」里填写密钥。')
        return
      }
      if (store.privateText(q)) {
        field.value = ''
        sync()
        push('artist', '这条消息可能含有个人信息，没发出去。换个说法，只聊你的画吧。','local')
        return
      }
      const pending = new AbortController()
      busy = pending
      const turns = db.recent(), memory = db.get()
      field.value = ''
      sync()
      const mine = push('me',q)
      const typing = push('artist','想一想…')
      const timeout = setTimeout(() => pending.abort(),moma ? 33000 : 13000)
      let failure = '没有收到 MoMA 回复。请检查本机服务和网络。'
      let a, source = 'local'
      try {
        if (endpoint) {
          // 已在运行的联调进程可能仍使用上一版角色卡。兼容期间仅为请求附加口吻要求。
          const note = /你是谁|你叫什么|自我介绍|介绍.{0,5}(自己|你)/.test(q)
            ? '（请从“我画过树”开始，用第一人称讲画。）'
            : '（请像画家一样说说“我会怎么画”，直接回答就好。）'
          const question = moma && !options.firstPerson && q.length + note.length <= 160 ? q + note : q
          const history = turns.slice(-4).map(t => ({...t,a:voice(t.a,t.q)}))
          const res = await fetch(endpoint, {
            method:'POST', signal:pending.signal, headers:{'Content-Type':'application/json'},
            body:JSON.stringify({ artistId, stage:current, question, memory, history })
          })
          const data = await res.json()
          if (res.ok && data.source === 'model' && typeof data.text === 'string' && data.text.trim()) {
            source = 'model'
            a = voice(data.text.trim(),q)
          } else if (moma && typeof data.message === 'string') failure = data.message
        } else await new Promise(resolve => setTimeout(resolve,180))
      } catch { /* MoMA 显示连接失败，其他演示模式保留本地提示。 */ }
      finally { clearTimeout(timeout) }
      if (pending !== busy) return
      if (moma && !a) {
        typing.remove()
        mine.remove()
        push('error',failure)
        if (!field.value) field.value = q
        busy = null
        sync()
        return
      }
      if (!a) a = artistId === 'mondrian' ? store.reply(q,current,memory,turns) : '这位艺术家暂时无法在线回应。你可以先继续画。'
      db.add({q,a,source})
      typing.remove()
      push('artist',a,source)
      while (log.childElementCount > 25) log.children[moma ? 0 : 1].remove()
      busy = null
      sync()
    }

    field.oninput = sync
    field.onkeydown = e => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
        e.preventDefault()
        if (!$('.send').disabled) $('form').requestSubmit()
      }
    }
    $('form').onsubmit = e => { e.preventDefault(); submit(field.value); field.focus() }
    function paintOptions() {
      for (const [target, choices, chosen] of [['.colors',Object.keys(store.colors),draftColor],['.topics',store.topics,draftTopic]]) {
        $(target).replaceChildren()
        for (const value of choices) {
          const b = document.createElement('button')
          b.setAttribute('aria-pressed', String(chosen === value))
          if (target === '.colors') {
            const dot = document.createElement('i')
            dot.style.background = store.colors[value]
            b.append(dot)
          }
          b.append(value)
          b.onclick = () => {
            const next = b.getAttribute('aria-pressed') === 'true' ? undefined : value
            if (target === '.colors') draftColor = next
            else draftTopic = next
            for (const btn of $(target).children) btn.setAttribute('aria-pressed',String(btn.textContent === next))
          }
          $(target).append(b)
        }
      }
    }
    $('.memory').onclick = () => {
      const memory = db.get()
      draftColor = memory.color
      draftTopic = memory.topic
      $('.feedback').textContent = ''
      paintOptions()
      prefs.showModal()
    }
    $('.cancel').onclick = () => prefs.close()
    $('.save').onclick = () => {
      if (!db.remember({color:draftColor,topic:draftTopic})) {
        $('.feedback').textContent = '浏览器没有保存成功，请检查存储权限。'
        return
      }
      prefs.close()
      $('.hint').textContent = '已更新本机偏好。'
      refresh()
    }
    function askClear(all) {
      $('#confirm-title').textContent = all ? '忘记偏好和对话？' : '清空这次对话？'
      $('.confirm p').textContent = all ? '这位艺术家的本机偏好和当前对话会一起清除。' : '已保存的绘画偏好会保留。'
      $('.delete').onclick = () => {
        cancelPending()
        field.value = ''
        const ok = all ? db.forget() : (db.clear(), true)
        confirm.close()
        if (all) prefs.close()
        refresh()
        sync()
        $('.hint').textContent = ok ? '已清除。' : '本机偏好清除失败，请检查存储权限。'
      }
      confirm.showModal()
    }
    $('.keep').onclick = () => confirm.close()
    $('.erase').onclick = () => askClear(true)
    $('.clear').onclick = () => askClear(false)
    stage(options.stage)
    const expire = setInterval(() => {
      if (!busy && !db.recent().length && log.childElementCount > 1) refresh()
    },30000)
    return {
      open, setStage:stage,
      close() { if (floating && box.open) box.close() },
      resetSession() { cancelPending(); db.clear(); field.value = ''; sync(); refresh() },
      destroy() { cancelPending(); clearInterval(expire); wrap.remove() },
    }
  }
  window.ArtistChat = { mount, attach: (options = {}) => mount(document.body, { ...options, floating:true }) }
})()
