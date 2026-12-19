import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,rm,readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {randomUUID} from 'node:crypto'
import {once} from 'node:events'
import {localChatServer} from './chat-server.mjs'

// 每次测试使用独立的画廊目录和临时端口。绝不读取演示账户或真实画作。
async function fixture(t){
 const directory=await mkdtemp(join(tmpdir(),'little-museum-test-'))
 const server=localChatServer(null,null,{directory})
 t.after(async()=>{
   server.closeAllConnections()
   await new Promise(resolve=>server.close(resolve))
   await rm(directory,{recursive:true,force:true})
 })
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 const origin='http://127.0.0.1:'+server.address().port
 const request=(path,init={})=>fetch(origin+path,{...init,headers:{Origin:origin,...init.headers}})
 const post=(path,body)=>request(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 return {request,post}
}
test('本机入口与四个工作区均可加载，接口只接收同源请求',async t=>{
 const {request}=await fixture(t)
 const health=await (await request('/api/health')).json()
 assert.deepEqual(health,{app:'little-museum',version:1,gallery:true,review:'local',chat:'closed'})
 const home=await (await request('/')).text()
 assert.match(home,/data-museum-api="local"/)
 for(const url of ['/starry/unit.js','/starry/brush.js','/starry/media.js','/modules/air.js','/modules/book.js','/modules/gallery.js','/modules/night.js']){
   const res=await request(url)
   assert.equal(res.status,200,url)
   assert.match(res.headers.get('Content-Type'),/javascript/)
   await res.arrayBuffer()
 }
 assert.equal((await request('/api/gallery',{headers:{Origin:'https://example.org'}})).status,403)
 assert.equal((await request('/chat-server.mjs')).status,404)
 assert.equal((await request('/modules/nonexistent.js')).status,404)
})
test('星月夜接入正式选关，三个环节自动衔接，退出菜单不含下一段按钮',async t=>{
 const {request}=await fixture(t)
 const res=await request('/modules/night.js')
 const source=(await res.text()).trim()
 const scene=JSON.parse(source.slice('window.MuseumModules.night='.length,-1))
 assert.match(scene,/id="exitMenu"/)
 for(const id of ['choose','toRoom','stay','keepPainting','exhibit','save','paint'])assert.ok(scene.includes('id="'+id+'"')||scene.includes("'"+id+"'"),id)
 for(const next of [1,2,3])assert.ok(scene.includes('autoAdvance('+next+')'))
 assert.doesNotMatch(scene,/id="next"|下一步|下一关|点亮星月夜/)
})
test('正式版只接受梵高的评审，展示中的其他艺术家和独立对话均不能绕过限制',async t=>{
 const {post}=await fixture(t)
 const ids=['vangogh']
 const stats={color:'金黄',second:'蓝色',axis:'横着',place:'中间',space:.4}
 const res=await post('/api/review',{ids,stats})
 assert.equal(res.status,200)
 const data=await res.json()
 assert.equal(data.source,'local')
 assert.deepEqual(data.notes.map(x=>x.id),ids)
 assert.deepEqual(data.lines.slice(0,3).map(x=>x.id),ids)
 assert.equal((await post('/api/review',{ids:['vangogh','vangogh'],stats})).status,400)
 assert.equal((await post('/api/review',{ids,stats:{...stats,space:2}})).status,400)
 const chat=await post('/api/chat',{artistId:'mondrian',stage:'standalone',question:'为什么画方块？'})
 assert.equal(chat.status,403)
 for(const name of ['monet','matisse','qibaishi','hokusai','mondrian']){
   assert.equal((await post('/api/review',{ids:[name],stats})).status,400)
   assert.equal((await post('/api/review',{ids:['vangogh',name],stats})).status,400)
 }
})
test('挂画、重新打开、取画和独立素材库，其他浏览器读取不到画作',async t=>{
 const {request}=await fixture(t)
 const library=Date.now()+'-'+randomUUID()
 const path='/api/gallery'
 const init=await request(path)
 const cookie=init.headers.get('Set-Cookie').split(';')[0]
 assert.deepEqual(await init.json(),{frames:{}})
 const artBytes=await readFile(new URL('../web/assets/monet.jpg',import.meta.url))
 const act=(key,method='GET',body)=>request(path+key,{method,body,headers:{cookie,'Content-Type':'image/jpeg','X-Gallery':'1'}})
 const frame='?slot=1',file='?library=1&slot='+library
 assert.equal((await act('?slot=19','PUT',artBytes)).status,400)
 assert.equal((await act(frame,'PUT','无效图片')).status,415)
 assert.equal((await request(path+frame,{headers:{cookie},method:'DELETE'})).status,403)
 for(const key of [frame,file]){
   assert.equal((await act(key,'PUT',artBytes)).status,200)
   const response=await act(key)
   assert.equal(response.headers.get('Content-Type'),'image/jpeg')
   assert.ok(artBytes.equals(Buffer.from(await response.arrayBuffer())))
   assert.equal((await request(path+key)).status,404)
 }
 assert((await (await act('')).json()).frames[1])
 assert((await (await act('?library=1')).json()).frames[library])
 for(const key of [frame,file])assert.equal((await act(key,'DELETE')).status,200)
 assert.equal((await act(frame)).status,404)
 assert.deepEqual((await (await act('')).json()).frames,{'1':null})
 assert.deepEqual((await (await act('?library=1')).json()).frames,{})
})

