import { Form, S, mixc, hex } from '../stage/form.ts'
import { hemicycle, people, one, CROWD_DARK } from './forms.ts'
const G = '#d8d4c8', P = ['red', 'blue', 'ochre'], Z = ['红', '蓝', '黄']; let n = 0
export type Rule = 'raw' | 'plural' | 'runoff' | 'seats'
export interface Tally { win: number; say: string; note: string }
const rad = (k: number) => .56 * Math.sqrt(k)
/** v：三党得票（合计一万）；split：黄的选民第二选择投蓝的比例 */
export function tally(v: number[], rule: Rule, split: number): Tally {
  const o = [0, 1, 2].sort((a, b) => v[b] - v[a]), f = (x: number) => x.toLocaleString()
  if (rule === 'plural') return { win: o[0], say: `${Z[o[0]]}当选。`, note: v[o[0]] > 5000 ? '他拿到了过半数，没有争议。' : `他只有 ${f(v[o[0]])} 票，另外 ${f(10000 - v[o[0]])} 人都没选他。` }
  if (rule === 'runoff') { if (v[o[0]] > 5000) return { win: o[0], say: `${Z[o[0]]}第一轮就当选。`, note: '已经过半，用不着第二轮。' }; const r = second(v, split), w = r[0][1] >= r[1][1] ? r[0] : r[1]; return { win: w[0], say: `第二轮，${Z[w[0]]}以 ${f(w[1])} 票当选。`, note: w[0] === o[0] ? '第一轮的领先者守住了。' : `第一轮他还落后 ${f(v[o[0]] - v[w[0]])} 票，出局者的选民把他推了上去。` } }
  const s = seats(v), m = s.findIndex(x => x > 50); if (m >= 0) return { win: m, say: `${Z[m]}拿到 ${s[m]} 席，单独执政。`, note: '一个党就过半，不用求人。' }
  const small = o[2], pair = s[o[1]] + s[small] > 50 && s[small] > 0; return { win: -1, say: `席位是红 ${s[0]}、蓝 ${s[1]}、黄 ${s[2]}，谁也不过半。`, note: pair ? `两个大党都得找${Z[small]}。最小的那个，成了决定谁上台的人。` : `要么两个大党联手，要么由${Z[o[0]]}单独组成少数政府。` }
}
export function seats(v: number[]) { const q = v.map(x => x / 100), s = q.map(Math.floor); let l = 100 - s.reduce((a, b) => a + b, 0); for (const i of [0, 1, 2].sort((a, b) => q[b] % 1 - q[a] % 1)) if (l-- > 0) s[i]++; return s }
/** 第二轮：前两名各得多少 */
export function second(v: number[], split: number): [number, number, number][] { const o = [0, 1, 2].sort((a, b) => v[b] - v[a]), [a, b, c] = o, toB = Math.round(v[c] * (c === 2 ? (b === 1 ? split : 1 - split) : .5)); return [[a, v[a] + v[c] - toB, v[c] - toB], [b, v[b] + toB, toB]] }
export function ballotForm(v: number[], rule: Rule, split: number): Form {
  const f = new Form('ballot' + n++, G, { dist: 350, el: .95, z: 6 })
  if (rule === 'raw' || (rule === 'runoff' && Math.max(...v) > 5000)) { const R = v.map(rad), gap = 9, W = R.reduce((a, r) => a + r * 2, 0) + gap * 2; let x = -W / 2; v.forEach((k, i) => { if (k) f.add('p' + i, S.blob(k, x + R[i], i === 1 ? -8 : 6, 1, [0, 60]), { col: P[i] }).label('p' + i, `${Z[i]} ${k.toLocaleString()}`, x + R[i], i === 1 ? -8 : 6, 4); x += R[i] * 2 + gap }) }
  else if (rule === 'plural') { const w = tally(v, rule, split).win, L = [0, 1, 2].filter(i => i !== w); f.cyl(0, -40, 9, 8, P[w]).add('win', one(0, -40, 8), { col: P[w], scale: 4 }); const wp = S.blob(v[w] + 220, 0, -8, .82, [0, -40], .64).filter(p => Math.hypot(p[0], p[1] + 40) > 11).slice(0, Math.max(0, v[w] - 1)); f.add('p' + w, wp, { col: P[w], act: 'cheer' }); L.forEach((i, k) => { const s = k ? 1 : -1; if (v[i]) f.add('p' + i, S.blob(v[i], s * 60, 40, 1, [s * 150, 120], .6), { col: P[i] }).label('p' + i, `${Z[i]} ${v[i].toLocaleString()}`, s * 60, 40, 4) }); f.label('win', Z[w] + '当选', 0, -40, 18) }
  else if (rule === 'runoff') { const r = second(v, split), c = [0, 1, 2].find(i => i !== r[0][0] && i !== r[1][0])!; r.forEach(([i, t, add], k) => { const x = k ? 50 : -50, base = t - add, w = t > 5000; f.add('p' + i, S.blob(base, x, 0, 1, [0, 60]), { col: P[i], act: w ? 'cheer' : 'stand' }); f.add('m' + i, S.rows(add, x, 0, rad(base) + 1.4, 1.1, 1.05, 0, Math.PI * 2), { col: P[c], act: w ? 'cheer' : 'stand' }); f.label('p' + i, `${Z[i]} ${t.toLocaleString()}`, x, 0, 4, { sub: w ? '当选' : undefined }) }) }
  else { const s = seats(v), ord = [0, 2, 1]; hemicycle(f, 0, 6, { r0: 15, rows: 13, gap: 2, step: .6, base: '#bdb6a6', parts: ord.filter(i => s[i]).map(i => ['p' + i, P[i], s[i]]), scale: 1.15 }); people(f, f.left, { cz: 2, r0: 46, col: CROWD_DARK }); let a = Math.PI; for (const i of ord) { const w = Math.PI * s[i] / 100; if (s[i] > 2) f.label('p' + i, `${Z[i]} ${s[i]} 席`, Math.cos(a + w / 2) * 30, 6 + Math.sin(a + w / 2) * 30, 9); a += w } }
  return f
}
// ---------- 划选区：五十个街区，每区两百人 ----------
export const CELL = 18, cellXZ = (c: number, r: number): [number, number] => [(c - 4.5) * CELL, (r - 2) * CELL]
export const isRed = (i: number) => i < 20
export const PRESET: Record<string, [string, number[], string]> = {
  fair: ['竖着切', Array.from({ length: 50 }, (_, i) => Math.floor(i % 10 / 2)), '每个区都是六比四，蓝全赢，红四成的票一席都没有。'],
  row: ['横着切', Array.from({ length: 50 }, (_, i) => Math.floor(i / 10)), '正好二比三，和选票比例一样。'],
  bent: ['弯着切', [0,0,0,1,1,1,2,2,2,3, 0,0,0,1,1,1,2,2,2,3, 0,0,0,1,1,1,2,2,2,3, 0,4,4,4,1,4,2,3,3,3, 4,4,4,4,4,4,3,3,3,3], '红只有四成的票，拿了三个区。蓝的票被挤进两个区里浪费掉了。'],
}
const DC = ['#c9a227', '#7a9a8a', '#b98a9a', '#8a93b8', '#a58a6a']
export function districtForm(ref: { d: number[] }): Form {
  const f = new Form('districts' + n++, '#cfcabd', { dist: 345, el: 1.02, z: 3 })
  for (let i = 0; i < 50; i++) { const [x, z] = cellXZ(i % 10, Math.floor(i / 10)); f.add(isRed(i) ? 'red' : 'blue', S.grid(200, x, z, 20, .7, 1.36, 0, 0, .12), { col: isRed(i) ? 'red' : 'blue' }) }
  f.paint(c => { for (let i = 0; i < 50; i++) { const [x, z] = cellXZ(i % 10, Math.floor(i / 10)), d = ref.d[i]; if (d >= 0) { c.fillStyle = mixc(DC[d], '#cfcabd', .35); c.fillRect(x - CELL / 2, z - CELL / 2, CELL, CELL) } }
    c.strokeStyle = hex('ink'); c.lineWidth = 1.5; c.lineCap = 'square'; for (let i = 0; i < 50; i++) { const q = i % 10, r = Math.floor(i / 10), [x, z] = cellXZ(q, r), h = CELL / 2, d = ref.d[i], L = (a: number, b: number, e: number, g: number) => { c.beginPath(); c.moveTo(a, b); c.lineTo(e, g); c.stroke() }; if (q === 9 || ref.d[i + 1] !== d) L(x + h, z - h, x + h, z + h); if (r === 4 || ref.d[i + 10] !== d) L(x - h, z + h, x + h, z + h); if (!q) L(x - h, z - h, x - h, z + h); if (!r) L(x - h, z - h, x + h, z - h) } })
  return f
}
export function judge(d: number[]) {
  return [0, 1, 2, 3, 4].map(k => { const c = d.flatMap((x, i) => x === k ? [i] : []), red = c.filter(isRed).length, seen = new Set(c.slice(0, 1)), q = [...seen]; while (q.length) { const i = q.pop()!; for (const j of [i % 10 ? i - 1 : -1, i % 10 < 9 ? i + 1 : -1, i - 10, i + 10]) if (j >= 0 && j < 50 && d[j] === k && !seen.has(j)) { seen.add(j); q.push(j) } }
    return { n: c.length, red, blue: c.length - red, ok: c.length === 10 && seen.size === c.length, whole: seen.size === c.length, x: c.length ? c.reduce((a, i) => a + cellXZ(i % 10, 0)[0], 0) / c.length : 0, z: c.length ? c.reduce((a, i) => a + cellXZ(0, Math.floor(i / 10))[1], 0) / c.length : 0 } })
}
