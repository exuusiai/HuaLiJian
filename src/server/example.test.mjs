import test from 'node:test'
import assert from 'node:assert/strict'
import { artists } from './artists.mjs'
import { start, step } from './level.mjs'
import { buildRequest, readLines, requestLines } from './review.mjs'

const unlocked = Object.keys(artists)
const begin = (base = null) => start('vangogh', unlocked, base)
const draw = { type: 'paint', changed: true, version: 'v2' }
const choose = version => ({ type: 'choose', version })
const preview = source => ({ type: 'preview', version: 'ai', source })
const apply = (s, ...events) => events.reduce(step, s)
const panel = {
  mode: 'panel', selected: ['vangogh', 'monet'], unlocked,
  image: 'data:image/png;base64,VEVTVA==' // 仅占位，测试中不访问网络
}
const lines = [
  { id: 'vangogh', text: '短线向右冲了！' },
  { id: 'monet', text: '右边的短线颜色更淡，好像慢下来了。' },
  { id: 'vangogh', text: '你想留下快的还是慢的？' }
]

test('已解锁才能进入对应关，人物资料齐全且已下架笔刷不再登记', () => {
  assert.throws(() => start('monet', ['vangogh']))
  for (const [id,a] of Object.entries(artists)) {
    for (const key of ['start','try','compare','personality','focus']) assert.ok(a[key])
    if (id==='mondrian') assert.equal(a.ink,undefined)
    else assert.ok(a.ink)
  }
})
test('原图直接确认、空点、仅用 AI 均不通关', () => {
  const s = begin('v1')
  assert.equal(step(s, choose('v1')).status, 'active')
  assert.equal(step(s, { ...draw, changed: false }).tried, false)
  assert.equal(apply(s, preview('v1'), choose('ai')).status, 'active')
})
test('新画可以只用手绘，重复确认不会重复完成', () => {
  const done = apply(begin(), draw, choose('v2'))
  assert.equal(done.status, 'done')
  assert.equal(step(done, choose('v2')), done)
})
test('试后撤销可选原图，白纸不能提交', () => {
  const undo = version => ({ type: 'undo', changed: true, version })
  assert.equal(apply(begin('v1'), draw, undo('v1'), choose('v1')).chosen, 'v1')
  assert.equal(apply(begin(), draw, undo(null), choose(null)).status, 'active')
})
test('减笔也是试画，暂停不会抹去试画', () => {
  const later = apply(begin('v1'), { ...draw, type: 'erase' }, { type: 'later' })
  assert.equal(step(later, choose('v2')).status, 'later')
  assert.equal(apply(later, { type: 'resume' }, choose('v2')).status, 'done')
})
test('仅当前手稿的候选版本可被采纳', () => {
  assert.equal(apply(begin('v1'), draw, preview('v1'), choose('ai')).status, 'active')
  assert.equal(apply(begin('v1'), draw, preview('v2'), choose('ai')).chosen, 'ai')
})
test('求助绑定关卡，品鉴允许换人且只载入所选卡片', () => {
  const input = { ...panel, selected: ['monet'], mode: 'hint', lesson: 'qibaishi' }
  assert.throws(() => buildRequest(input))
  const body = buildRequest({ ...input, mode: 'review' })
  assert.ok(body.messages[0].content.includes('莫奈'))
  assert.ok(!body.messages[0].content.includes('梵高'))
})
test('拒绝重复、未解锁或多余的艺术家', () => {
  assert.throws(() => buildRequest({ ...panel, selected: ['monet', 'monet'] }))
  assert.throws(() => buildRequest({ ...panel, unlocked: ['monet'] }))
  assert.throws(() => buildRequest({ ...panel, selected: unlocked }))
})
test('空白、错序和加戏被拦截，三人版每人一句', () => {
  assert.throws(() => readLines(panel, '   '))
  assert.throws(() => readLines(panel, JSON.stringify({ lines: [...lines, lines[0]] })))
  const trio = { ...panel, selected: [...panel.selected, 'qibaishi'] }
  assert.throws(() => readLines(trio, JSON.stringify({ lines })))
  const three = [...lines.slice(0,2), { ...lines[2], id: 'qibaishi' }]
  assert.deepEqual(readLines(trio, JSON.stringify({ lines: three })), three)
})
test('一次模拟请求传一张图，额外通关字段无效', async () => {
  let calls = 0
  const send = async (_, options) => {
    calls++
    const body = JSON.parse(options.body)
    assert.equal(body.messages[1].content.filter(x => x.type === 'image_url').length, 1)
    const message = { content: JSON.stringify({ lines, passed: true }) }
    return { ok: true, json: async () => ({ choices: [{ finish_reason: 'stop', message }] }) }
  }
  assert.deepEqual(await requestLines(panel, { apiKey: 'mock', send }), lines)
  assert.equal(calls, 1)
})
test('模型超时后仍能手动完成', async () => {
  const s = step(begin(), draw)
  await assert.rejects(requestLines(panel, {
    apiKey: 'mock', send: async () => { throw Error('timeout') }
  }))
  assert.equal(step(s, choose('v2')).status, 'done')
})
