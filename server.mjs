// 静态服务 + 时事抓取。node server.mjs [端口]
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const ROOT = path.dirname(fileURLToPath(import.meta.url)), DIST = path.join(ROOT, 'dist'), CACHE = path.join(ROOT, '.news-cache.json'), SNAP = path.join(ROOT, 'public/data/news.json')
export const FEEDS = [
  ['BBC 中文', 'https://feeds.bbci.co.uk/zhongwen/simp/rss.xml'], ['德国之声', 'https://rss.dw.com/rdf/rss-chi-all'], ['法广', 'https://www.rfi.fr/cn/rss'], ['联合国新闻', 'https://news.un.org/feed/subscribe/zh/news/all/rss.xml'],
  ['中新网', 'https://www.chinanews.com.cn/rss/world.xml'], ['纽约时报中文', 'https://cn.nytimes.com/rss/'], ['半岛电视台', 'https://www.aljazeera.com/xml/rss/all.xml'], ['BBC World', 'https://feeds.bbci.co.uk/news/world/rss.xml'], ['NHK', 'https://www3.nhk.or.jp/rss/news/cat6.xml'],
]
const ent = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
const clean = s => (s ?? '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&#x([\da-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&(\w+);/g, (m, k) => ent[k] ?? m).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
export function parse(xml, src) {
  return [...xml.matchAll(/<(item|entry)[\s>]([\s\S]*?)<\/\1>/g)].map(m => { const g = t => m[2].match(new RegExp(`<${t}(?:\\s[^>]*)?>([\\s\\S]*?)</${t}>`))?.[1], d = Date.parse(clean(g('pubDate') ?? g('dc:date') ?? g('published') ?? g('updated')))
    const u = clean(g('link')) || m[2].match(/<link[^>]*href="([^"]+)"/)?.[1] || ''
    return { src, title: clean(g('title')), sum: clean(g('description') ?? g('summary')).slice(0, 180), url: /^https?:\/\//.test(u) ? u : '', at: Number.isFinite(d) ? d : 0 } }).filter(x => x.title && x.url)
}
let mem = null, busy = null
async function pull() {
  const now = Date.now(), res = await Promise.allSettled(FEEDS.map(async ([n, u]) => { const r = await fetch(u, { signal: AbortSignal.timeout(9000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; rss-reader)' } }); if (!r.ok) throw new Error(n + ' ' + r.status); return parse(await r.text(), n) }))
  const seen = new Set(), items = res.flatMap(r => r.status === 'fulfilled' ? r.value.sort((a, b) => b.at - a.at).slice(0, 40) : []).filter(x => x.at < now + 36e5 && !seen.has(x.title) && seen.add(x.title)).sort((a, b) => b.at - a.at)
  const ok = FEEDS.filter((_, i) => res[i].status === 'fulfilled').map(f => f[0]), bad = FEEDS.filter((_, i) => res[i].status !== 'fulfilled').map(f => f[0])
  if (!items.length) throw new Error('所有来源都没有响应')
  mem = { at: now, live: true, ok, bad, items }; fs.writeFile(CACHE, JSON.stringify(mem), () => {}); return mem
}
async function news(force) {
  if (!mem) try { mem = JSON.parse(fs.readFileSync(CACHE, 'utf8')) } catch {}
  if (mem && !force && Date.now() - mem.at < 15 * 6e4) return mem
  try { return await (busy ??= pull().finally(() => { busy = null })) } catch (e) { const old = mem ?? (fs.existsSync(SNAP) ? JSON.parse(fs.readFileSync(SNAP, 'utf8')) : { at: 0, items: [], ok: [], bad: [] }); return { ...old, live: false, error: String(e.message ?? e) } }
}
export function api(q, r) {
  const u = new URL(q.url, 'http://x'); if (u.pathname !== '/api/news') return false
  news(u.searchParams.has('force')).then(d => { r.setHeader('content-type', 'application/json; charset=utf-8'); r.end(JSON.stringify(d)) }); return true
}
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2', m4a: 'audio/mp4', mp4: 'video/mp4', jpg: 'image/jpeg', png: 'image/png', bin: 'application/octet-stream', vtt: 'text/vtt' }
function serve(q, r) {
  if (api(q, r)) return
  let p; try { p = decodeURIComponent(new URL(q.url, 'http://x').pathname) } catch { r.writeHead(400).end(); return }
  let f = path.normalize(path.join(DIST, p)); if (f !== DIST && !f.startsWith(DIST + path.sep)) { r.writeHead(403).end(); return }
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!fs.existsSync(f)) { r.writeHead(404).end('没有这个页面'); return }
  const s = fs.statSync(f), h = { 'content-type': MIME[path.extname(f).slice(1)] ?? 'application/octet-stream', 'accept-ranges': 'bytes', 'cache-control': /assets|fonts/.test(f) ? 'max-age=604800' : 'no-cache' }, m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range ?? '')
  if (m && (m[1] || m[2])) { const a = m[1] ? +m[1] : s.size - +m[2], b = m[1] && m[2] ? Math.min(+m[2], s.size - 1) : s.size - 1; if (a > b || a >= s.size) { r.writeHead(416, { 'content-range': `bytes */${s.size}` }).end(); return } r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${b}/${s.size}`, 'content-length': b - a + 1 }); fs.createReadStream(f, { start: a, end: b }).pipe(r) }
  else { r.writeHead(200, { ...h, 'content-length': s.size }); fs.createReadStream(f).pipe(r) }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = +(process.argv[2] ?? process.env.PORT ?? 4680)
  if (process.argv[2] === 'snapshot') { const d = await pull(); fs.writeFileSync(SNAP, JSON.stringify({ ...d, live: false })); console.log('快照', d.items.length, '条，可用', d.ok.join('、'), '，失败', d.bad.join('、') || '无') }
  else http.createServer(serve).listen(port, '127.0.0.1', () => console.log(`众 已经开门：http://127.0.0.1:${port}`))
}
