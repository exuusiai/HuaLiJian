// 从仓库根运行 node tests/verify/verify.mjs doctor|build|all|区域名
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync,readdirSync,rmSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve} from 'node:path'
import {project,main,demo,maps,evidence,digest,launch,output} from './common.mjs'
import catalog from '../../src/web/catalog.js'
const tasks={home:'home-levels',starry:'starry-night',access:'access',collection:'collection',air:'air',jury:'jury',book:'book',gallery:'gallery',storage:'storage',journey:'multi-surface-journeys'}
const target=process.argv[2]||'doctor'
const read=p=>readFileSync(p,'utf8')
const run=(args,env=process.env)=>{
 const r=spawnSync(process.execPath,args,{cwd:main,env,stdio:'inherit'})
 if(r.error)throw r.error
 assert.equal(r.status,0,args.join(' '))
}
function build(folder){
 const env={...process.env}
 if(folder)env.MUSEUM_OUTPUT=folder
 else delete env.MUSEUM_OUTPUT
 for(const file of ['../../components/build.mjs','integrations/build.mjs','pack.mjs'])run([file],env)
}
async function doctor(){
 const temp=mkdtempSync(resolve(tmpdir(),'museum-doctor-'))
 const sha256=digest(demo)
 try{
  build(temp)
  for(const part of ['air','book','gallery']){
   const file='components/'+part+'.html'
   assert.equal(digest(resolve(project,'dist',file)),digest(resolve(temp,file)),file+' 过期，请先 npm run build')
  }
  for(const id of ['air','book','gallery','night']){
   const file='modules/'+id+'.js'
   assert.equal(digest(resolve(main,file)),digest(resolve(temp,file)),file+' 过期，请先 build')
  }
  assert.equal(sha256,digest(resolve(temp,'小小美术馆-Demo.html')),'离线包过期，请先 build')
 }finally{rmSync(temp,{recursive:true,force:true})}
 assert.deepEqual(catalog.units.map(u=>u.unitId),['starry-night'])
 assert.deepEqual(Object.keys(catalog.inks),['vangogh-swirl'])
 assert.doesNotMatch(read(demo),/mondrian-first-look|mondrian-geometry|一小块黄色|几何构成笔墨|方块笔|ink-grid/)
 const portraits=Object.values(catalog.artists).map(a=>{
   const hash=digest(resolve(main,a.avatars.default))
   assert.equal(hash,digest(resolve(project,'components/citrus-atelier-walk/artists',a.number+'.webp')),a.name)
   return hash
 })
 assert.equal(new Set(portraits).size,18)
 const index=read(resolve(maps,'README.md'))
 const files=readdirSync(maps).filter(f=>f.endsWith('.md'))
 for(const name of [...Object.values(tasks),'performance'])assert(files.includes(name+'.md')&&index.includes('('+name+'.md)'),name)
 for(const f of files){
   const data=read(resolve(maps,f)).trimEnd().split('\n')
   assert(data.length>=30&&data.length<=40,f+' 行数 '+data.length)
   assert.deepEqual(data.filter(l=>l.startsWith('#')),['## Sub-features','## How to get to it (user POV)','## 怎么验证','## Gotchas'],f)
   for(const [_,href] of data.join('\n').matchAll(/\]\(([^)]+\.md)\)/g))assert(existsSync(resolve(maps,href)),href)
 }
 const b=await launch()
 const result={time:new Date().toISOString(),sha256,version:b.version(),maps:files.length,portraits:portraits.length}
 await b.close()
 output('doctor.json',result)
 console.log('doctor 通过',result)
 return result
}
function performance(){
 const sample=label=>JSON.parse(read(resolve(evidence,'bench-'+label+'.json')))
 const a=sample('before'),b=sample('after')
 assert.equal(b.sha256,digest(demo),'新版不是当前包')
 for(const k of ['viewport','platform','arch','cpu','version','chrome','browser'])assert.deepEqual(a[k],b[k],k)
 assert(a.rows.length>=49)
 assert.deepEqual(a.rows.map(r=>[r.iteration,r.name]),b.rows.map(r=>[r.iteration,r.name]))
 const median=(s,k,f)=>{const v=s.rows.filter(r=>r.name===k).map(r=>r[f]).sort((x,y)=>x-y);assert(v.length>=7&&v.every(Number.isFinite));return (v[Math.floor(v.length/2)]+v[Math.floor((v.length-1)/2)])/2}
 console.table([...new Set(b.rows.map(r=>r.name))].map(name=>({name,beforeMs:median(a,name,'ms'),afterMs:median(b,name,'ms'),beforeRSS:median(a,name,'rssMiB'),afterRSS:median(b,name,'rssMiB')})))
}
assert(['doctor','all','build','performance',...Object.keys(tasks)].includes(target),'可用检查 '+Object.keys(tasks).join(' '))
if(target==='build')build()
const stamp=await doctor()
if(target==='performance')performance()
if(target==='all'){
 const suites=['../server','../../tests/contracts','../../components/tests'].flatMap(dir=>readdirSync(resolve(main,dir)).filter(f=>f.endsWith('.test.mjs')).map(f=>dir+'/'+f))
 run(['--test','--test-reporter=spec',...suites])
}
if(target==='all'||Object.hasOwn(tasks,target)){
 const {check}=await import('./browser.mjs')
 const names=target==='all'?Object.keys(tasks):[target]
 for(const k of names)console.log('小页',tasks[k],read(resolve(maps,tasks[k]+'.md')).split('## 怎么验证')[1].split('##')[0].trim())
 await check(names,stamp,target)
}
