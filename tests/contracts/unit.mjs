// 独立的示例玩法，仅用于演示接口。实际鉴赏与设计页面可由团队分别替换。
import { start, step } from '../../src/server/level.mjs'

export const unit = {
  // 独立契约样例不依赖演示版发布清单。
  unitId:'sample-contrast',artistId:'vangogh',inkId:'sample-stroke',revision:1,
  activity: 'mask-compare',
  exercise: 'accent',
}

// 一次成功的鉴赏产生一条记录。界面从多条记录推导已解锁的艺术家和笔墨集合。
export function evaluateLooking(actions) {
  if (!Array.isArray(actions) || actions.length !== 4) throw Error('请完成一次观察和对比')
  const [pick, cover, reveal, choose] = actions
  if (pick?.type !== 'pick' || !['red', 'blue', 'yellow', 'other'].includes(pick.region) ||
      cover?.type !== 'cover' || reveal?.type !== 'reveal' || choose?.type !== 'answer')
    throw Error('请先选一处，再遮住、松开并选择感受')
  const prompts = new Map([
    ['说不准', '说不准也没关系。试着添一点颜色，前后比一比。'],
    ['还看同一个地方', '在自己的画里，你最想让人留意哪一处？'],
    ['先看别处了', '试着加一小块颜色，把目光引到别处。'],
  ])
  const guide = prompts.get(choose.value)
  if (!guide) throw Error('请选择一种观察感受')
  const { unitId, revision, artistId, inkId } = unit
  return { receipt: { unitId, revision, artistId, inkId }, guide }
}

export function beginAttempt(receipt, attemptId, before = null, definition = unit) {
  if (!attemptId || !['unitId', 'revision', 'artistId', 'inkId'].every(k => receipt?.[k] === definition[k]))
    throw Error('本次鉴赏与关卡或奖励不匹配')
  // level.mjs 现有的 lesson 参数实际是 artistId。外层保留真正的 unitId。
  return { unitId: definition.unitId, attemptId, pending: null,
    drawing: start(definition.artistId, [receipt.artistId], before) }
}

// 画板提交不可变快照 ID。只有宿主确认快照属于当前作品后才传入。
export function advance(run, event) {
  const { drawing } = run
  if (drawing.status === 'done' || event.attemptId !== run.attemptId) return run
  if (event.type === 'requestPreview') {
    if (drawing.status !== 'active' || !drawing.current || !event.requestId) return run
    return { ...run, pending: { requestId: event.requestId, source: drawing.current } }
  }
  if (event.type === 'preview') {
    if (!run.pending || run.pending.requestId !== event.requestId ||
        run.pending.source !== event.source || event.source !== drawing.current) return run
    return { ...run, pending: null, drawing: step(drawing, event) }
  }
  if (event.type === 'previewFailed') {
    return run.pending && event.requestId === run.pending.requestId
      ? { ...run, pending: null } : run
  }
  const next = step(drawing, event)
  if (next === drawing) return run
  // 画面变化、暂停或完成时让请求失效，包括先改稿再撤销回原版本。
  return { ...run, pending: null, drawing: next }
}
