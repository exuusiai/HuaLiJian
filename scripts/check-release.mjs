// 只读检查。默认核对最近一次 Git 提交，--staged 检查暂存区，--public 另查两个公开默认分支。
import assert from 'node:assert/strict'
import {execFileSync, spawnSync} from 'node:child_process'
import {devNull, tmpdir} from 'node:os'
import {posix} from 'node:path'

const flags = new Set(process.argv.slice(2))
const staged = flags.has('--staged')
const external = flags.has('--public')
assert(!(staged && external), '暂存区没有提交号，请分别运行两项检查')
const git = (...args) => execFileSync('git', args, {maxBuffer: 16 * 1024 * 1024})
const read = file => git('show', (staged ? ':' : 'HEAD:') + file)
const text = file => read(file).toString('utf8')
const files = new Set((staged ? git('ls-files', '-z') : git('ls-tree', '-rz', '--name-only', 'HEAD'))
  .toString('utf8').split('\0').filter(Boolean))
const repos = ['https://github.com/exuusiai/HuaLiJian', 'https://gitee.com/Adnachiel409/HuaLiJian']

for (const file of ['LICENSE', 'README.md', 'cover.png', '.env.example', 'package-lock.json',
  'src/web/index.html', 'src/server/chat-server.mjs', 'components/build.mjs', 'tests/verify/verify.mjs']) {
  assert(files.has(file) && read(file).length, '缺少文件或文件为空 ' + file)
}
for (const file of files) {
  if (file !== '.env.example') {
    assert(!/(^|\/)(node_modules\/|dist\/|\.env(?:\.|$)|\.little-museum\/|\.npmrc$|tests\/verify\/results\/)|\.(key|pem|p12|pfx)$/i.test(file), '请检查 ' + file)
  }
}
for (const line of text('.env.example').split('\n').filter(row => row && !row.startsWith('#'))) {
  assert(/^[A-Z_]+=$/.test(line), '配置样例只能保留空值')
}
const license = text('LICENSE')
assert.match(license, /^MIT License\s+Copyright \(c\) \d{4} .+/)
assert(license.includes('Permission is hereby granted') && license.includes('THE SOFTWARE IS PROVIDED "AS IS"'))
assert.equal(JSON.parse(text('package.json')).license, 'MIT')
const cover = read('cover.png')
assert(cover.length <= 8 * 1024 * 1024, '封面超过 8 MB')
assert.equal(cover.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'cover.png 格式有误')
for (const address of repos) assert(text('README.md').includes(address), 'README 缺少 ' + address)
let links = 0
for (const file of files) {
  if (!file.endsWith('.md')) continue
  const prose = text(file).replace(/^[\x60]{3}[^\n]*\n[\s\S]*?^[\x60]{3}/gm, '')
  for (const [, href] of prose.matchAll(/\]\(([^)\n]+)\)/g)) {
    if (/^(?:[a-z]+:|#)/i.test(href)) continue
    const to = posix.join(posix.dirname(file), decodeURIComponent(href.split('#')[0])).replace(/\/$/, '')
    assert(files.has(to) || [...files].some(name => name.startsWith(to + '/')), file + ' 链接无效 ' + href)
    links++
  }
}
const revision = staged ? '暂存区' : git('rev-parse', 'HEAD').toString().trim()
console.log(revision, files.size, '个文件，', links, '个本地链接，MIT，封面', cover.readUInt32BE(16), '×', cover.readUInt32BE(20))
console.log(files.has('deck.pdf') ? '已包含 deck.pdf，请另行核对赛事归档回执。' : '尚未包含路演文件 deck.pdf。')
if (external) {
  for (const address of repos) {
    // 在仓库外禁用凭据和提示，避免仅仓库管理员可读时误报。
    // 独立读取该地址的网络代理。不要带入 Git 用户、凭据助手、认证头或 URL 重写。
    const env = {PATH: process.env.PATH, GIT_TERMINAL_PROMPT: '0', GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: devNull}
    for (const key of ['HTTPS_PROXY', 'https_proxy', 'ALL_PROXY', 'all_proxy', 'NO_PROXY', 'no_proxy']) {
      if (process.env[key]) env[key] = process.env[key]
    }
    const proxy = spawnSync('git', ['config', '--get-urlmatch', 'http.proxy', address + '.git'], {encoding: 'utf8'})
    if (proxy.status === 0) {
      Object.assign(env, {GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'http.proxy', GIT_CONFIG_VALUE_0: proxy.stdout.trim()})
    }
    const refs = execFileSync('git', ['-c', 'credential.helper=', 'ls-remote', '--symref', address + '.git', 'HEAD', 'refs/heads/main'], {
      cwd: tmpdir(), encoding: 'utf8', timeout: 60000, env
    }).trim().split(/\r?\n/)
    assert(refs.includes('ref: refs/heads/main\tHEAD'), address + ' 默认分支不是 main')
    for (const name of ['HEAD', 'refs/heads/main']) {
      assert(refs.includes(revision + '\t' + name), address + ' 与本地提交不一致 ' + name)
    }
    console.log('可匿名读取，提交一致', address)
  }
}
