// 用法: node tools/shot.mjs <url> <out.png> [--w 1600] [--h 900] [--wait ms] [--eval js] [--dpr 1] [--click sel] [--full]
import puppeteer from 'puppeteer-core'
const a = process.argv.slice(2), o = { w: 1600, h: 900, wait: 1500, dpr: 1 }
const url = a.shift(), out = a.shift()
const evals = []
for (let i = 0; i < a.length; i++) { const k = a[i].slice(2); if (k === 'full') { o.full = true; continue } const v = a[++i]; if (k === 'eval' || k === 'sleep' || k === 'shot' || k === 'click') evals.push([k, v]); else o[k] = isNaN(+v) ? v : +v }
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] })
const p = await b.newPage(); await p.setViewport({ width: o.w, height: o.h, deviceScaleFactor: o.dpr })
p.on('console', m => { if (['error', 'warn', 'warning'].includes(m.type()) || o.log) console.log('[' + m.type() + ']', m.text().slice(0, 400)) })
p.on('pageerror', e => console.log('[pageerror]', String(e.stack || e).slice(0, 800)))
await p.goto(url, { waitUntil: 'load', timeout: 30000 }); await new Promise(r => setTimeout(r, o.wait))
for (const [k, v] of evals) {
  if (k === 'eval') { const r = await p.evaluate(v); if (r !== undefined) console.log('=>', typeof r === 'string' ? r : JSON.stringify(r)) }
  if (k === 'sleep') await new Promise(r => setTimeout(r, +v))
  if (k === 'click') await p.click(v).catch(e => console.log('click失败', v, e.message))
  if (k === 'shot') await p.screenshot({ path: v })
}
if (out !== '-') await p.screenshot({ path: out, fullPage: !!o.full })
await b.close()
