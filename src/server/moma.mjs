// 中国移动 MoMA 赛场网关。密钥只能用于这个固定 HTTPS 地址。
import { createChatPost } from './chat.mjs'
export const endpoint = 'https://zhenze-huhehaote.cmecloud.cn/tokenplan/v1/chat/completions'
export const model = 'DeepSeek-V4.1-Flash'

const messages = {
  auth:'MoMA 未接受这枚 Key。请核对密钥、有效期和模型权限。',
  quota:'MoMA 额度不足，请核对比赛额度。',
  limit:'MoMA 正在限流，请稍后再试。',
  model:'网关未接受模型或请求参数，请核对比赛模型权限。',
  network:'暂时连不上 MoMA，请检查网络后重试。',
  timeout:'MoMA 响应超时，请稍后再试。',
  format:'MoMA 的回复不完整或格式有误，请重试。',
  check:'这次没有得到可显示的回复，请换一个绘画问题试试。',
  key:'请在连接页输入比赛发放的 MoMA API Key。',
}
const failure = code => Response.json({source:'error', error:code, message:messages[code]}, {
  status:code === 'auth' || code === 'key' ? 401 : code === 'limit' ? 429 : 502,
  headers:{'Cache-Control':'no-store'}
})

export function normalizeKey(value) {
  const key = typeof value === 'string' ? value.trim().replace(/^Bearer\s+/i,'') : ''
  if (!/^[\x21-\x7e]{8,1024}$/.test(key)) return ''
  return key
}

export function momaProvider({ apiKey, send = fetch, onFailure = () => {} }) {
  const key = normalizeKey(apiKey)
  const fail = code => { onFailure(code); throw Error(code) }
  return async function generate({ mode, order, system, question, stage, memory, history, signal }) {
    if (!key) return fail('key')
    if (mode !== 'chat' || order.length !== 1) return fail('model')
    const payload = {
      model, stream:false, max_tokens:1024,
      messages:[
        {role:'system',content:system},
        {role:'user',content:JSON.stringify({stage,memory,history,question})},
      ]
    }
    let response, data
    try {
      response = await send(endpoint, {
        method:'POST', redirect:'error', signal,
        headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},
        body:JSON.stringify(payload)
      })
      if (response.ok) data = await response.json()
    } catch {
      return fail(signal?.aborted ? 'timeout' : response?.ok ? 'format' : 'network')
    }
    if (!response.ok) return fail(({401:'auth',403:'auth',402:'quota',429:'limit',
      400:'model',404:'model',422:'model',408:'timeout',504:'timeout'})[response.status] || 'network')
    const choice = data?.choices?.[0]
    const content = choice?.message?.content
    if (typeof content !== 'string' || !content.trim() || content.includes(key) ||
        (choice.finish_reason && choice.finish_reason !== 'stop')) return fail('format')
    const raw = content.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'')
    try {
      const json = JSON.parse(raw)
      if (Array.isArray(json?.lines)) return json
    } catch {
      // 兼容不支持 JSON 模式的网关。只接收单行纯文本，仍走统一的角色、长度、审核检查。
      if (!/[{}[\]<>\r\n]/.test(raw) && raw.length <= 120) return {lines:[{id:order[0], text:raw}]}
    }
    return fail('format')
  }
}

// 仅本地成人联调。正式部署通过 createChatPost 注入宿主会话和审核服务。
export function createMomaChat(apiKey, send = fetch) {
  return async request => {
    let issue = 'check'
    const provider = momaProvider({apiKey,send,onFailure:code => { issue = code }})
    const post = createChatPost({
      getSession:async () => ({userId:'dev',allowAI:true,unlocked:['mondrian']}),
      screen:async (_,data) => !/https?:\/\/|<script|真实姓名|手机号码|家庭住址|sk-[a-z0-9_-]{8,}/i.test(JSON.stringify(data)),
      providers:{mondrian:provider}, providerTimeout:30000,
    })
    const result = await post(request)
    const body = await result.json()
    if (body.source !== 'model') return failure(issue)
    return Response.json({...body,provider:'MoMA',model},{headers:{'Cache-Control':'no-store'}})
  }
}
