// 导出视频：node tools/film.mjs <ep> [--from s --to s --out f.mp4] [--workers 3] [--still t out.png] [--sheet 分镜.jpg] [--pick 1,0,2 每题选哪个] [--only z1,b2 分镜只看这几段] [--v 1 竖版短视频] [--remix 1 只重做声音] [--fps 30]
import puppeteer from 'puppeteer-core'
import { spawn, spawnSync, execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
const [ep, ...a] = process.argv.slice(2), o = { workers: 3, fps: 30, base: 'http://127.0.0.1:5199', crf: 24 }, stills = []
for (let i = 0; i < a.length; i++) { if (a[i] === '--still') stills.push([+a[++i], a[++i]]); else o[a[i].slice(2)] = isNaN(+a[i + 1]) ? a[++i] : +a[++i] }
const tmp = fs.mkdtempSync(path.join(process.env.FILM_TMP ?? os.tmpdir(), 'film-' + ep + '-'))
const open = async () => { const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--hide-scrollbars', '--mute-audio', '--disable-frame-rate-limit'] }), p = await b.newPage(); p.on('pageerror', e => console.log('[页面错误]', String(e).slice(0, 300))); await p.setViewport({ width: o.v ? 1080 : 1920, height: o.v ? 1920 : 1080, deviceScaleFactor: 1 }); await p.goto(`${o.base}/?film=${ep}${o.pick !== undefined ? '&pick=' + o.pick : ''}${o.v ? '&v=1' : ''}`, { waitUntil: 'load' }); await p.waitForFunction('window.ready===true', { timeout: 40000 }); return { b, p, c: await p.createCDPSession() } }
const snap = async (x, t, q) => { await x.p.evaluate(t => { window.seek(t); document.documentElement.offsetHeight }, t); return Buffer.from((await x.c.send('Page.captureScreenshot', { format: q ? 'jpeg' : 'png', quality: q, optimizeForSpeed: true })).data, 'base64') }
const x0 = await open(), film = await x0.p.evaluate('window.film')
// 混音：旁白在前，配乐低 11 分贝左右，整体量到 -16 LUFS
const mix = (film, file) => {
  const V = film.voices, inp = V.flatMap(v => ['-i', 'public/voice/' + v.f]), D = film.dur, raw = path.join(tmp, 'raw.wav')
  const fc = V.map((v, i) => `[${i}:a]${v.ss !== undefined ? `atrim=${v.ss}:${v.ss + v.d},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,` : ''}adelay=${Math.round(v.at * 1000)}:all=1[v${i}]`).join(';') + `;${V.map((_, i) => `[v${i}]`).join('')}amix=inputs=${V.length}:normalize=0:duration=longest,apad=whole_dur=${D}[vo];[${V.length}:a]volume=-8dB,afade=t=in:d=1.5,afade=t=out:st=${D - 3}:d=3[bg];[vo][bg]amix=inputs=2:normalize=0:duration=first,aresample=48000[a]`
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...inp, '-stream_loop', '-1', '-i', `public/music/${ep}.m4a`, '-filter_complex', fc, '-map', '[a]', '-t', String(D), '-ac', '2', '-c:a', 'pcm_f32le', raw])
  const loud = f => +spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/I:\s+(-?[\d.]+) LUFS/)[1]
  const g = -16 - loud(raw); execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', raw, '-af', `volume=${g.toFixed(2)}dB,alimiter=limit=0.80:level=false:attack=4:release=60`, '-c:a', 'aac', '-b:a', '160k', file]); console.log(ep, '响度', loud(file), 'LUFS')
}
if (o.remix) { const f = `public/film/${ep}${o.v ? '-v' : ''}.mp4`, a = path.join(tmp, 'a.m4a'), n = path.join(tmp, 'n.mp4'); mix(film, a); execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', f, '-i', a, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-movflags', '+faststart', n]); fs.renameSync(n, f); fs.rmSync(tmp, { recursive: true }); await x0.b.close(); process.exit() }
if (o.sheet) { const only = o.only && String(o.only).split(','), T = only ? film.beats.filter((_, i) => only.includes(film.segs[i])) : film.beats; for (let i = 0; i < T.length; i++) { await snap(x0, Math.max(0, T[i] - .1), 40); fs.writeFileSync(path.join(tmp, String(i).padStart(3, '0') + '.jpg'), await snap(x0, T[i], 85)) } execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '1', '-i', path.join(tmp, '%03d.jpg'), '-vf', `scale=${o.v ? 320 : 640}:-1,tile=${o.v ? 8 : 4}x${Math.ceil(T.length / (o.v ? 8 : 4))}:padding=6`, '-frames:v', '1', o.sheet]); fs.rmSync(tmp, { recursive: true }); console.log(ep, T.length, '拍', film.dur.toFixed(1)); await x0.b.close(); process.exit() }
if (stills.length) { for (const [t, f] of stills) { await snap(x0, Math.max(0, t - .1), 60); fs.writeFileSync(f, await snap(x0, t)) } console.log('时长', film.dur.toFixed(1)); await x0.b.close(); process.exit() }
mix(film, path.join(tmp, 'a.m4a')) // 先混音，声音有问题马上就能看到
const A = Math.round((o.from ?? 0) * o.fps), Z = Math.round(Math.min(o.to ?? film.dur, film.dur) * o.fps), n = Z - A, W = Math.min(o.workers, Math.ceil(n / 60)), t0 = Date.now()
const part = async w => {
  const x = w ? await open() : x0, s = A + Math.floor(n * w / W), e = A + Math.floor(n * (w + 1) / W), f = path.join(tmp, `p${w}.mp4`), ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', o.fps, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-crf', o.crf, '-maxrate', '6M', '-bufsize', '12M', '-pix_fmt', 'yuv420p', '-g', o.fps * 2, '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', f], { stdio: ['pipe', 'inherit', 'inherit'] })
  for (let i = s; i < e; i++) { const j = await snap(x, i / o.fps, 93); if (!ff.stdin.write(j)) await new Promise(r => ff.stdin.once('drain', r)); if (!w && (i - s) % 300 === 0) console.log(`${ep} ${i - s}/${e - s} 帧，${((Date.now() - t0) / Math.max(1, i - s)).toFixed(0)} 毫秒一帧`) }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await x.b.close(); return f
}
const parts = await Promise.all(Array.from({ length: W }, (_, w) => part(w))); fs.writeFileSync(path.join(tmp, 'l.txt'), parts.map(f => `file '${f}'`).join('\n'))
const out = o.out ?? `public/film/${ep}${o.v ? '-v' : ''}.mp4`; fs.mkdirSync(path.dirname(out), { recursive: true })
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'l.txt'), '-i', path.join(tmp, 'a.m4a'), '-map', '0:v', '-map', '1:a', '-c', 'copy', ...(o.from || o.to ? ['-shortest'] : []), '-movflags', '+faststart', out])
fs.rmSync(tmp, { recursive: true }); console.log('完成', out, (fs.statSync(out).size / 1e6).toFixed(1) + 'MB', n + '帧', ((Date.now() - t0) / 1000).toFixed(0) + '秒')
