// 浏览器画板与 Node 契约测试共用同一套通关规则。
;(() => {
const {artists} = (typeof module!=='undefined' && module.exports ? require('./catalog.js') : globalThis.ArtCatalog)
// 每次进入本关「试几笔」时建立一次。非空版本用不可变快照 ID，白纸用 null。
// 画板负责在手绘/擦除提交后比较实际画面，只在可见内容变化时传 changed=true。
function start(lesson, unlocked, before = null) {
  if (!Object.hasOwn(artists, lesson) || !unlocked.includes(lesson)) throw Error('请先完成鉴赏')
  return { lesson, before, current: before, tried: false, ai: null, status: 'active', chosen: null }
}

function step(state, event) {
  if (state.status === 'done') return state
  if (state.status === 'later')
    return event.type === 'resume' ? { ...state, status: 'active' } : state
  switch (event.type) {
    case 'paint':
    case 'erase':
    case 'undo':
    case 'redo': {
      const version = event.version
      if (version !== null && (typeof version !== 'string' || !version.trim())) return state
      if (event.changed !== true || version === state.current) return state
      const manual = event.type === 'paint' || event.type === 'erase'
      return { ...state, current: version, tried: state.tried || manual, ai: null }
    }
    case 'preview':
      if (!state.current || state.current !== event.source ||
          typeof event.version !== 'string' || !event.version.trim()) return state
      return { ...state, ai: event.version }
    case 'choose': {
      // 由版本对比页的「就这张」触发。人工试画的记录在撤销后保留。
      if (!state.tried || !event.version ||
          ![state.before, state.current, state.ai].includes(event.version)) return state
      return { ...state, chosen: event.version, status: 'done' }
    }
    case 'later': return { ...state, status: 'later' }
    default: return state
  }
}

const api = {start,step}
if (typeof module!=='undefined' && module.exports) module.exports=api
else globalThis.ArtAttempt=api
})()
