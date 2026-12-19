// 仅供本机成人开发联调。默认不调用模型。对外发布时由正式宿主挂载 chat.mjs。
import { museumAPI } from './museum-api.mjs'
import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { readFile, realpath } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { createChatPost } from './chat.mjs'
import { createMomaChat, normalizeKey, model } from './moma.mjs'
const files = new Set(['chat.html','chat-store.js','chat-ui.js','chat-config.js','chat.css',
  'index.html','attempt.js','atelier.js','voices.js','critique.js','chapters.js','app.js','catalog.js','extensions.js','rewards.js','appreciation.js','design.js','views.js','shell.css','bedroom.js','bedroom.css','paper.js','paper.css','museum.js','museum.css','modules/air.js','modules/book.js','modules/gallery.js','modules/night.js','starry/media.js','starry/brush.js','starry/unit.js'])
const mime = { html:'text/html', js:'text/javascript', css:'text/css' }

export function localChatServer(post = null, moma = null, options = {}) {
  const api= museumAPI({directory:options.directory,localChat:!post&&!moma})
  let connecting = false
  if (moma && normalizeKey(moma.key)) post = createMomaChat(normalizeKey(moma.key), moma.send)
  const config = moma ? { profileId:'moma-dev',endpoint:'/api/chat',provider:'MoMA',model,firstPerson:true } :
    { profileId:'dev',endpoint:'/api/chat' }
  return createServer(async (req,res) => {
    const origin = 'http://127.0.0.1:' + req.socket.localPort
    const end = (code, data = '', type = 'text/plain') => {
      res.writeHead(code,{ 'Cache-Control':'no-store', 'Content-Type':type+'; charset=utf-8',
        'X-Content-Type-Options':'nosniff', 'X-Frame-Options':'DENY' })
      res.end(data)
    }
    try {
      if ('http://' + req.headers.host !== origin) return end(403)
      const path = new URL(req.url,origin).pathname.slice(1) || 'index.html'
      if (['api/gallery','api/review','api/health'].includes(path)||path==='api/chat'&&!post&&!moma)
        return await api(req,res,origin)
      if(!moma&&!post&&path.startsWith('chat'))return end(404)
      if (moma && req.method === 'GET') {
        if (!post && path === 'chat.html') {
          res.writeHead(303,{Location:'/connect.html','Cache-Control':'no-store'})
          return res.end()
        }
        if (path === 'connect.html') {
          const html = await readFile(new URL('../web/connect.html',import.meta.url),'utf8')
          return end(200,post ? html.replace('href="/chat.html" hidden','href="/chat.html"') : html,'text/html')
        }
      }
      if ((path === 'api/chat' || (moma && path === 'api/connect')) && req.method === 'POST') {
        if (req.headers.origin !== origin) return end(403)
        let size = 0
        const chunks = []
        for await (const chunk of req) {
          if ((size += chunk.length) > 24576) return end(413)
          chunks.push(chunk)
        }
        if (path === 'api/connect') {
          if (connecting) return end(409,JSON.stringify({message:'另一次连接正在验证中。'}),'application/json')
          if (req.headers['content-type']?.split(';')[0] !== 'application/json') return end(415)
          let key
          try { key = normalizeKey(JSON.parse(Buffer.concat(chunks).toString()).key) } catch {}
          if (!key) return end(400,JSON.stringify({message:'请检查 MoMA Key 是否完整。'}),'application/json')
          const next = createMomaChat(key, moma.send)
          connecting = true
          try {
            const result = await next(new Request(origin+'/api/chat',{method:'POST',
              headers:{'Content-Type':'application/json'},body:JSON.stringify({
                artistId:'mondrian',stage:'standalone',question:'你好，为什么你画里的方块不一样大？'
              })}))
            if (result.ok) post = next
            return end(result.status,await result.text(),'application/json')
          } finally { connecting = false }
        }
        if (!post) return end(401,JSON.stringify({message:'请先连接 MoMA。'}),'application/json')
        const result = await post(new Request(origin+'/api/chat', {
          method:'POST', headers:{ 'Content-Type':req.headers['content-type'] || '' },
          body:Buffer.concat(chunks)
        }))
        return end(result.status,await result.text(),'application/json')
      }
      if (req.method !== 'GET') return end(404)
      // Only serve media below assets, never private profiles, server files or arbitrary scripts.
      if (path.startsWith('assets/')) {
        const name=decodeURIComponent(path)
        const mime={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2',mp3:'audio/mpeg',ogg:'audio/ogg',wav:'audio/wav'}
        const type=mime[name.split('.').pop().toLowerCase()]
        if (typeof type!=='string'||!/^assets\/(?:[a-zA-Z0-9_一-鿿 .-]+\/)*[a-zA-Z0-9_一-鿿 .-]+$/.test(name)||name.includes('..'))return end(404)
        const base=await realpath(new URL('../web/assets/',import.meta.url))
        const asset=await realpath(base+'/'+name.slice(7)).catch(()=>null)
        if(!asset?.startsWith(base+'/'))return end(404)
        return end(200,await readFile(asset),type)
      }
      if (!files.has(path)) return end(404)
      if (path === 'chat-config.js' && post)
        return end(200,'window.ArtChatConfig='+JSON.stringify(config),'text/javascript')
      const file = await readFile(new URL('../web/'+path,import.meta.url))
      if(path==='index.html')return end(200,file.toString().replace('<html lang="zh-CN">','<html lang="zh-CN" data-museum-api="local">'),'text/html')
      return end(200,file,mime[path.split('.').pop()])
    } catch { end(500) }
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const live = process.argv.includes('--live')
  const moma = process.argv.includes('--moma')
  if (moma && live) throw Error('请选择单一模型服务')
  if (live && !process.env.DEEPSEEK_API_KEY) throw Error('未配置 DEEPSEEK_API_KEY，请去掉 --live 使用本地示例')
  // 本机测试档案预先开放蒙德里安。简单格式过滤仅用于成人测试，正式宿主需替换审核和授权。
  const api = live ? createChatPost({
    getSession: async () => ({ userId:'dev',unlocked:['mondrian'],allowAI:true }),
    screen: async (_,data) => !/https?:\/\/|<script|真实姓名|手机号码|家庭住址/.test(JSON.stringify(data)),
  }) : null
  const server = localChatServer(api, moma ? { key:process.env.MOMA_API_KEY } : null)
  const arg=process.argv.find(a=>a.startsWith('--port='))
  const port=arg?Number(arg.slice(7)):0
  const launch = process.argv.includes('--open') && !moma && !live
  function openHome(base) {
    if(!launch||process.platform!=='darwin')return
    const opener=spawn('/usr/bin/open',[base+'/index.html'],{stdio:'ignore'})
    opener.on('error',()=>console.log('请在浏览器打开 '+base+'/index.html'))
  }
  server.on('error',async error=>{
    if(launch&&error.code==='EADDRINUSE'&&port){
      const existing='http://127.0.0.1:'+port
      try{
        const health=await (await fetch(existing+'/api/health',{signal:AbortSignal.timeout(1500),redirect:'error'})).json()
        if(health?.app==='little-museum'&&health.version===1&&health.chat==='closed'){
          console.log('小小美术馆已启动，正在打开首页。')
          openHome(existing)
          return
        }
      }catch{}
      console.error('端口 '+port+' 已被占用。可以双击「小小美术馆-Demo.html」使用离线版。')
    }else console.error('无法启动小小美术馆。',error.message)
    process.exitCode=1
  })
  server.listen(port,'127.0.0.1',() => {
    const base = 'http://127.0.0.1:' + server.address().port
    console.log(moma ? '中国移动 MoMA · '+model+' · '+base+'/connect.html' :
      live ? '成人在线联调 · 会调用模型' : '小小美术馆 · 本机服务已启动。请保留此窗口，按 Control + C 可停止。')
    openHome(base)
    console.log('应用首页 ' + base+'/index.html\n关卡 ' + base+'/index.html#levels')
    if(moma||live)console.log('独立联调 '+base+'/chat.html')
  })
}
