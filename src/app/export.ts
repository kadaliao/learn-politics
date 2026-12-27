import { episode, type Choice } from '../content/episodes.ts'
import { stage } from './scene.ts'
import { smooth } from '../stage/stage.ts'
import { Reel, Overlay, fold, type ST } from './reel.ts'
import '../content/world.ts'
/** 逐帧导出：任意一帧都能单独算出来，所以可以分段并行 */
type Item = { k: 'cover' | 'seg' | 'ask' | 'end'; at: number; d: number; seg?: string; prev?: string; ask?: Choice; pick?: number; seen?: number[]; flags?: string[]; /** 从这一段的第几秒放起 */ off?: number }
export async function exporter(id: string) {
  const ep = episode(id), tl: Record<string, ST> = await (await fetch(`voice/${id}.json`)).json(), app = document.getElementById('app')!, host = document.createElement('div'); host.className = 'film x-film'; app.appendChild(host)
  const ui = new Overlay(host), reel = new Reel(id, tl, ui), L: Item[] = []; let at = 0; const push = (i: Omit<Item, 'at'>) => { L.push({ ...i, at, flags: [...reel.flags] }); at += i.d }
  /** ?pick=1,0,2 依次指定每道题选哪个，不写就走默认 */ const want = new URLSearchParams(location.search).get('pick')?.split(',').map(Number) ?? []; let asked = 0
  /** ?v=1 是竖版：封面、挑出来的几拍、停在选择题上，最后请人来网站接着放 */ const V = new URLSearchParams(location.search).has('v'); let cur: string | undefined = V ? undefined : ep.segs[0].id, prev: string | undefined
  if (V) {
    reel.tall = ui.tall = true; ep.segs.push({ id: '~', beats: [{ form: 'zhong', cut: true, cam: { x: 0, z: 6, dist: 500, az: 0, el: 1.2 } }] }); tl['~'] = { d: 5, beats: [{ t: 0, d: 5, v: 0, ch: [] }] } // 片尾
    push({ k: 'cover', d: 1.2 }); for (const [g, a, b] of ep.short!) { const B = tl[g].beats, t0 = Math.max(0, B[a].t - .12); push({ k: 'seg', d: B[b].t + B[b].d - t0, seg: g, off: t0 }); prev = g }
    push({ k: 'ask', d: 3.6, seg: prev, ask: ep.segs.find(s => s.id === prev)!.choice ?? ep.segs.find(s => s.choice)!.choice, pick: -1 }); push({ k: 'end', d: 5, seg: '~' })
  } else push({ k: 'cover', d: 1.3 })
  while (cur) {
    const s = reel.seg(cur); push({ k: 'seg', d: tl[cur].d, seg: cur, prev }); let last: string = cur
    if (!s.choice) { prev = cur; cur = s.pick ? s.pick.by(reel.flags) : s.next || undefined; continue }
    if (s.choice.hub) { const seen: number[] = []; s.choice.opts.forEach((o, i) => { push({ k: 'ask', d: i ? 1.9 : 3.4, seg: last, ask: s.choice, pick: i, seen: [...seen] }); push({ k: 'seg', d: tl[o.to!].d, seg: o.to, prev: last }); seen.push(i); last = o.to! }); prev = last; cur = s.next }
    else { const p = want[asked++] ?? s.choice.def; push({ k: 'ask', d: 3.8, seg: cur, ask: s.choice, pick: p }); reel.choose(s.choice, p); prev = cur; cur = s.choice.opts[p].to }
  }
  if (!V) push({ k: 'end', d: 3.6, seg: prev })
  const mk = (c: string, h: string) => { const e = document.createElement('div'); e.className = c; e.innerHTML = h; host.appendChild(e); return e }
  const cover = mk('x-cover' + (ep.dark ? ' dk' : ''), `<img src="art/cover-${id}.webp"><h1></h1><p></p><em>众，第 ${ep.no} 集</em>`), ask = mk('ask', '<h2></h2><div class="ask-o"></div>'), end = mk('x-end', '<b>众</b><p></p>')
  cover.querySelector('h1')!.innerText = ep.cover ?? ep.title; cover.querySelector('p')!.innerText = ep.sub.replace(/[，？]/, '$&\n'); end.querySelector('p')!.textContent = '这部片子在“众”里可以自己选怎么演'
  await cover.querySelector('img')!.decode(); let head: HTMLElement | null = null
  if (V) {
    document.documentElement.classList.add('v'); host.classList.add('v'); stage.fitK = .5; head = mk('x-head', '<b></b><span></span>'); head.firstElementChild!.textContent = ep.hook!.replace(/\n/g, ''); head.lastElementChild!.textContent = `众，第 ${ep.no} 集`; head.style.setProperty('--n', String(ep.hook!.length)); if (ep.tiny) document.documentElement.classList.add('tiny')
    const h = cover.querySelector('h1')!, im = cover.querySelector('img')!, c = document.createElement('canvas').getContext('2d')!; h.innerText = ep.hook!; if (ep.hook!.split('\n').length > 2) im.style.height = '55vh'; h.style.setProperty('--n', String(Math.max(...ep.hook!.split('\n').map(x => x.length))))
    c.canvas.width = c.canvas.height = 1; c.drawImage(im, 0, 0, im.naturalWidth * .1, im.naturalHeight * .06, 0, 0, 1, 1); cover.style.background = `rgb(${[...c.getImageData(0, 0, 1, 1).data].slice(0, 3)})`; if (ep.focus !== undefined) im.style.objectPosition = ep.focus + '% 50%'
    end.innerHTML = '<b>后面怎么演，<br>你来选</b><p>片子会停下来等你，选哪边就演哪边</p><i>kadaliao.github.io/learn-politics</i>'
  }
  for (const s of ep.segs) await ui.warm(reel.plan(s.id)); await document.fonts.ready
  stage.running = false; stage.stop(); stage.mode = 'cine'; stage.maxDpr = 1; stage.resize(); let ck = -1, ak = ''
  // 真正走过的路径决定每段的起始画面
  const plans = new Map<number, ReturnType<Reel['plan']>>(); let P: ReturnType<Reel['plan']> | null = null; L.forEach((x, i) => { if (x.k === 'seg') { reel.flags = new Set(x.flags); P = reel.plan(x.seg!, P) } if (P) plans.set(i, P) }); /** 竖版里题目不一定接在一段的末尾，停在上一拍的画面上 */ const askAt = new Map<number, number>(); if (V) { L.forEach((x, i) => { if (x.k === 'ask') askAt.set(i, L[i - 1].off! + L[i - 1].d - .35) }); plans.set(L.length - 1, reel.plan('~')) }
  const frame = (t: number) => {
    let i = 0; while (i + 1 < L.length && L[i + 1].at <= t + 1e-6) i++; const x = L[i], k = t - x.at
    cover.style.visibility = x.k === 'cover' ? 'visible' : 'hidden'; const p = plans.get(i); if (p && ck !== i) { const same = reel.cur === p; reel.cur = p; if (!same) (reel as unknown as { key: string }).key = ''; ck = i }
    if (!p) { ui.hide(); if (head) head.style.visibility = 'hidden'; ask.style.visibility = end.style.visibility = 'hidden'; stage.labelsOn = stage.linksOn = stage.youLabel = false; return }
    stage.clock = t; stage.onFrame = undefined; const o = x.off ?? 0; if (head) head.style.visibility = x.k === 'seg' ? 'visible' : 'hidden'; reel.apply(x.k === 'seg' ? o + k : askAt.get(i) ?? p.st.d + k, 0); if (x.k !== 'seg') ui.hide(); stage.frame(1 / 30)
    // 竖版地方窄，被概念卡压住的标签干脆不出
    if (V && x.k === 'seg' && ui.card.style.visibility === 'visible') { const c = ui.card.getBoundingClientRect(); for (const e of document.querySelectorAll<HTMLElement>('.stage-label')) if (e.style.visibility === 'visible') { const r = e.getBoundingClientRect(); if (r.right > c.left && r.left < c.right && r.bottom > c.top && r.top < c.bottom) e.style.visibility = 'hidden' } }
    const a = x.k === 'ask' ? smooth(0, .35, k) * (1 - smooth(x.d - .25, x.d, k)) : 0; ask.style.opacity = String(a); ask.style.visibility = a > .01 ? 'visible' : 'hidden'
    if (x.k === 'ask') { const hot = k > x.d - 1.1, key = i + (hot ? '+' : ''); if (key !== ak) { ak = key; ask.querySelector('h2')!.innerText = V ? fold(x.ask!.ask, 9) : x.ask!.ask; ask.querySelector('.ask-o')!.innerHTML = ''; x.ask!.opts.forEach((o, j) => { const b = document.createElement('button'); b.innerHTML = '<b></b>'; b.firstChild!.textContent = o.t; b.className = (hot && j === x.pick ? 'on' : '') + (x.seen?.includes(j) ? ' was' : ''); ask.querySelector('.ask-o')!.appendChild(b) }) } }
    const z = x.k === 'end' ? smooth(.2, .9, k) : 0; end.style.opacity = String(z); end.style.visibility = z > .01 ? 'visible' : 'hidden'
  }
  frame(0); Object.assign(window as unknown as Record<string, unknown>, { film: { dur: at, beats: L.flatMap(x => x.k === 'seg' ? tl[x.seg!].beats.filter(b => b.t >= (x.off ?? 0) && b.t < (x.off ?? 0) + x.d - .05).map(b => x.at - (x.off ?? 0) + b.t + Math.min(b.d - .4, Math.max(b.v * .85, b.d * .7))) : x.k === 'cover' ? [0] : [x.at + x.d * .6]), segs: L.flatMap(x => x.k === 'seg' ? tl[x.seg!].beats.map(() => x.seg) : ['']), voices: L.filter(x => x.k === 'seg').map(x => ({ f: `${id}-${x.seg}.m4a`, at: x.at, ss: x.off ?? 0, d: x.d })), subs: L.flatMap((x, i) => x.k === 'seg' ? plans.get(i)!.lines.map(l => [l[0], x.at + l[1], x.at + l[2]]) : []) }, seek: frame, ready: true })
}
