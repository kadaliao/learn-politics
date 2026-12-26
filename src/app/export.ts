import { episode, type Choice } from '../content/episodes.ts'
import { stage } from './scene.ts'
import { smooth } from '../stage/stage.ts'
import { Reel, Overlay, type ST } from './reel.ts'
import '../content/world.ts'
/** 逐帧导出：任意一帧都能单独算出来，所以可以分段并行 */
type Item = { k: 'cover' | 'seg' | 'ask' | 'end'; at: number; d: number; seg?: string; prev?: string; ask?: Choice; pick?: number; seen?: number[] }
export async function exporter(id: string) {
  const ep = episode(id), tl: Record<string, ST> = await (await fetch(`voice/${id}.json`)).json(), app = document.getElementById('app')!, host = document.createElement('div'); host.className = 'film x-film'; app.appendChild(host)
  const ui = new Overlay(host), reel = new Reel(id, tl, ui), L: Item[] = []; let at = 0; const push = (i: Omit<Item, 'at'>) => { L.push({ ...i, at }); at += i.d }
  push({ k: 'cover', d: 1.3 }); let cur: string | undefined = ep.segs[0].id, prev: string | undefined
  while (cur) {
    const s = reel.seg(cur); push({ k: 'seg', d: tl[cur].d, seg: cur, prev }); let last: string = cur
    if (!s.choice) { prev = cur; cur = s.next || undefined; continue }
    if (s.choice.hub) { const seen: number[] = []; s.choice.opts.forEach((o, i) => { push({ k: 'ask', d: i ? 1.9 : 3.4, seg: last, ask: s.choice, pick: i, seen: [...seen] }); push({ k: 'seg', d: tl[o.to!].d, seg: o.to, prev: last }); seen.push(i); last = o.to! }); prev = last; cur = s.next }
    else { push({ k: 'ask', d: 3.8, seg: cur, ask: s.choice, pick: s.choice.def }); prev = cur; cur = s.choice.opts[s.choice.def].to }
  }
  push({ k: 'end', d: 3.6, seg: prev })
  const mk = (c: string, h: string) => { const e = document.createElement('div'); e.className = c; e.innerHTML = h; host.appendChild(e); return e }
  const dark = ['ep1', 'ep3', 'ep5'].includes(id), cover = mk('x-cover' + (dark ? ' dk' : ''), `<img src="art/cover-${id}.webp"><h1></h1><p></p><em>众，第 ${ep.no} 集</em>`), ask = mk('ask', '<h2></h2><div class="ask-o"></div>'), end = mk('x-end', '<b>众</b><p></p>'); cover.querySelector('h1')!.innerText = ({ ep1: '一万个人\n的难题', ep2: '六个问题\n看穿一个\n政体', ep3: '总统和\n总理，\n谁更大', ep4: '同一堆\n选票，\n三个赢家', ep5: '独裁者\n也睡不着', ep6: '用政治学\n看 2026' } as Record<string, string>)[id] ?? ep.title; cover.querySelector('p')!.textContent = ep.sub
  end.querySelector('p')!.textContent = '这部片子在“众”里可以自己选怎么演'
  await cover.querySelector('img')!.decode(); for (const s of ep.segs) await ui.warm(reel.plan(s.id)); await document.fonts.ready
  stage.running = false; stage.stop(); stage.mode = 'cine'; stage.maxDpr = 1; stage.resize(); let ck = -1, ak = ''
  // 真正走过的路径决定每段的起始画面
  const plans = new Map<number, ReturnType<Reel['plan']>>(); let P: ReturnType<Reel['plan']> | null = null; L.forEach((x, i) => { if (x.k === 'seg') P = reel.plan(x.seg!, P); if (P) plans.set(i, P) })
  const frame = (t: number) => {
    let i = 0; while (i + 1 < L.length && L[i + 1].at <= t + 1e-6) i++; const x = L[i], k = t - x.at
    cover.style.visibility = x.k === 'cover' ? 'visible' : 'hidden'; const p = plans.get(i); if (p && ck !== i) { const same = reel.cur === p; reel.cur = p; if (!same) (reel as unknown as { key: string }).key = ''; ck = i }
    if (!p) { ui.hide(); ask.style.visibility = end.style.visibility = 'hidden'; stage.labelsOn = stage.linksOn = stage.youLabel = false; return }
    stage.clock = t; stage.onFrame = undefined; reel.apply(x.k === 'seg' ? k : p.st.d + k, 0); if (x.k !== 'seg') ui.hide(); stage.frame(1 / 30)
    const a = x.k === 'ask' ? smooth(0, .35, k) * (1 - smooth(x.d - .25, x.d, k)) : 0; ask.style.opacity = String(a); ask.style.visibility = a > .01 ? 'visible' : 'hidden'
    if (x.k === 'ask') { const hot = k > x.d - 1.1, key = i + (hot ? '+' : ''); if (key !== ak) { ak = key; ask.querySelector('h2')!.textContent = x.ask!.ask; ask.querySelector('.ask-o')!.innerHTML = ''; x.ask!.opts.forEach((o, j) => { const b = document.createElement('button'); b.innerHTML = '<b></b>'; b.firstChild!.textContent = o.t; b.className = (hot && j === x.pick ? 'on' : '') + (x.seen?.includes(j) ? ' was' : ''); ask.querySelector('.ask-o')!.appendChild(b) }) } }
    const z = x.k === 'end' ? smooth(.2, .9, k) : 0; end.style.opacity = String(z); end.style.visibility = z > .01 ? 'visible' : 'hidden'
  }
  frame(0); Object.assign(window as unknown as Record<string, unknown>, { film: { dur: at, beats: L.flatMap(x => x.k === 'seg' ? tl[x.seg!].beats.map(b => x.at + b.t + Math.min(b.d - .4, Math.max(b.v * .85, b.d * .7))) : x.k === 'cover' ? [0] : [x.at + x.d * .6]), voices: L.filter(x => x.k === 'seg').map(x => ({ f: `${id}-${x.seg}.m4a`, at: x.at })), subs: L.flatMap((x, i) => x.k === 'seg' ? plans.get(i)!.lines.map(l => [l[0], x.at + l[1], x.at + l[2]]) : []) }, seek: frame, ready: true })
}
