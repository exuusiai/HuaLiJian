// 在内存里验证模块接缝。无真实网络、个人数据、磁盘数据库或计费调用。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { createArtistPost } from '../../src/server/app.mjs'
import * as gate from '../../src/web/rewards.js'
import { unit, evaluateLooking, beginAttempt, advance } from './unit.mjs'

const actions = [
  { type: 'pick', region: 'blue' }, { type: 'cover' }, { type: 'reveal' },
  { type: 'answer', value: '说不准' }
]
const { receipt } = evaluateLooking(actions)
const start = () => beginAttempt(receipt, 'a1', 'sketch')
const apply = (run, ...events) => events.reduce((s, e) => advance(s, {attemptId:'a1', ...e}), run)
const paint = { type:'paint', changed:true, version:'v2' }
const request = { type:'requestPreview', requestId:'k1' }
const result = { type:'preview', requestId:'k1', source:'v2', version:'ai1' }

test('鉴赏必须完成遮挡与恢复，允许不确定的答案', () => {
  assert.throws(() => evaluateLooking([actions[0], actions[3]]))
  assert.throws(() => evaluateLooking([actions[0], actions[2], actions[1], actions[3]]))
  assert.match(evaluateLooking(actions).guide, /说不准/)
  assert.equal(receipt.inkId, 'sample-stroke')
})
test('单元、艺术家、笔墨各用自己的标识', () => {
  assert.equal(start().unitId, 'sample-contrast')
  assert.equal(start().drawing.lesson, 'vangogh')
  assert.throws(() => beginAttempt({...receipt, unitId:'vangogh'}, 'a1'))
  assert.throws(() => beginAttempt({...receipt, inkId:'other'}, 'a1'))
})
test('真实的衔接模块传递整份回执，反复点击只写一次，刷新后可进入画板', async () => {
  const rewards = gate.default ?? globalThis.MuseumRewards
  let record = null, writes = 0
  const storage = {
    unit,
    read: async () => record,
    save: async next => { writes++; record = next; return next }
  }
  const flow = rewards.open(storage)
  await flow.restore()
  await Promise.all([flow.onPass(), flow.onPass()])
  assert.equal(writes, 1)
  assert.deepEqual(flow.snapshot().receipt, receipt)
  await flow.enterDesign()
  const restored = await rewards.open(storage).restore()
  assert.equal(restored.phase,'design')
  assert.equal(beginAttempt(restored.receipt,'new').drawing.lesson,'vangogh')
  assert.deepEqual(restored.inks,[unit.inkId])
})
test('离线暂停、恢复、撤销，保留原稿也完成', () => {
  const saved = JSON.stringify(apply(start(), paint, {type:'later'}))
  const run = apply(JSON.parse(saved), {type:'resume'}, {type:'undo', changed:true, version:'sketch'},
    {type:'choose', version:'sketch'})
  assert.equal(run.drawing.status,'done')
  assert.equal(run.drawing.chosen,'sketch')
})
test('同一图的新请求胜出，旧画、旧请求、另一轮的结果均不能覆盖', () => {
  const pending = apply(start(), paint, request, {...request, requestId:'k2'})
  const fresh = {...result, requestId:'k2', version:'ai2'}
  assert.equal(apply(pending, result, {...fresh,attemptId:'a2'}, {...fresh,source:'sketch'}), pending)
  const run = apply(pending, fresh, {type:'choose',version:'ai2'})
  assert.equal(run.drawing.chosen,'ai2')
  assert.equal(apply(run, result, {type:'choose',version:'v2'}),run)
})
test('画面改过又撤回同一版本，或请求失败后继续手绘，迟到结果仍失效', () => {
  const pending = apply(start(),paint,request)
  const back = apply(pending, {...paint,version:'v3'}, {type:'undo',changed:true,version:'v2'})
  assert.equal(apply(back,result).drawing.ai,null)
  const failed = apply(pending, {type:'previewFailed',requestId:'k1'}, result)
  assert.equal(apply(failed,{type:'choose',version:'v2'}).drawing.status,'done')
})

function openDB(t) {
  const db = new DatabaseSync(':memory:')
  t.after(() => db.close())
  db.exec(readFileSync(new URL('./api.sql', import.meta.url),'utf8'))
  db.exec("INSERT INTO sessions VALUES ('p1','digest1',1,9000),('p2','digest2',0,9000)")
  const { unitId, revision, artistId, inkId } = receipt
  const add = db.prepare('INSERT INTO receipts VALUES (?,?,?,?,?) ON CONFLICT DO NOTHING')
  const row = ['p1',unitId,revision,artistId,inkId]
  assert.equal(add.run(...row).changes,1)
  assert.equal(add.run(...row).changes,0)
  db.prepare('INSERT INTO uploads VALUES (?,?,?,?,?)').run('p1','upload1',unitId,'temporary',8000)
  return db
}
test('核对 SQL 约束，重放不重复发奖，转化请求去重，禁止串用图片', t => {
  const db = openDB(t)
  const job = db.prepare("INSERT INTO style_jobs VALUES (?,?,'k1','upload1',?,'queued',NULL,7000)")
  job.run('j1','p1',unit.inkId)
  assert.throws(() => job.run('j2','p1',unit.inkId),/UNIQUE/)
  assert.throws(() => job.run('j3','p2',unit.inkId),/FOREIGN KEY/)
  assert.throws(() => db.exec("UPDATE style_jobs SET status='ready'"),/CHECK/)
  db.exec("DELETE FROM sessions WHERE owner_id='p1'")
  for (const name of ['uploads','receipts','style_jobs'])
    assert.equal(db.prepare('SELECT count(*) AS n FROM '+name).get().n,0)
})
test('鉴赏回执接入现有艺术家处理器，只能邀请已解锁的人', async t => {
  const db = openDB(t)
  const lines = [{ id:'vangogh', text:'两块颜色之间，你想留多远？' }]
  let calls = 0
  const post = createArtistPost({
    getSession: async () => ({
      userId:'p1', allowAI:true, lesson:unit.artistId,
      unlocked:db.prepare("SELECT artist_id FROM receipts WHERE owner_id='p1'").all().map(r=>r.artist_id)
    }),
    loadVersion: async (ownerId,versionId) => {
      const row = db.prepare('SELECT scope FROM uploads WHERE owner_id=? AND version_id=?').get(ownerId,versionId)
      if (row?.scope === unit.unitId) return {ownerId,versionId,lesson:unit.artistId,
        cleanThumbnail:'data:image/png;base64,VEVTVA=='}
    },
    screen:async () => true, apiKey:'test-only',
    send:async () => {
      calls++
      return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({lines})}}]})
    }
  })
  const ask = artist => post(new Request('https://demo.invalid/api/scopes/'+unit.unitId+'/artists',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({mode:'hint',selected:[artist],versionId:'upload1'})
  }))
  assert.equal((await ask('monet')).status,403)
  assert.deepEqual((await (await ask('vangogh')).json()).lines,lines)
  assert.equal(calls,1)
})
