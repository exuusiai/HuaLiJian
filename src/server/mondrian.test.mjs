import test from 'node:test'
import assert from 'node:assert/strict'
import { artists } from './artists.mjs'
import * as profile from './mondrian.mjs'
const {mondrian} = profile
import { start, step } from './level.mjs'
import { systemPrompt, readLines } from './review.mjs'
import { createArtistPost } from './app.mjs'
import * as rewardModule from '../web/rewards.js'

const rewards = rewardModule.default ?? globalThis.MuseumRewards
test('正式关卡只依赖通关信号，同一回执同时解锁两项，刷新能续接', async () => {
  let record = null, writes = 0
  const storage = { unit:rewards.unit,read: () => record, save(next) { writes++; return record = next } }
  const flow = rewards.open(storage)
  await flow.restore()
  assert.equal((await flow.enterDesign()).phase, 'appreciation')
  assert.equal(writes, 0)
  await Promise.all([flow.onPass(), flow.onPass()])
  assert.equal(writes, 1)
  const second = rewards.open(storage)
  const reward = await second.restore()
  assert.deepEqual(reward.unlocked, ['vangogh'])
  assert.deepEqual(reward.inks, ['vangogh-swirl'])
  assert.equal(reward.receipt.unitId, 'starry-night')
  assert.equal(reward.phase, 'reward')
  await second.onPass()
  await second.enterDesign()
  await second.onPass()
  assert.equal(writes, 2)
  assert.equal((await rewards.open(storage).restore()).phase, 'design')
})
test('保存失败或回执缺项不会部分发奖，重试可完成', async () => {
  let tries = 0
  const flow = rewards.open({ read: () => null, save(next) {
    if (++tries === 1) throw Error('offline')
    if (tries === 2) return { ...next, receipt: { ...next.receipt, inkId: null } }
    return next
  } })
  await flow.restore()
  await assert.rejects(flow.onPass(), /offline/)
  await assert.rejects(flow.onPass(), /回执/)
  assert.equal(flow.snapshot().receipt, null)
  assert.equal((await flow.onPass()).phase, 'reward')
})

