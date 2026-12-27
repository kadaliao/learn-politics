export const N = 10000
/** 六种油墨加几种调色，整个系统只用这些 */
export const INK = {
  ink: '#17181c', bone: '#efe7d6', red: '#d3301f', ochre: '#f0b21b', blue: '#123f7c', green: '#1f6b50', grey: '#9a9ea0',
  sky: '#5f93c4', olive: '#6d6a3c', teal: '#1b7f80', plum: '#4b2140', night: '#15233a', rust: '#c4581c', stone: '#c9c6bd', char: '#26272c', rose: '#e58a74',
} as const
export type Ink = keyof typeof INK
export const hex = (c: string) => (c in INK ? INK[c as Ink] : c)
export function rgb(c: string): [number, number, number] { const h = hex(c); return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number] }
export const lumOf = (c: string) => { const [r, g, b] = rgb(c); return 0.3 * r + 0.59 * g + 0.11 * b }
export function mixc(a: string, b: string, k: number) { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round((v + (B[i] - v) * k) * 255).toString(16).padStart(2, '0')).join('') }

/** 点：x, z, 朝向, 高度 */
export type Pt = [number, number, number?, number?]
export type Act = 'stand' | 'vote' | 'cheer' | 'bow' | 'kneel' | 'march' | 'lie' | 'argue' | 'hold' | 'walk' | 'reach'
export const ACT: Record<Act, number> = { stand: 0, vote: 1, cheer: 2, bow: 3, kneel: 4, march: 5, lie: 6, argue: 7, hold: 8, walk: 9, reach: 10 }

export function rng(seed: number) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }

export interface Label { id: string; text: string; sub?: string; x: number; z: number; y: number; kind?: 'big' | 'small' | 'tag' | 'pin' | 'node'; group?: string }
export interface Link { id: string; from: [number, number, number]; to: [number, number, number]; text: string; col: string; dash?: boolean; bend?: number; side?: number; w?: number }
export interface Solid { pos: number[]; nor: number[]; col: number[] }
export interface Cam { x?: number; z?: number; y?: number; dist?: number; az?: number; el?: number; fov?: number }
type Paint = (c: CanvasRenderingContext2D) => void
interface AddOpt { col: string | string[]; act?: Act; scale?: number; /** 混入的颜色与比例 */ mix?: [string, number]; you?: boolean }

export class Form {
  n = 0
  pos = new Float32Array(N * 4); col = new Float32Array(N * 3); scale = new Float32Array(N).fill(1); act = new Uint8Array(N); group = new Uint8Array(N)
  groups: string[] = []; labels: Label[] = []; links: Link[] = []; paints: Paint[] = []
  solid: Solid = { pos: [], nor: [], col: [] }
  /** 同一个 keep 的队形之间切换时，建筑不重新升降，人原地变 */ keep = ''; you = -1; hasHeight = false; r: () => number
  constructor(public id: string, public ground: string, public cam: Cam = {}, public mono = 0, seed = 7) { this.r = rng(seed) }

