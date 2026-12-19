import {launch,output} from './common.mjs'
import {report,seed} from './kit.mjs'
const groups={home:'night',starry:'night',access:'studio',collection:'studio',air:'studio',jury:'studio',book:'album',gallery:'album',storage:'album',journey:'album'}
export async function check(names,stamp,target){
 const browser=await launch(['--use-fake-device-for-media-stream'])
 const done=[]
 const save=(status,failed)=>output(target+'-result.json',{stamp,seed,status,done,failed,report})
 try{
   for(const k of names){
     save('running')
     console.log('检查',k)
     const suite=await import('./'+groups[k]+'.mjs')
     await suite[k](browser)
     done.push(k)
   }
   save('passed')
   console.log('通过',done.join('、'),'，共',report.length,'组证据')
 }catch(e){
   save('failed',String(e).slice(0,500))
   throw e
 }finally{await browser.close()}
}
