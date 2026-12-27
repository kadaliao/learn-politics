// 分享预览图：每集一张 1200×630，首页一张，再加一个桌面图标。先开 vite（5199），再 node tools/og.mjs [ep7 home …]
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const base = 'http://127.0.0.1:5199', pick = process.argv.slice(2), all = ['home', 'icon', ...Array.from({ length: 14 }, (_, i) => 'ep' + (i + 1))], L = pick.length ? pick : all
fs.mkdirSync('public/og', { recursive: true })
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--hide-scrollbars', '--mute-audio'] }), p = await b.newPage()
for (const k of L) {
  if (k === 'icon') { await p.setViewport({ width: 180, height: 180 }); const svg = decodeURIComponent(fs.readFileSync('index.html', 'utf8').match(/data:image\/svg\+xml,([^"]+)/)[1]); await p.setContent(`<style>*{margin:0}svg{display:block;width:180px;height:180px}</style>${svg}`); await p.screenshot({ path: 'public/icon-180.png' }); continue }
  await p.setViewport({ width: 1200, height: 630 })
  if (k === 'home') { await p.goto(base + '/?film=ep1', { waitUntil: 'load' }); await p.waitForFunction('window.ready===true', { timeout: 40000 }); await p.evaluate(() => { const d = document.querySelector('.x-cover'); window.seek(window.film.dur - 1); document.querySelector('.x-end').style.display = 'none'; const s = window.st; s.cam = { ...s.cam, x: -52, y: 0, z: 0, dist: 400, az: 0, el: 1.2 }; s.frame(1 / 30); d.style.visibility = 'visible'; d.className = 'x-cover'; d.innerHTML = '<h1>一万个人<br>的政治学</h1><p>同一个广场，同一万个人，<br>换一种站法，就是换一种政体</p>' }) }
  else { await p.goto(`${base}/?film=${k}`, { waitUntil: 'load' }); await p.waitForFunction('window.ready===true', { timeout: 40000 }) }
  await p.screenshot({ path: `public/og/${k}.jpg`, type: 'jpeg', quality: 86 }); console.log(k, (fs.statSync(`public/og/${k}.jpg`).size / 1024).toFixed(0) + ' KB')
}
await b.close()