  gid(id: string) { let i = this.groups.indexOf(id); if (i < 0) { i = this.groups.length; this.groups.push(id) } return Math.min(i, 31) }
  add(id: string, pts: Pt[], o: AddOpt) {
    const g = this.gid(id), cols = (Array.isArray(o.col) ? o.col : [o.col]).map(rgb), mx = o.mix ? rgb(o.mix[0]) : null
    for (const p of pts) {
      if (this.n >= N) break
      const i = this.n++, c = mx && this.r() < o.mix![1] ? mx : cols[(this.r() * cols.length) | 0]
      this.pos.set([p[0], p[3] ?? 0, p[1], p[2] ?? 0], i * 4); if (p[3]) this.hasHeight = true
      this.col.set(c, i * 3); this.scale[i] = o.scale ?? 1; this.act[i] = ACT[o.act ?? 'stand']; this.group[i] = g
      if (o.you && this.you < 0) this.you = i
    }
    return this
  }
  get left() { return N - this.n }
  label(id: string, text: string, x: number, z: number, y = 5, o: Partial<Label> = {}) { this.labels.push({ id, text, x, z, y, ...o }); return this }
  link(id: string, from: Link['from'], to: Link['to'], text: string, col: string, o: Partial<Link> = {}) { this.links.push({ id, from, to, text, col, ...o }); return this }
  paint(p: Paint) { this.paints.push(p); return this }
  /** 地上漆的大字 */
  text(s: string, x: number, z: number, size: number, col: string, a = 0.9, rot = 0) {
    return this.paint(c => { c.save(); c.translate(x, z); c.rotate(rot); c.globalAlpha = a; c.fillStyle = hex(col); c.font = `${size}px "Huiwen-mincho", serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 0, 0); c.restore() })
  }
  ring(x: number, z: number, r: number, w: number, col: string, a = 1, a0 = 0, a1 = Math.PI * 2, dash?: number[]) {
    return this.paint(c => { c.save(); c.globalAlpha = a; c.strokeStyle = hex(col); c.lineWidth = w; if (dash) c.setLineDash(dash); c.beginPath(); c.arc(x, z, r, a0, a1); c.stroke(); c.restore() })
  }
  disc(x: number, z: number, r: number, col: string, a = 1) { return this.paint(c => { c.save(); c.globalAlpha = a; c.fillStyle = hex(col); c.beginPath(); c.arc(x, z, r, 0, 7); c.fill(); c.restore() }) }
  line(pts: [number, number][], w: number, col: string, a = 1, dash?: number[]) {
    return this.paint(c => { c.save(); c.globalAlpha = a; c.strokeStyle = hex(col); c.lineWidth = w; c.lineJoin = 'round'; if (dash) c.setLineDash(dash); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); c.restore() })
  }
  // ---------- 建筑 ----------
  private quad(a: number[], b: number[], c: number[], d: number[], col: string) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, k = rgb(col), S = this.solid
    for (const p of [a, b, c, a, c, d]) { S.pos.push(...p); S.nor.push(n[0] / l, n[1] / l, n[2] / l); S.col.push(...k) }
  }
  box(x: number, z: number, w: number, d: number, h: number, col: string, y0 = 0, rot = 0) {
    const cr = Math.cos(rot), sr = Math.sin(rot), p = (sx: number, y: number, sz: number) => { const a = sx * w / 2, b = sz * d / 2; return [x + a * cr + b * sr, y, z - a * sr + b * cr] }
    const y1 = y0 + h
    this.quad(p(-1, y1, 1), p(1, y1, 1), p(1, y1, -1), p(-1, y1, -1), col)
    this.quad(p(-1, y0, 1), p(1, y0, 1), p(1, y1, 1), p(-1, y1, 1), col); this.quad(p(1, y0, -1), p(-1, y0, -1), p(-1, y1, -1), p(1, y1, -1), col)
    this.quad(p(1, y0, 1), p(1, y0, -1), p(1, y1, -1), p(1, y1, 1), col); this.quad(p(-1, y0, -1), p(-1, y0, 1), p(-1, y1, 1), p(-1, y1, -1), col)
    return this
  }
  /** 斜面板：左右两侧高度不同 */
  slope(x: number, z: number, w: number, d: number, hl: number, hr: number, col: string) {
    const a = x - w / 2, b = x + w / 2, f = z + d / 2, k = z - d / 2
    this.quad([a, hl, f], [b, hr, f], [b, hr, k], [a, hl, k], col); this.quad([a, 0, f], [b, 0, f], [b, hr, f], [a, hl, f], col)
    this.quad([b, 0, k], [a, 0, k], [a, hl, k], [b, hr, k], col); this.quad([b, 0, f], [b, 0, k], [b, hr, k], [b, hr, f], col); this.quad([a, 0, k], [a, 0, f], [a, hl, f], [a, hl, k], col)
    return this
  }
  cyl(x: number, z: number, r: number, h: number, col: string, y0 = 0, seg = 40, r1 = r) { return this.arc(x, z, 0, r, h, 0, Math.PI * 2, col, y0, seg, r1) }
  /** 扇形/环形台：角度 0 指向 +x，逆着 z 轴 */
  arc(x: number, z: number, r0: number, r1: number, h: number, a0: number, a1: number, col: string, y0 = 0, seg = 40, topR = r1) {
    const y1 = y0 + h, P = (r: number, a: number, y: number) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r]
    for (let i = 0; i < seg; i++) {
      const a = a0 + (a1 - a0) * i / seg, b = a0 + (a1 - a0) * (i + 1) / seg
      this.quad(P(topR, a, y1), P(r0, a, y1), P(r0, b, y1), P(topR, b, y1), col)
      this.quad(P(r1, a, y0), P(topR, a, y1), P(topR, b, y1), P(r1, b, y0), col)
      if (r0 > 0) this.quad(P(r0, b, y0), P(r0, b, y1), P(r0, a, y1), P(r0, a, y0), col)
    }
    if (a1 - a0 < 6.2) { this.quad(P(r0, a0, y0), P(r0, a0, y1), P(topR, a0, y1), P(r1, a0, y0), col); this.quad(P(r1, a1, y0), P(topR, a1, y1), P(r0, a1, y1), P(r0, a1, y0), col) }
    return this
  }
  dome(x: number, z: number, r: number, y0: number, col: string, hk = 1, seg = 28, rows = 8) {
    const P = (i: number, j: number) => { const a = i / seg * Math.PI * 2, b = j / rows * Math.PI / 2; return [x + Math.cos(a) * Math.cos(b) * r, y0 + Math.sin(b) * r * hk, z + Math.sin(a) * Math.cos(b) * r] }
    for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) this.quad(P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), col)
    return this
  }
  crown(x: number, z: number, y: number, r: number, col = 'ochre') {
    this.arc(x, z, r * 0.8, r, r * 0.55, 0, Math.PI * 2, col, y, 20)
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; this.cyl(x + Math.cos(a) * r * 0.9, z + Math.sin(a) * r * 0.9, r * 0.22, r * 0.75, col, y + r * 0.5, 6, 0.01) }
    return this
  }
  temple(x: number, z: number, w: number, d: number, h: number, col: string, y0 = 0) {
    this.box(x, z, w + 3, d + 3, 1, col, y0).box(x, z, w + 1.4, d + 1.4, 1, col, y0 + 1)
    const n = Math.max(4, Math.round(w / 2.6))
    for (let i = 0; i < n; i++) { const px = x - w / 2 + 0.8 + (w - 1.6) * i / (n - 1); this.cyl(px, z + d / 2 - 0.8, 0.55, h, col, y0 + 2, 10, 0.48); this.cyl(px, z - d / 2 + 0.8, 0.55, h, col, y0 + 2, 10, 0.48) }
    const y = y0 + 2 + h; this.box(x, z, w + 0.6, d + 0.6, 1.1, col, y)
    const a = x - w / 2 - 0.6, b = x + w / 2 + 0.6, f = z + d / 2 + 0.6, k = z - d / 2 - 0.6, t = y + 1.1, m = t + w * 0.16
    this.quad([a, t, f], [b, t, f], [x, m, f], [x, m, f], col); this.quad([b, t, k], [a, t, k], [x, m, k], [x, m, k], col)
    this.quad([a, t, f], [x, m, f], [x, m, k], [a, t, k], col); this.quad([b, t, k], [x, m, k], [x, m, f], [b, t, f], col)
    return this
  }
}

// ---------- 站位生成 ----------
const TAU = Math.PI * 2
export const face = (x: number, z: number, tx: number, tz: number) => Math.atan2(tx - x, tz - z)
export const S = {
  /** 从中心一圈圈向外的圆形人堆 */
  blob(n: number, cx: number, cz: number, gap = 1, to?: [number, number], sq = 1): Pt[] {
    const o: Pt[] = []; for (let i = 0; i < n; i++) { const r = gap * 0.56 * Math.sqrt(i + 0.4), a = i * 2.39996; const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r * sq; o.push([x, z, to ? face(x, z, ...to) : 0]) } return o
  },
  /** 环形分排。返回正好 n 个点，由内向外 */
  rows(n: number, cx: number, cz: number, r0: number, gapR: number, gapA: number, a0 = 0, a1 = TAU, inward = true, y: (row: number, r: number) => number = () => 0, jit = 0.12, r = rng(3)): Pt[] {
    const o: Pt[] = []; let row = 0
    while (o.length < n && row < 400) {
      const R = r0 + row * gapR, len = (a1 - a0) * R, m = Math.max(1, Math.floor(len / gapA)), off = (row % 2) * 0.5
      for (let i = 0; i < m && o.length < n; i++) { const a = a0 + (a1 - a0) * (i + 0.25 + off) / m, x = cx + Math.cos(a) * R + (r() - .5) * jit, z = cz + Math.sin(a) * R + (r() - .5) * jit; o.push([x, z, inward ? face(x, z, cx, cz) : face(cx, cz, x, z), y(row, R)]) }
      row++
    }
    return o
  },
  grid(n: number, cx: number, cz: number, cols: number, gx = 1, gz = 1, rot = 0, y = 0, jit = 0, r = rng(5)): Pt[] {
    const o: Pt[] = [], rows = Math.ceil(n / cols)
    for (let i = 0; i < n; i++) { const c = i % cols, w = (i / cols) | 0; o.push([cx + (c - (cols - 1) / 2) * gx + (r() - .5) * jit, cz + (w - (rows - 1) / 2) * gz + (r() - .5) * jit, rot, y]) }
    return o
  },
  /** 在区域内随机散开，彼此保持距离 */
  scatter(n: number, inside: (x: number, z: number) => boolean, box: [number, number, number, number], gap: number, rot: (x: number, z: number) => number = () => 0, seed = 11): Pt[] {
    const r = rng(seed), o: Pt[] = [], cell = new Map<string, Pt[]>(); let tries = 0, g = gap
    while (o.length < n && tries < n * 60) {
      if (++tries % (n * 6) === 0) g *= 0.85
      const x = box[0] + r() * (box[2] - box[0]), z = box[1] + r() * (box[3] - box[1]); if (!inside(x, z)) continue
      const i = Math.floor(x / gap), j = Math.floor(z / gap); let ok = true
      for (let a = -1; a <= 1 && ok; a++) for (let b = -1; b <= 1 && ok; b++) for (const q of cell.get((i + a) + ',' + (j + b)) ?? []) if (Math.hypot(q[0] - x, q[1] - z) < g) { ok = false; break }
      if (!ok) continue
      const p: Pt = [x, z, rot(x, z)]; o.push(p); const k = i + ',' + j; cell.has(k) ? cell.get(k)!.push(p) : cell.set(k, [p])
    }
    return o
  },
  /** 用画布画出形状，再用蜂窝点阵填满：一万人拼成字或人形 */
  mask(n: number, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, jit = 0.18, rot = 0): Pt[] {
    const k = 4, cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k
    const c = cv.getContext('2d', { willReadFrequently: true })!; c.scale(k, k); c.fillStyle = '#000'; c.strokeStyle = '#000'; draw(c)
    const d = c.getImageData(0, 0, cv.width, cv.height).data
    const at = (x: number, y: number) => { const i = ((y * k) | 0) * cv.width + ((x * k) | 0); return d[i * 4 + 3] > 127 }
    const fill = (g: number) => { const o: Pt[] = [], dy = g * 0.866; let row = 0; for (let y = g / 2; y < h; y += dy, row++) for (let x = (row % 2 ? g / 2 : 0) + g / 4; x < w; x += g) if (at(x, y)) o.push([x - w / 2, y - h / 2, rot]); return o }
    let lo = 0.2, hi = 6, best = fill(1); for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2, p = fill(m); if (p.length >= n) { best = p; lo = m } else hi = m }
    const r = rng(9); while (best.length > n) best.splice((r() * best.length) | 0, 1)
    for (const p of best) { p[0] += (r() - .5) * jit; p[1] += (r() - .5) * jit }
    return best
  },
}
