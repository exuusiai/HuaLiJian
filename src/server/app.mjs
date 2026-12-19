// Node 20+ 服务端。由宿主提供登录、作品存储、内容审核，浏览器只提交版本号和操作。
import { artists } from './artists.mjs'
import { requestLines, speakers, systemPrompt, readLines } from './review.mjs'

function respond(data, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
}

function local(mode, action, versionId) {
  // 不虚构看过作品。固定提示不标成模型返回，更不据此改变关卡状态。
  return respond({ source: 'local', versionId, lines: [], message: mode === 'hint'
    ? action : '现在可以先选自己喜欢的版本，稍后再请艺术家看。' })
}

export function createArtistPost({
  getSession, loadVersion, screen, lastReply, apiKey, send,
  profiles = artists, providers = {}, panelProvider,
}) {
  return async function POST(request) {
    if (request.method !== 'POST') return respond({ error: 'method' }, 405)
    if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json')
      return respond({ error: 'json_required' }, 415)
    let session
    try { session = await getSession(request) } catch { return respond({ error: 'session' }, 503) }
    if (!session?.userId) return respond({ error: 'login' }, 401)
    const body = await request.json().catch(() => null)
    if (!body || typeof body !== 'object' ||
        Object.keys(body).some(k => !['mode', 'selected', 'versionId', 'question'].includes(k)))
      return respond({ error: 'bad_input' }, 400)
    const { mode, selected, versionId, question = '' } = body
    if (mode === 'chat' || typeof mode !== 'string' || typeof question !== 'string' || question.length > 160 ||
        typeof versionId !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(versionId))
      return respond({ error: 'bad_input' }, 400)
    const input = { mode, selected, question, unlocked: session.unlocked, lesson: session.lesson,
      profiles, inkName: session.inkName, tryAction: session.tryAction }
    try { speakers(input) } catch { return respond({ error: 'selection' }, 403) }

    const fallback = () => local(mode, session.tryAction ?? profiles[selected[0]].try, versionId)
    if (session.allowAI !== true || typeof screen !== 'function') return fallback()
    try {
      const work = await loadVersion(session.userId, versionId)
      if (!work || work.ownerId !== session.userId || work.versionId !== versionId)
        return respond({ error: 'artwork' }, 404)
      if (mode === 'hint' && work.lesson !== session.lesson)
        return respond({ error: 'lesson' }, 403)
      if (!work.cleanThumbnail) return fallback()
      input.image = work.cleanThumbnail
      if (mode === 'review' && question && lastReply) {
        input.previousReply = await lastReply(session.userId, versionId, selected[0]) ?? ''
      }
      if (await screen('input', {
        image: input.image, question, previousReply: input.previousReply ?? ''
      }) !== true) return fallback()
      // 服务端按艺术家选择实现。圆桌只调用一次，所有适配器使用同一套输出检查。
      const provider = mode === 'panel' ? panelProvider :
        Object.hasOwn(providers, selected[0]) ? providers[selected[0]] : undefined
      const lines = provider ? readLines(input, JSON.stringify(await provider({
        mode, order: speakers(input), system: systemPrompt(input), image: input.image,
        question, previousReply: input.previousReply ?? '', signal: AbortSignal.timeout(10000),
      }))) : await requestLines(input, { apiKey, send })
      if (await screen('output', { lines }) !== true) return fallback()
      return respond({ source: 'model', versionId, lines })
    } catch {
      return fallback()
    }
  }
}
