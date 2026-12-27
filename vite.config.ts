import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// @ts-ignore 纯 JS 模块
import { api } from './server.mjs'
import { EPISODES } from './src/content/episodes.ts'
/** 微信、微博、推特这些地方读链接时不跑脚本，所以每一集单独有一页写好标题和配图，人点开再跳进片子 */
const SITE = 'https://kadaliao.github.io/learn-politics/', esc = (s: string) => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
const page = (e: typeof EPISODES[number]) => { const t = esc(e.title), d = esc(`${e.sub}。一部会停下来等你选的短片，选哪边，后面就演哪边。`), img = `${SITE}og/${e.id}.jpg`, go = `../#/film/${e.id}`
  return `<!doctype html><html lang="zh-Hans"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}｜众</title><meta name="description" content="${d}"><link rel="canonical" href="${SITE}e/${e.id}.html"><link rel="apple-touch-icon" href="../icon-180.png">
<meta property="og:type" content="article"><meta property="og:site_name" content="众：一万个人的政治学"><meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><meta property="og:url" content="${SITE}e/${e.id}.html"><meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<script>location.replace('${go}')</script><style>body{margin:0;background:#f0b21b;color:#17181c;font:18px/1.6 sans-serif}a{color:inherit;display:block;max-width:900px;margin:8vh auto;padding:0 20px}img{width:100%}</style></head><body><a href="${go}"><img src="../og/${e.id}.jpg" alt=""><h1>${t}</h1><p>${d}</p></a></body></html>` }
export default defineConfig({
  base: './', plugins: [react(), { name: 'news', configureServer(s) { s.middlewares.use((q, r, n) => { if (!api(q, r)) n() }) } },
    { name: 'share-pages', apply: 'build', generateBundle() { for (const e of EPISODES) this.emitFile({ type: 'asset', fileName: `e/${e.id}.html`, source: page(e) }) } }],
  build: { target: 'es2022', chunkSizeWarningLimit: 1600, rollupOptions: { input: { main: 'index.html' } } },
})
