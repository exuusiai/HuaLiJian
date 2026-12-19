import test from 'node:test'
import assert from 'node:assert/strict'
import { createMomaChat, normalizeKey } from './moma.mjs'
import { localChatServer } from './chat-server.mjs'

const key = 'dev-test-key'
const chat = { artistId:'mondrian', stage:'standalone', question:'我想画几条彩色的曲线。' }
const response = (content,finish_reason='stop') => Response.json({
  choices:[{finish_reason,message:{content,reasoning_content:'不能展示的推理'}}]
})
const reply = JSON.stringify({lines:[{id:'mondrian',text:'把两条线放近一点，会发生什么？'}]})
const request = (data = chat) => new Request('http://127.0.0.1/api/chat',{
  method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)
})

test('MoMA 请求使用比赛网关、模型、角色卡和有限上下文，密钥仅放在认证头',async()=>{
  assert.equal(normalizeKey('  Bearer '+key+' '),key)
  assert.equal(normalizeKey('xx\n'+key),'')
  let sent
  const api = createMomaChat(key,async(url,init)=>{
    sent = {url,...init}
    return response('\x60\x60\x60json\n'+reply+'\n\x60\x60\x60')
  })
  const result = await api(request({...chat,stage:'design',memory:{color:'紫色',name:'不上传'},
    history:Array.from({length:6},(_,i)=>({q:String(i),a:'回答'}))}))
  assert.deepEqual(await result.json(),{source:'model',provider:'MoMA',model:'DeepSeek-V4.1-Flash',
    text:'把两条线放近一点，会发生什么？'})
  assert.equal(sent.url,'https://zhenze-huhehaote.cmecloud.cn/tokenplan/v1/chat/completions')
  assert.equal(sent.method,'POST')
  assert.equal(sent.redirect,'error')
  assert.equal(sent.headers.Authorization,'Bearer '+key)
  assert.doesNotMatch(sent.body,/dev-test-key|不上传|image_url/)
  const {messages,model,stream} = JSON.parse(sent.body)
  assert.equal(model,'DeepSeek-V4.1-Flash')
  assert.equal(stream,false)
  assert.match(messages[0].content,/蒙德里安/)
  const data = JSON.parse(messages[1].content)
  assert.equal(data.stage,'设计关')
  assert.deepEqual(data.memory,{color:'紫色'})
  assert.equal(data.history.length,4)
  assert.equal(data.question,chat.question)
})

test('网关异常、错误角色、输出截断、密钥回显均不会冒充模型回答或泄漏错误体',async()=>{
  for(const [send,code] of [
    [async()=>new Response(key,{status:401}),'auth'],
    [async()=>new Response(key,{status:429}),'limit'],
    [async()=>new Response(key,{status:504}),'timeout'],
    [async()=>{throw Error(key)},'network'],
    [async()=>response(reply,'length'),'format'],
    [async()=>response(key),'format'],
    [async()=>response(reply.replace('mondrian','monet')),'check'],
    [async()=>response('https://example.invalid'),'check']
  ]) {
    const r = await createMomaChat(key,send)(request())
    assert.equal(r.ok,false)
    const data = await r.json()
    assert.equal(data.error,code)
    assert.equal(data.source,'error')
    assert.equal(data.text,undefined)
    assert.ok(!JSON.stringify(data).includes(key))
  }
})
test('本机联调要求同源，验证成功才可聊天，更换失败保留原连接',async t=>{
  const calls = []
  const server = localChatServer(null,{send:async(_,init)=>{
    if (init.headers.Authorization !== 'Bearer '+key) return new Response(null,{status:401})
    calls.push(JSON.parse(JSON.parse(init.body).messages[1].content).stage)
    return response('我们来看看两条线之间的空白。')
  }})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  const url = 'http://127.0.0.1:'+server.address().port
  const post = (path,data,origin=url) => fetch(url+path,{method:'POST',
    headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(data)})
  const before = await fetch(url+'/chat.html',{redirect:'manual'})
  assert.equal(before.status,303)
  assert.equal(before.headers.get('location'),'/connect.html')
  assert.equal((await post('/api/chat',chat)).status,401)
  assert.equal((await post('/api/connect',{key},'https://other.invalid')).status,403)
  assert.equal((await post('/api/connect',{key:'invalid-key'})).status,401)
  assert.equal((await post('/api/connect',{key})).status,200)
  assert.equal((await post('/api/connect',{key:'invalid-key'})).status,401)
  const config = await (await fetch(url+'/chat-config.js')).text()
  assert.match(config,/MoMA/)
  assert.ok(!config.includes(key))
  for(const stage of ['standalone','appreciation','reward','design']) {
    const r = await post('/api/chat',{...chat,stage})
    assert.equal((await r.json()).source,'model')
  }
  assert.deepEqual(calls,['独立聊天','独立聊天','鉴赏关','解锁奖励','设计关'])
  assert.equal((await fetch(url+'/moma.mjs')).status,404)
})