const selected = ['mondrian']
const unlocked = ['mondrian','monet','qibaishi']
const viewer = { userId: 'u1', allowAI: true, unlocked, lesson: 'mondrian' }
const work = { versionId: 'v2', ownerId: 'u1', lesson: 'mondrian', cleanThumbnail: 'data:image/png;base64,VEVTVA==' }
const review = { mode: 'review', selected, versionId: work.versionId }
const single = [{ id: 'mondrian', text: '两个圈紧挨着，你想让它们离得远一点吗？' }]
const panel = [
  { id: 'mondrian', text: '小黄扣比大书包更早被我看见。' },
  { id: 'monet', text: '这颗扣子碰到蓝色，像亮了一下。' },
  { id: 'mondrian', text: '你想把它留在这儿，还是移到一边？' },
]
function mock(overrides = {}, lines = single) {
  const sent = []
  const post = createArtistPost({
    getSession: async () => viewer, loadVersion: async () => work,
    apiKey: 'test', screen: async () => true,
    send: async (_url, opts) => {
      sent.push(JSON.parse(opts.body))
      const message = { content: JSON.stringify({ lines, passed: true }) }
      return Response.json({ choices: [{ finish_reason: 'stop', message }] })
    }, ...overrides,
  })
  return {
    sent,
    async call(body = review) {
      const response = await post(new Request('http://localhost/api/artist', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      }))
      return { status: response.status, ...await response.json() }
    }
  }
}
test('保留蒙德里安人物资料，不再导出关卡和笔刷，画板仍可使用梵高', () => {
  assert.equal(artists.mondrian, mondrian)
  assert(!Object.hasOwn(profile,'lesson') && !Object.hasOwn(profile,'ink') && !Object.hasOwn(mondrian,'ink'))
  const s = start('vangogh', ['vangogh'], 'v1')
  const trial = step(s, { type: 'paint', changed: true, version: 'v2' })
  assert.equal(step(trial, { type: 'choose', version: 'v1' }).status, 'done')
})
test('三种提示词各自取用教学内容，换到莫奈不串卡', () => {
  for (const mode of ['hint','review','panel']) {
    const text = systemPrompt({ mode, lesson: 'mondrian', unlocked,
      selected: mode === 'panel' ? unlocked : selected })
    assert.match(text, /蒙德里安/)
    assert.ok(text.includes(mondrian.coaching[mode]))
    assert.equal(text.includes('红树'), mode === 'review')
    assert.equal(text.includes(mondrian.try), mode === 'hint')
    assert.doesNotMatch(text,/几何构成笔墨|mondrian-geometry/)
  }
  assert.doesNotMatch(systemPrompt({ ...review, selected: ['monet'], unlocked }), /蒙德里安/)
})
test('手稿和问题进入同一次请求，按人、版本、艺术家取最近一句', async () => {
  const history = []
  const m = mock({ lastReply: async (...args) => { history.push(args); return '两边不一样大。' } })
  const r = await m.call({ ...review, question: '一定要一样大吗？' })
  assert.deepEqual(history, [['u1','v2','mondrian']])
  assert.deepEqual(r, { status: 200, source: 'model', versionId: 'v2', lines: single })
  assert.equal(m.sent.length, 1)
  const data = m.sent[0].messages[1].content
  assert.equal(data[1].image_url.url, work.cleanThumbnail)
  assert.equal(JSON.parse(data[0].text).previousReply, '两边不一样大。')
  assert.ok(!JSON.stringify(m.sent).includes('u1'))
})
test('客户端不能指定权限、原图或历史，未解锁和跨作品请求被拒', async () => {
  const m = mock()
  for (const extra of [{ unlocked }, { image: 'url' }, { previousReply: 'hello' }])
    assert.equal((await m.call({ ...review, ...extra })).status, 400)
  assert.equal((await m.call({ ...review, selected: ['vangogh'] })).status, 403)
  assert.equal((await m.call({ ...review, versionId: 'v3' })).status, 404)
  assert.equal(m.sent.length, 0)
  const other = mock({ loadVersion: async () => ({ ...work, ownerId: 'u2' }) })
  assert.equal((await other.call()).status, 404)
  assert.equal(other.sent.length, 0)
})
test('求助固定为本关讲解者，品鉴可以换人', async () => {
  const m = mock()
  const hint = { ...review, mode: 'hint' }
  assert.equal((await m.call({ ...hint, selected: ['monet'] })).status, 403)
  assert.equal((await m.call(hint)).source, 'model')
  const changed = mock({ loadVersion: async () => ({ ...work, lesson: 'monet' }) })
  assert.equal((await changed.call(hint)).status, 403)
  assert.equal((await changed.call()).source, 'model')
})
test('未授权、无画、审核不通过都不调用模型', async () => {
  for (const options of [
    { getSession: async () => ({ ...viewer, allowAI: false }) },
    { loadVersion: async () => ({ ...work, cleanThumbnail: null }) },
    { screen: undefined }, { screen: async () => false }
  ]) {
    const m = mock(options)
    const r = await m.call({ ...review, mode: 'hint' })
    assert.equal(r.source, 'local')
    assert.equal(r.message, mondrian.try)
    assert.equal(m.sent.length, 0)
  }
})
test('离线、模型格式有误或回复未通过审核时不显示生成台词', async () => {
  for (const m of [mock({ send: async () => { throw Error('offline') } }),
    mock({}, []), mock({ screen: async phase => phase === 'input' })]) {
    const r = await m.call()
    assert.equal(r.source, 'local')
    assert.deepEqual(r.lines, [])
  }
})
test('两位艺术家一次请求三句，只留一个问题', async () => {
  const m = mock({}, panel)
  const req = { ...review, selected: unlocked.slice(0,2), mode: 'panel' }
  assert.deepEqual((await m.call(req)).lines, panel)
  assert.equal(m.sent.length, 1)
  assert.throws(() => readLines({ ...req, unlocked },
    JSON.stringify({ lines: [single[0], ...panel.slice(1)] })))
})
