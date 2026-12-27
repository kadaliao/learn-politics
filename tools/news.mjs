// 抓一次新闻，存进 public/data/news.json：node tools/news.mjs
// 只留标题、出处、链接和时间。摘要用来贴概念标签，贴完就丢掉，不转载。
import fs from 'node:fs'
import { createServer } from 'vite'
import { pull } from '../server.mjs'
const v = await createServer({ configFile: false, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
try {
  const { tagsOf, placeOf } = await v.ssrLoadModule('/src/content/tags.ts'), d = await pull()
  const items = d.items.map(({ src, title, sum, url, at }) => ({ src, title, url, at, tags: tagsOf(title + ' ' + sum), iso: placeOf(title) ?? placeOf(sum) })).filter(x => x.tags.length)
  if (items.length < 10) throw new Error('只取到 ' + items.length + ' 条，不覆盖旧的')
  fs.writeFileSync(new URL('../public/data/news.json', import.meta.url), JSON.stringify({ at: d.at, live: false, ok: d.ok, bad: d.bad, items }))
  console.log(items.length, '条，可用', d.ok.join('、'), '，失败', d.bad.join('、') || '无')
} finally { await v.close() }
