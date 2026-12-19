import test from 'node:test'
import assert from 'node:assert/strict'
import * as data from '../../src/web/catalog.js'
import * as extensions from '../../src/web/extensions.js'
import * as rewards from '../../src/web/rewards.js'
import { artists } from '../../src/server/artists.mjs'
import { createArtistPost } from '../../src/server/app.mjs'
import { createInkLibrary } from '../../src/server/ink-library.mjs'
import { beginAttempt } from './unit.mjs'

const catalog = data.default ?? globalThis.ArtCatalog
const { resolve, avatarFor } = extensions.default ?? globalThis.ArtExtensions
const { open, rewardOf } = rewards.default ?? globalThis.MuseumRewards
const slot = () => {}
const views = {activities:{starryNight:slot}, rewards:{default:slot}, exercises:{default:slot}}

test('公开目录能对应所有角色，不携带私有提示词或模型参数', () => {
  for (const [id, card] of Object.entries(artists)) assert.equal(catalog.artists[id].name, card.name)
  assert.doesNotMatch(JSON.stringify(catalog), /personality|knowledge|apiKey|prompt|provider|coaching/)
  for (const unit of catalog.units) resolve(catalog, views, {unitId:unit.unitId})
})
test('换主题、奖励页、头像和笔墨图标后回执不变', () => {
  const replacement = structuredClone(catalog)
  const old = resolve(catalog, views).context
  const reward = () => '替换奖励组件'
  replacement.themes.paper.rewardView = 'plain'
  replacement.artists[old.unit.artistId].avatars = { default:'avatar.webp', guide:'explain.webp' }
  replacement.inks[old.unit.inkId].icon = 'ink.webp'
  const next = resolve(replacement, {...views, rewards:{plain:reward}}, {themeId:'paper'})
  assert.equal(next.reward, reward)
  assert.equal(avatarFor(next.context.artist,'review'),'avatar.webp')
  assert.equal(avatarFor(next.context.artist,'guide'),'explain.webp')
  assert.equal(next.context.ink.icon,'ink.webp')
  assert.notEqual(next.context.theme.tokens.paper,old.theme.tokens.paper)
  assert.deepEqual(rewardOf(next.context.unit),rewardOf(old.unit))
})
test('第二组关卡替换两端，复用奖励和创作尝试，防止串档', async () => {
  const pack = structuredClone(catalog)
  const a = () => '观察'
  const b = () => '绘画'
  const u = {unitId:'pond',revision:1,artistId:'monet',inkId:'monet-light',
    artworkId:'water',activity:'pick',exercise:'paint'}
  pack.units.unshift(u)
  pack.inks[u.inkId]={name:'光色短笔触'}
  pack.artworks.water = {title:'睡莲'}
  const selected = resolve(pack, {...views,activities:{pick:a},exercises:{paint:b}}, {unitId:'pond'})
  assert.equal(selected.appreciation,a)
  assert.equal(selected.design,b)
  let saved
  const store = {read:()=>saved,save:record=>(saved=record)}
  const flow = open({...store,unit:u})
  await flow.onPass()
  const {receipt} = await flow.enterDesign()
  assert.deepEqual(receipt,{unitId:'pond',revision:1,artistId:'monet',inkId:'monet-light'})
  assert.equal(beginAttempt(receipt,'round',null,u).drawing.lesson,'monet')
  await assert.rejects(open(store).restore(),/回执/)
})
test('缺少资源引用、重复 ID 或未注册的玩法不能静默套用其他关卡', () => {
  const pack = structuredClone(catalog)
  pack.units[0].inkId = 'missing'
  assert.throws(()=>resolve(pack,views),/笔墨/)
  assert.throws(()=>resolve(catalog,{...views,activities:{}}),/组件/)
  pack.units.push(pack.units[0])
  assert.throws(()=>resolve(pack,views),/重复/)
})

test('独立替换角色卡和 Agent，校验顺序、权限和输出审核照常执行', async () => {
  let called = 0
  const gated = []
  const post = createArtistPost({
    getSession:async()=>({userId:'u',allowAI:true,unlocked:['mondrian'],lesson:'mondrian',inkName:'另一种笔墨'}),
    loadVersion:async()=>({ownerId:'u',versionId:'v',lesson:'mondrian',cleanThumbnail:'mock'}),
    screen:async phase=>{gated.push(phase); return true},
    profiles:{mondrian:{...artists.mondrian,personality:'只说短句，仔细观察'}},
    providers:{mondrian:async ({system,order})=>{
      called++
      assert.match(system,/只说短句，仔细观察/)
      assert.match(system,/另一种笔墨/)
      assert.deepEqual(order,['mondrian'])
      return {lines:[{id:called===1?'mondrian':'monet',text:'看一眼旁边的色块。'}],passed:true}
    }},
  })
  const ask = id => post(new Request('https://local.invalid/artist',{method:'POST',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'hint',versionId:'v',selected:[id]})}))
  assert.equal((await ask('monet')).status,403)
  const ok = await (await ask('mondrian')).json()
  assert.equal(ok.source,'model')
  assert.equal(ok.passed,undefined)
  assert.deepEqual(gated,['input','output'])
  assert.equal((await (await ask('mondrian')).json()).source,'local')
  assert.equal(called,2)
})

test('笔墨图标与转化能力独立，未解锁或未审核的输入不能调用编辑器', async () => {
  let calls = 0
  const request = { session:{userId:'u',allowAI:true,inks:['sample-stroke']},
    work:{versionId:'v',ownerId:'u',cleanImage:'mock'},inkId:'sample-stroke',requestId:'r1' }
  const editors = {default:async({prompt})=>{calls++;assert.ok(prompt);return 'mock-result'}}
  const recipes = {'sample-stroke':{id:'sample-stroke',version:1,editor:'default',prompt:'仅用于测试的短笔触'}}
  const lib = createInkLibrary({recipes,editors,screen:async()=>true})
  const empty = createInkLibrary({editors,screen:async()=>true})
  assert.equal(empty.available('mondrian-geometry'),false)
  await assert.rejects(empty.transform({...request,session:{...request.session,inks:['mondrian-geometry']},inkId:'mondrian-geometry'}),/暂未接入/)
  assert.equal(createInkLibrary().available(request.inkId),false)
  assert.equal(lib.available(request.inkId),true)
  assert.equal(lib.available('monet-light'),false)
  await assert.rejects(lib.transform({...request,session:{...request.session,inks:[]}}),/不可用/)
  await assert.rejects(createInkLibrary({recipes,editors}).transform(request),/暂未接入/)
  assert.equal(calls,0)
  const result = await lib.transform(request)
  assert.equal(result.source,'v')
  assert.equal(result.image,'mock-result')
  assert.equal(request.work.cleanImage,'mock')
  assert.equal(calls,1)
})
