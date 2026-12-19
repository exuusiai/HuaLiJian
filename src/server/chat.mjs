// 纯文字接口 POST /api/chat。服务端决定身份、授权、活动上下文和可用角色。
import { artists } from './artists.mjs'
import { speakers, systemPrompt, requestLines, readLines } from './review.mjs'
import * as shared from '../web/chat-store.js'
const rules = shared.default ?? globalThis.ArtChatStore

export function createChatPost({ getSession, screen, apiKey, send, profiles = artists, providers = {}, providerTimeout = 10000 }) {
  return async function post(request) {
    const reply = (status = 200, body = { source:'local' }) =>
      Response.json(body, { status, headers:{ 'Cache-Control':'no-store' } })
    if (request.method !== 'POST') return reply(405)
    if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return reply(415)
    const raw = await request.text()
    if (raw.length > 8192) return reply(413)
    let body, session
    try { body = JSON.parse(raw) } catch { return reply(400) }
    if (!body || typeof body !== 'object' ||
        Object.keys(body).some(k => !['artistId','stage','history','question','memory'].includes(k)) ||
        typeof body.question !== 'string' || !body.question.trim() || body.question.length > 160 ||
        typeof body.artistId !== 'string' || !Object.hasOwn(profiles,body.artistId) ||
        !Object.hasOwn(rules.stages,body.stage)) return reply(400)
    try { session = await getSession(request) } catch { return reply(503) }
    if (!session?.userId) return reply(401)
    if (session.allowAI !== true || typeof screen !== 'function') return reply(403)
    const artistId = body.artistId
    const stage = session.stage ?? body.stage
    if (!Object.hasOwn(rules.stages, stage)) return reply(400)
    const input = { mode:'chat', selected:[artistId], unlocked:session.unlocked, profiles,
      stage:rules.stages[stage], question:body.question.trim(), memory:rules.preferences(body.memory),
      history:rules.history(body.history).slice(-4).map(({q,a}) => ({q,a:rules.voice(a,artistId,q)})) }
    try { speakers(input) } catch { return reply(403) }
    if (rules.privateText(input.question) || input.history.some(t => rules.privateText(t.q + ' ' + t.a))) return reply()
    try {
      const { stage, question, memory, history } = input
      const data = { stage, question, memory, history }
      if (await screen('input', data) !== true) return reply()
      const lines = Object.hasOwn(providers, artistId)
        ? readLines(input, JSON.stringify(await providers[artistId]({
          ...data, mode:'chat', order:[artistId], system:systemPrompt(input), signal:AbortSignal.timeout(providerTimeout)
        })))
        : await requestLines(input, { apiKey, send })
      if (await screen('output', {lines}) !== true || rules.privateText(lines[0].text)) return reply()
      return reply(200, { source:'model', text:rules.voice(lines[0].text,artistId,input.question) })
    } catch { return reply() }
  }
}
