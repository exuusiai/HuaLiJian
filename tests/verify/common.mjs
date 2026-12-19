import {chromium} from 'playwright'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
export const project=fileURLToPath(new URL('../..',import.meta.url))
export const main=resolve(project,'src/web')
export const demo=resolve(project,'dist/小小美术馆-Demo.html')
export const maps=resolve(project,'.agents/skills/verify-museum/references/features')
export const evidence=resolve(process.env.EVIDENCE||resolve(project,'tests/verify/results'))
export const digest=path=>createHash('sha256').update(readFileSync(path)).digest('hex')
export const launch=(args=[])=>chromium.launch({channel:process.env.CHANNEL||'chrome',headless:true,args:['--mute-audio',...args]})
export const url=(path=demo)=>pathToFileURL(path).href
export function output(name,data) {
 mkdirSync(evidence,{recursive:true})
 writeFileSync(resolve(evidence,name),typeof data==='string'?data:JSON.stringify(data,null,2)+'\n')
}
