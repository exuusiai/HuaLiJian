// 仅挂载在主程序的 127.0.0.1 服务。兼容漫游画廊的画框与素材接口。
// 浏览器 Cookie 区分本机画廊，文件路径不对外提供静态访问。
import {mkdir,stat,readdir,readFile,writeFile,rename,unlink} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
import {homedir} from 'node:os'
import {join} from 'node:path'
import panel from '../web/voices.js'

const maxBytes=16*1024*1024
const galleryRoot=join(homedir(),'.little-museum','gallery')
const media=buffer=>{
 if(buffer.length<12)return null
 if(buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return 'image/png'
 if(buffer[0]===255&&buffer[1]===216&&buffer[2]===255)return 'image/jpeg'
 if(buffer.toString('ascii',0,4)==='RIFF'&&buffer.toString('ascii',8,12)==='WEBP')return 'image/webp'
 return null
}
async function bodyOf(req,max){
 const chunks=[]
 let length=0
 for await(const chunk of req){
   length+=chunk.length
   if(length>max)return null
   chunks.push(chunk)
 }
 return Buffer.concat(chunks)
}
function validReview(q){
 const stats=q?.stats,people=q?.ids
 const short=v=>typeof v==='string'&&v.length<=10&&!/[<>\s]/.test(v)
 return Array.isArray(people)&&people.length>=1&&people.length<=3&&
   new Set(people).size===people.length&&people.every(id=>panel.artists.includes(id))&&
   stats&&[stats.color,stats.second||'',stats.place,stats.axis,stats.yellow||''].every(short)&&
   Number.isFinite(stats.space)&&stats.space>=0&&stats.space<=1
}
export function museumAPI({directory=galleryRoot,localChat=true}={}){
 return async function(req,res,origin){
   const url=new URL(req.url,origin),path=url.pathname
   const finish=(status,body,mime='application/json; charset=utf-8')=>{
     res.writeHead(status,{'Content-Type':mime,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
     'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",'Cross-Origin-Resource-Policy':'same-origin'})
     res.end(Buffer.isBuffer(body)?body:JSON.stringify(body))
   }
   const error=(status,message)=>finish(status,{message})
   if(req.headers.origin&&req.headers.origin!==origin||req.headers['sec-fetch-site']==='cross-site'||
     req.method!=='GET'&&req.headers.origin!==origin)return error(403,'仅允许本机应用请求')
   if(path==='/api/health'&&req.method==='GET')return finish(200,{app:'little-museum',version:1,gallery:true,review:'local',chat:localChat?'closed':'configured'})
   if(localChat&&path==='/api/chat')return error(403,'独立对话未开放')
   if(path==='/api/review'){
     if(req.method!=='POST')return error(405,'请使用 POST')
     if(req.headers['content-type']?.split(';')[0]!=='application/json')return error(415,'请提交 JSON')
     const bytes=await bodyOf(req,24576)
     if(!bytes)return error(413,'请求过大')
     let q
     try{q=JSON.parse(bytes)}catch{return error(400,'内容无法读取')}
     if(!validReview(q))return error(400,'请检查评审团和画作信息')
     return finish(200,{source:'local',...panel.local(q)})
   }
   if(path!=='/api/gallery')return error(404,'接口不存在')
   const {searchParams:params}=url
   const assets=params.get('library')==='1',slot=params.get('slot')
   const pattern=assets?/^[0-9]{10,16}-[a-f0-9-]{32,38}$/:/^(?:[0-9]|1[0-8])$/
   if(slot!=null&&!pattern.test(slot))return error(400,'无效编号')
   let profile=req.headers.cookie?.match(/(?:^|; *)museum_gallery=([a-f0-9]{32})(?:;|$)/)?.[1]
   if(!profile){
     profile=randomUUID().replaceAll('-','')
     res.setHeader('Set-Cookie','museum_gallery='+profile+'; Path=/api/gallery; HttpOnly; SameSite=Strict; Max-Age=31536000')
   }
   const dir=join(directory,profile,assets?'library':'frames')
   const list=async()=>readdir(dir).catch(e=>{if(e.code==='ENOENT')return [];throw e})
   if(req.method==='GET'&&slot===null){
     const frames=Object.create(null)
     for(const name of await list()){
       if(!name.endsWith('.art'))continue
       const id=name.slice(0,-4)
       if(!pattern.test(id))continue
       const {size,mtimeMs}=await stat(join(dir,name)).catch(()=>({}))
       if(size!=null)frames[id]=size?Math.trunc(mtimeMs).toString(36):null
     }
     return finish(200,{frames})
   }
   if(slot===null)return error(400,'缺少编号')
   const file=join(dir,slot+'.art')
   if(req.method==='GET'){
     const data=await readFile(file).catch(e=>{if(e.code==='ENOENT')return null;throw e})
     if(!data?.length||!media(data))return error(404,'没有画作')
     return finish(200,data,media(data))
   }
   if(!['PUT','DELETE'].includes(req.method))return error(405,'不支持此请求')
   if(req.headers['x-gallery']!=='1')return error(403,'缺少画廊标识')
   let data=Buffer.alloc(0)
   if(req.method==='PUT'){
     if(Number(req.headers['content-length'])>maxBytes)return error(413,'文件超过 16 MB')
     data=await bodyOf(req,maxBytes)
     if(!data)return error(413,'文件超过 16 MB')
     if(!media(data)||req.headers['content-type']?.split(';')[0]!==media(data))return error(415,'请使用 PNG、JPEG 或 WebP')
   }else if(assets){
     await unlink(file).catch(e=>{if(e.code!=='ENOENT')throw e})
     return finish(200,{ok:true})
   }
   // 画框的空文件也是记录，表示画已取下。删除记录会导致内置示例再次出现。
   await mkdir(dir,{recursive:true,mode:0o700})
   const temp=join(dir,randomUUID()+'.tmp')
   try{
     await writeFile(temp,data,{flag:'wx',mode:0o600})
     await rename(temp,file)
   }finally{await unlink(temp).catch(()=>{})}
   return finish(200,{ok:true})
 }
}
