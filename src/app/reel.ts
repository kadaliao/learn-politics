import { type Form, type Cam, N, lumOf } from '../stage/form.ts'
import { smooth, type FullCam, type State } from '../stage/stage.ts'
import { form as make } from '../content/forms.ts'
import { concept } from '../content/concepts.ts'
import { regime } from '../content/regimes.ts'
import { episode, type Beat, type Choice, type Cue, type Episode, type Seg } from '../content/episodes.ts'
import { stage, paper } from './scene.ts'
export interface BT { t: number; d: number; v: number; ch: number[] }
export interface ST { d: number; beats: BT[] }
type Line = [string, number, number]
interface Shot { t0: number; dur: number; form: Form; prev: Form | null; dye?: [number, number]; spread?: number }
interface CamMove { t0: number; t1: number; from: FullCam; to: FullCam }
interface Win { id: string; a: number; b: number; form: Form }
interface Plan { seg: Seg; st: ST; shots: Shot[]; cams: CamMove[]; links: Win[]; labels: Win[]; lines: Line[]; end: { form: Form; cam: FullCam } }
const full = (c: Cam): FullCam => ({ x: 0, y: 0, z: 0, dist: 190, az: 0, el: .95, fov: 22, ...c })
const mixCam = (a: FullCam, b: FullCam, k: number) => { const o = { ...a }; for (const p of ['x', 'y', 'z', 'az', 'el'] as const) o[p] = a[p] + (b[p] - a[p]) * k; o.dist = Math.exp(Math.log(a.dist) + (Math.log(b.dist) - Math.log(a.dist)) * k); const t = Math.tan(a.fov * Math.PI / 360), u = Math.tan(b.fov * Math.PI / 360); o.fov = Math.atan(t + (u - t) * k) * 360 / Math.PI; return o }
const ease = (k: number) => k < 0 ? 0 : k > 1 ? 1 : k * k * k * (k * (k * 6 - 15) + 10)
const camAt = (m: CamMove, t: number) => { const c = mixCam(m.from, m.to, ease((t - m.t0) / (m.t1 - m.t0))); c.az += Math.max(0, t - m.t1) * .006; return c }
export const settled = (f: Form): State => { if (f.you < 0) f.you = stage.pickYou(f); return { pos: f.pos, scale: f.scale, act: f.act, col: f.col, you: f.you, form: f } }
/** 提示词在旁白里出现的时刻（相对这一拍） */
export const cueAt = (b: Beat, t: BT, c: Cue) => typeof c === 'number' ? c : Math.max(0, (t.ch[b.vo!.indexOf(c)] ?? 0) - .12)
export function lines(b: Beat, t: BT): Line[] {
  if (!b.vo) return []; const parts = b.vo.match(/[^，。？！；：]+[，。？！；：”]*/g) ?? [b.vo], out: [string, number][] = []; let cur = '', at = 0, p = 0
  for (const s of parts) { if (cur && (cur.length + s.length > 23 || /[。？！]”?$/.test(cur) && cur.length > 5)) { out.push([cur, at]); cur = ''; at = p } if (!cur) at = p; cur += s; p += s.length }
  if (cur) out.push([cur, at])
  return out.map(([s, i], k) => [s.replace(/[，。；：]$/, ''), t.t + (t.ch[i] ?? 0), k + 1 < out.length ? t.t + (t.ch[out[k + 1][1]] ?? 0) : t.t + t.v + .3])
}
export class Reel {
  ep: Episode; plans = new Map<string, Plan>(); cur: Plan | null = null; t = 0; private key = ''; private pf = ''; private bump: FullCam | null = null; private bt = 0
  constructor(id: string, public tl: Record<string, ST>, public ui: Overlay) { this.ep = episode(id) }
  /** 竖版 */ tall = false
  /** 一路上做过的选择 */ flags = new Set<string>()
  seg(id: string) { return this.ep.segs.find(s => s.id === id)! }
  /** 记下这次选的，抹掉同一题里以前选的 */
  choose(c: Choice, i: number) { for (const o of c.opts) if (o.set) this.flags.delete(o.set); const k = c.opts[i].set; if (k) this.flags.add(k) }
  /** 直接跳到某一段：那之后的选择作废，之前没选过的按默认算 */
  rewind(id: string) {
    const S = this.ep.segs, at = S.findIndex(s => s.id === id)
    S.forEach((s, i) => { const c = s.choice; if (!c?.opts.some(o => o.set)) return; const hit = c.opts.findIndex(o => o.to === id); if (hit >= 0) this.choose(c, hit); else if (i >= at) { for (const o of c.opts) if (o.set) this.flags.delete(o.set) } else if (!c.opts.some(o => o.set && this.flags.has(o.set))) this.choose(c, c.def) })
  }
  /** 默认走法里，这一段之前是哪一段 */
  before(id: string): string | null {
    const S = this.ep.segs, hub = S.find(s => s.choice?.hub && s.next === id); if (hub) return hub.choice!.opts.at(-1)!.to!
    const from = S.find(s => s.choice?.opts.some(o => o.to === id) || s.pick?.outs.includes(id)); if (from) return from.id
    const pre = S.filter(s => s.next === id && !s.choice); if (pre.length < 2) return pre[0]?.id ?? null
    const src = S.find(s => s.choice?.opts.some(o => o.to === pre[0].id) || s.pick?.outs.includes(pre[0].id)); if (src?.pick) return src.pick.by(this.flags); const ch = src!.choice!; return (ch.opts.find(o => o.set && this.flags.has(o.set)) ?? ch.opts[ch.def]).to ?? pre[0].id
  }
  plan(id: string, prev?: Plan | null): Plan {
    const pid = prev ? prev.seg.id : this.before(id), k = id + '<' + pid + '|' + [...this.flags].sort().join(), hit = this.plans.get(k); if (hit) return hit
    const P = prev ?? (pid ? this.plan(pid) : null), seg = this.seg(id), st = this.tl[id]; let f: Form = P?.end.form ?? make('zhong'), cam: CamMove = { t0: -9, t1: -8, from: P?.end.cam ?? full(f.cam), to: P?.end.cam ?? full(f.cam) }
    const shots: Shot[] = [{ t0: -99, dur: .01, form: f, prev: null }], cams = [cam], links: Win[] = [], labels: Win[] = [], L: Line[] = []
    seg.beats.forEach((b, i) => {
      const t = st.beats[i], end = t.t + t.d, W = Math.min(b.dur ?? 3.4, Math.max(1.5, t.d * .6)) // 短的拍子走快些，留出看清的时间
      if (b.form) { const nf = make(typeof b.form === 'string' ? b.form : b.form(this.flags)); if (nf !== f || b.cut) shots.push(b.cut ? { t0: -50, dur: .01, form: nf, prev: null } : { t0: t.t, dur: W, form: nf, prev: f, dye: b.dye, spread: b.spread }); f = nf }
      if (b.cam || b.form) { const to = full(b.cam ?? f.cam); if (this.tall && this.ep.vd && id !== '~') to.dist *= this.ep.vd[id + i] ?? this.ep.vd['*'] ?? 1; const t0 = b.cut ? -9 : t.t, from = camAt(cam, Math.max(t0, 0)); cam = b.cut ? { t0: -9, t1: -8, from: to, to } : { t0, t1: t0 + (b.camDur ?? (b.form ? Math.min(t.d, W + 1.4) : t.d)), from, to }; if (b.cut) cams.length = 0; cams.push(cam) }
      const win = (list: [string, Cue][] | 'all' | undefined, X: Win[], all: string[]) => { for (const [k, c] of list === 'all' ? all.map(k => [k, .2] as [string, Cue]) : list ?? []) { const q = cueAt(b, t, c), a = t.t + (typeof c === 'number' && b.form ? Math.min(q, Math.max(W * .85, t.d - 2.6)) : q), old = X.findLast(w => w.id === k && w.form === f); if (old && a - old.b < .35) old.b = end; else X.push({ id: k, a, b: end, form: f }) } }
      win(b.links, links, f.links.map(l => l.id)); win(b.labels, labels, f.labels.map(l => l.id)); L.push(...lines(b, t))
    })
    const last = (i: number) => { const m = cams.at(-1)!; return camAt(m, i) }, p: Plan = { seg, st, shots, cams, links, labels, lines: L, end: { form: f, cam: last(st.d) } }; this.plans.set(k, p); return p
  }
  enter(id: string, prev?: Plan | null) { this.cur = this.plan(id, prev); this.key = ''; return this.cur }
  /** 从自由视角回到片中机位时，平滑过去 */
  resumeFrom(c: FullCam) { this.bump = { ...c }; this.bt = 0 }
  /** 把舞台摆成这一段第 t 秒的样子 */
  apply(t: number, dt = 0) {
    const p = this.cur!, st = stage; this.t = t; let s = 0; while (s + 1 < p.shots.length && p.shots[s + 1].t0 <= t) s++; const S = p.shots[s], key = p.seg.id + s
    if (this.key !== key) {
      if (S.prev) st.load(settled(S.prev), S.form, S.t0, S.dur, S.dye, S.spread); else if (st.form !== S.form) st.load(settled(S.form), S.form, S.t0, S.dur)
      st.t0 = S.t0; st.dur = S.dur; this.key = key; st.auto = false; st.labelsOn = st.linksOn = true; st.linkAt.clear(); st.labelAt.clear()
    }
    const g = t - S.t0 > S.dur * .3 || !S.prev ? S.form.ground : S.prev.ground; if (g !== this.pf) { this.pf = g; paper(g) }
    for (const [W, M] of [[p.links, st.linkAt], [p.labels, st.labelAt]] as const) for (const w of W) if (w.form === S.form && w.a <= t + .01 && (w.b > t - .5 || !M.has(w.id))) M.set(w.id, [w.a, w.b])
    for (const M of [st.linkAt, st.labelAt]) for (const [k, v] of M) if (v[0] > t + .02) M.delete(k)
    const bi = Math.max(0, p.st.beats.findLastIndex(b => b.t <= t)), b = p.seg.beats[bi], B = p.st.beats[bi]
    const hv = (x: Beat | undefined, y: number) => { const h = x?.hi; return h && (typeof x!.form === 'string' ? x!.form === S.form.id : true) ? h.includes(S.form.groups[y]) ? 1 : -1 : 0 }, k = smooth(0, .7, t - B.t - (b.form ? S.dur * .85 : 0)), v = new Float32Array(32); for (let i = 0; i < Math.min(32, S.form.groups.length); i++) { const a = b.form ? 0 : hv(p.seg.beats[bi - 1], i); v[i] = a + (hv(b, i) - a) * k } st.setHi(v)
    st.youLabel = !!b.you; let c = 0; while (c + 1 < p.cams.length && p.cams[c + 1].t0 <= t) c++; let cam = camAt(p.cams[c], t)
    if (this.bump) { this.bt += dt; const q = ease(this.bt / 1.1); cam = mixCam(this.bump, cam, q); if (q >= 1) this.bump = null }
    st.cam = cam; st.now = t; this.ui.draw(p, bi, t)
  }
}
/** 片中的字与图：纯粹由时间决定，导出时也一样 */
/** 一行放不下时，在最靠近中间的标点后面断开 */
export const fold = (s: string, max: number) => { if (s.length <= max) return s; const c = [...s.matchAll(/[，。？！：；、]/g)].map(m => m.index + 1).filter(i => i > 2 && s.length - i > 1 && i <= max + 1 && s.length - i <= max); const k = c.sort((a, b) => Math.abs(a - s.length / 2) - Math.abs(b - s.length / 2))[0]; return k ? s.slice(0, k) + '\n' + s.slice(k) : s }
export class Overlay {
  /** 竖版 */ tall = false;
  el: HTMLDivElement; big: HTMLElement; stat: HTMLElement; quote: HTMLElement; card: HTMLButtonElement; sub: HTMLElement; subs = true; onCard?: (id: string) => void; private last: Record<string, string> = {}
  constructor(host: HTMLElement) {
    this.el = document.createElement('div'); this.el.className = 'reel'; this.el.innerHTML = '<div class="r-big"></div><div class="r-stat"><b></b><span></span></div><blockquote class="r-quote"><p></p><cite></cite></blockquote><button class="r-card"><img alt=""><b></b><span></span></button><p class="r-sub"></p>'; host.appendChild(this.el)
    const q = <T extends HTMLElement>(s: string) => this.el.querySelector<T>(s)!; this.big = q('.r-big'); this.stat = q('.r-stat'); this.quote = q('.r-quote'); this.card = q('.r-card'); this.sub = q('.r-sub'); this.card.onclick = () => this.onCard?.(this.card.dataset.id!)
  }
  private put(k: string, el: HTMLElement, id: string, a: number, y: number, fill: () => void) { if (this.last[k] !== id && id) { this.last[k] = id; fill() } el.style.opacity = a.toFixed(3); el.style.visibility = a > .01 ? 'visible' : 'hidden'; el.style.transform = `translateY(${((1 - a) * y).toFixed(1)}px)` }
  hide() { for (const e of [this.big, this.stat, this.quote, this.card, this.sub]) e.style.visibility = 'hidden' }
  draw(p: Plan, bi: number, t: number) {
    const b = p.seg.beats[bi], B = p.st.beats[bi], k = t - B.t, on = (c: Cue | undefined) => c === undefined ? 0 : smooth(0, .45, k - cueAt(b, B, c)) * (1 - smooth(B.d - .3, B.d, k)), id = p.seg.id + bi
    const g = b.big?.findLast(x => cueAt(b, B, x[1]) <= k) ?? b.big?.[0]; this.put('big', this.big, g ? id + g[0] : '', on(g?.[1]), 26, () => { this.big.textContent = g![0]; this.big.style.setProperty('--n', String([...g![0]].length)) })
    this.put('stat', this.stat, b.stat ? id : '', on(b.stat?.[2]), 18, () => { const [n, c] = b.stat!, ask = /^第.问$/.test(n); this.stat.className = 'r-stat' + (ask ? ' qn' : ''); this.stat.firstChild!.textContent = ask ? c : n; this.stat.lastChild!.textContent = ask ? n : c })
    this.put('quote', this.quote, b.quote ? id : '', on(b.quote?.[2]), 18, () => { ;const q = this.tall ? fold(b.quote![0], b.card ? 7 : 11) : b.quote![0], z = q.includes('\n') || !this.tall ? q : fold(q, 11); (this.quote.firstChild as HTMLElement).innerText = z; this.quote.style.setProperty('--n', String(Math.max(...z.split('\n').map(x => x.length)))); this.quote.classList.toggle('solo', !b.card); this.quote.lastChild!.textContent = b.quote![1] })
    this.put('card', this.card, b.card ? id : '', on(b.card?.[1]), 30, () => { const a = b.card![0], post = a.startsWith('poster-'), rid = a.replace('poster-', ''), c = concept(rid), r = regime(rid), img = this.card.querySelector('img')!; img.src = `art/${post ? a : c?.art ?? a}.webp`; this.card.dataset.id = rid; this.card.className = 'r-card' + (post || c?.art.startsWith('poster') ? ' wide' : ''); this.card.querySelector('b')!.textContent = c?.zh ?? r?.zh ?? (a === 'ballot' ? '选票' : ''); this.card.querySelector('span')!.textContent = c?.one ?? (a === 'ballot' ? '不保证选出好人，保证能换掉坏人。' : '') })
    const l = p.lines.find(x => t >= x[1] - .05 && t < x[2]); this.put('sub', this.sub, l ? l[0] + l[1] : '', l && this.subs ? 1 : 0, 0, () => { this.sub.innerText = this.tall ? fold(l![0], 14) : l![0] })
  }
  /** 提前取好这一段要用的图 */
  warm(p: Plan) { return Promise.all(p.seg.beats.filter(b => b.card).map(b => { const a = b.card![0], i = new Image(); i.src = `art/${a.startsWith('poster-') ? a : concept(a)?.art ?? a}.webp`; return i.decode().catch(() => {}) })) }
}
export const clockText = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`
export { lumOf }
