import assert from 'node:assert/strict'
import test from 'node:test'
import { createChatPost } from './chat.mjs'
import * as data from '../web/chat-store.js'
const store = data.default ?? globalThis.ArtChatStore
test('蒙德里安以第一人称聊画，清理角色说明并保留实际回答',()=>{
  const voice = text=>store.voice(text,'mondrian')
  assert.equal(voice('我是AI模拟的蒙德里安，不是画家本人。我画过树。'),'我画过树。')
  assert.match(voice('我是AI模拟的蒙德里安，不是画家本人。'),/^我是皮特·蒙德里安/)
  assert.equal(voice('我是蒙德里安的角色，对，我早年画过树。'),'我是蒙德里安，对，我早年画过树。')
  assert.equal(store.voice('不能冒称他本人。我早年画过树。','mondrian','请介绍一下你自己。'),'我是皮特·蒙德里安。我早年画过树。')
  assert.equal(voice('可以介绍核实过的内容：他早年画树。'),'我早年画树。')
  assert.equal(voice('换作蒙德里安来想紫色的圆，我会先摆两个圆。'),'我会先摆两个圆。')
  assert.equal(voice('我喜欢平衡，不是每个格子都要一样大。'),'我喜欢平衡，不是每个格子都要一样大。')
  assert.doesNotMatch(store.reply('你是谁','standalone',{},[]),/AI|模拟|角色|本人/)
})
function memoryStore() {
  const data = new Map()
  return { getItem:k => data.get(k), setItem:(k,v) => data.set(k,v), removeItem:k => data.delete(k),
    dump:() => [...data.values()].join('') }
}

test('同档案跨入口共享，按档案和画家隔离。只留 12 轮，偏好另存', () => {
  const local = memoryStore(), session = memoryStore()
  let clock = 10
  const open = (profileId='p1', artistId='mondrian') =>
    store.open({ local, session, profileId, artistId, now:() => clock })
  const a = open()
  for (let n=1;n<=15;n++) a.add({ q:'用户原话'+n,a:'答' })
  assert.equal(open().recent()[0].q,'用户原话4')
  assert.deepEqual(open().get(),{})
  a.remember({color:'紫色',topic:'动物',name:'原话'})
  assert.doesNotMatch(local.dump(),/原话/)
  assert.equal(open().get().topic,'动物')
  for (const b of [open('p2'),open('p1','monet')]) {
    assert.deepEqual(b.get(),{})
    assert.deepEqual(b.recent(),[])
  }
  clock += 30*60000
  assert.deepEqual(a.recent(),[])
  assert.equal(open().get().color,'紫色')
  clock += 90*86400000
  assert.deepEqual(a.get(),{})
})
test('自愿保存、清对话和全部忘记独立，禁用存储仍可临时聊', () => {
  const config = {profileId:'p',artistId:'mondrian'}
  const a = store.open({...config,local:memoryStore(),session:memoryStore()})
  a.remember({color:'红色'})
  a.add({q:'画什么',a:'可以画圆'})
  a.clear()
  assert.equal(a.get().color,'红色')
  assert.equal(a.recent().length,0)
  a.forget()
  assert.deepEqual(a.get(),{})
  const b = store.open({...config,local:null,session:null})
  assert.equal(b.remember({color:'红色'}),false)
  b.add({q:'你是谁',a:'你好'})
  assert.equal(b.recent().length,1)
})
test('本地提示跟随关卡和偏好，不声称看到作品', () => {
  const ask = (q,stage='design') => store.reply(q,stage,{color:'紫色',topic:'动物'},[])
  assert.match(ask('给我一点灵感'),/小猫.*紫色/)
  assert.match(ask('你看到我的画了吗'),/只能读到文字/)
  assert.notEqual(ask('这一关','appreciation'),ask('这一关'))
  assert.equal(store.privateText('我叫小明'),true)
})
const body = { artistId:'mondrian', stage:'design', question:'你为什么喜欢方块？',
  history:Array.from({length:10},(_,i)=>({q:'问'+i,a:'答'})),memory:{topic:'植物', realName:'secret'} }
const session = {userId:'owner',allowAI:true,unlocked:['mondrian']}
function model(options={}) {
  const sent = []
  const api = createChatPost({ getSession:async()=>session,screen:async()=>true,apiKey:'test',
    send:async (url,request)=>{
      sent.push(JSON.parse(request.body))
      const content = JSON.stringify({ lines:[{id:'mondrian',text:'大小不同的方块挨在一起，很有意思。'}] })
      return Response.json({choices:[{finish_reason:'stop',message:{content}}]})
    },...options })
  return {sent,call:async(data=body)=>api(new Request('https://test.invalid/api/chat',{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)
  }))}
}
test('无图文字聊天携带当前角色、关卡、最近四轮与选择过的偏好',async()=>{
  const m = model()
  const r = await (await m.call()).json()
  assert.equal(r.source,'model')
  assert.match(r.text,/方块/)
  assert.equal(m.sent.length,1)
  const [system,user] = m.sent[0].messages
  assert.match(system.content,/蒙德里安/)
  assert.match(system.content,/纯文字/)
  assert.doesNotMatch(JSON.stringify(m.sent),/secret|image_url|owner/)
  const context = JSON.parse(user.content)
  assert.equal(context.history.length,4)
  assert.equal(context.stage,'设计关')
  assert.deepEqual(context.memory,{topic:'植物'})
})
test('拒绝客户端授权和未解锁艺术家，不提交未经许可的输入',async()=>{
  const m = model()
  assert.equal((await m.call({...body,unlocked:['monet']})).status,400)
  assert.equal((await m.call({...body,artistId:'monet'})).status,403)
  assert.equal((await (await m.call({...body,question:'我家住在这儿'})).json()).source,'local')
  assert.equal(m.sent.length,0)
  for (const options of [{getSession:async()=>({...session,allowAI:false})},{screen:async()=>false}]) {
    const a = model(options)
    assert.equal((await (await a.call()).json()).source,'local')
    assert.equal(a.sent.length,0)
  }
})
test('模型失败、输出不合适、发言者错误均不透传',async()=>{
  for (const options of [{screen:async step=>step==='input'},{send:async()=>{throw Error('offline')}},
    {providers:{mondrian:async()=>({lines:[{id:'monet',text:'测试'}]})}}]) {
    assert.deepEqual(await (await model(options).call()).json(),{source:'local'})
  }
})
