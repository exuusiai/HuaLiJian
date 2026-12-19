// 默认离线。仅 --live 会将明确指定的测试 PNG 发送至 DeepSeek。
import { readFile, stat } from 'node:fs/promises'
import { artists } from './artists.mjs'
import { mondrian as m } from './mondrian.mjs'
import { requestLines, systemPrompt } from './review.mjs'

const [command = '--demo', mode = 'review', filename, question = ''] = process.argv.slice(2)
const unlocked = ['mondrian', 'monet']
const input = { mode, selected: mode === 'panel' ? unlocked : [m.id], lesson: m.id, unlocked, question }
const show = lines => lines.forEach(({id,text}) => console.log(artists[id].name + '　' + text))

if (command === '--prompt') {
  console.log(systemPrompt(input))
} else if (command === '--demo') {
  console.log('用浏览器打开「../web/index.html」，体验通关、领取奖励和进入设计关。')
} else if (command === '--live') {
  if (!['hint','review','panel'].includes(mode) || !filename)
    throw Error('用法　node demo.mjs --live review 自有测试画.png')
  if (!process.env.DEEPSEEK_API_KEY) throw Error('请在本地服务端配置 DEEPSEEK_API_KEY')
  const info = await stat(filename)
  if (!info.isFile() || info.size > 2900000) throw Error('请用小于 2.9 MB 的团队测试稿')
  const bytes = await readFile(filename)
  if (bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a') throw Error('需要 PNG 文件')
  const image = 'data:image/png;base64,' + bytes.toString('base64')
  show(await requestLines({ ...input, image }))
} else {
  throw Error('支持 --demo、--prompt 或 --live')
}
