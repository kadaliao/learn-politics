// 并行截多个队形：node tools/sheet.mjs outdir id1 id2 ...
import puppeteer from 'puppeteer-core'
const [out, ...ids] = process.argv.slice(2)
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars', '--mute-audio'] })
const p = await b.newPage(); await p.setViewport({ width: 1600, height: 900 })
p.on('pageerror', e => console.log('[pageerror]', String(e.stack || e).slice(0, 600))); p.on('console', m => m.type() === 'error' && !m.text().includes('404') && console.log(m.text().slice(0, 500)))
await p.goto('http://127.0.0.1:5199/lab.html?f=' + ids[0], { waitUntil: 'load' }); await p.waitForFunction('window.ready')
for (const id of ids) { await p.evaluate(i => { const e = window.st; e.go(window.form(i), { cut: true }) }, id); await new Promise(r => setTimeout(r, 2600)); await p.screenshot({ path: `${out}/${id}.jpg`, type: 'jpeg', quality: 80 }) }
await b.close()
