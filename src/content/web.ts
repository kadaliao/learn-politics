import { Form, S, mixc, hex, lumOf, rng, type Link } from '../stage/form.ts'
import { CONCEPTS, DISTRICTS, EDGES, concept, neighbors } from './concepts.ts'
export const WEB_GROUND = '#23252d'
/** 一百个概念的站位：同类相聚，有联系的互相拉近 */
export const NODE = (() => {
  const r = rng(12), n = CONCEPTS.length, x = new Float64Array(n), z = new Float64Array(n), ix = new Map(CONCEPTS.map((c, i) => [c.id, i]))
  const home: Record<string, [number, number]> = { state: [-62, -26], regime: [-2, -4], vote: [58, 22], limit: [62, -30], idea: [-66, 28], change: [2, 42], world: [104, -2], mind: [-4, -48] }
  CONCEPTS.forEach((c, i) => { x[i] = home[c.d][0] + (r() - .5) * 40; z[i] = home[c.d][1] + (r() - .5) * 30 })
  const E = EDGES.map(e => [ix.get(e.from)!, ix.get(e.to)!]), R = 15.2
  for (let k = 0; k < 700; k++) {
    const a = 1 - k / 700
    for (let i = 0; i < n; i++) { const h = home[CONCEPTS[i].d]; x[i] += (h[0] - x[i]) * .022 * a; z[i] += (h[1] - z[i]) * .03 * a }
    for (const [i, j] of E) { const dx = x[j] - x[i], dz = z[j] - z[i], d = Math.hypot(dx, dz) || 1, f = (d - 18) / d * .012 * a; x[i] += dx * f; z[i] += dz * f; x[j] -= dx * f; z[j] -= dz * f }
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { let dx = x[j] - x[i], dz = (z[j] - z[i]) * 1.12, d = Math.hypot(dx, dz) || .1; if (d < R) { const f = (R - d) / d * .5; x[i] -= dx * f; z[i] -= dz * f * .9; x[j] += dx * f; z[j] += dz * f * .9 } }
    for (let i = 0; i < n; i++) { x[i] = Math.max(-114, Math.min(114, x[i])); z[i] = Math.max(-72, Math.min(72, z[i])) }
  }
  return new Map(CONCEPTS.map((c, i) => [c.id, { x: x[i], z: z[i], i }]))
})()
export const districtCol = (d: string) => DISTRICTS.find(x => x.id === d)!.col
export function webForm(lit: Set<string>): Form {
  const f = new Form('web' + [...lit].length, WEB_GROUND, { dist: 262, el: 1.06, z: 3 })
  f.paint(c => { c.lineWidth = .28; c.globalAlpha = .32; c.strokeStyle = hex('bone'); for (const e of EDGES) { const a = NODE.get(e.from)!, b = NODE.get(e.to)!; c.beginPath(); c.moveTo(a.x, a.z); c.lineTo(b.x, b.z); c.stroke() } c.globalAlpha = 1; for (const k of CONCEPTS) { const p = NODE.get(k.id)!; c.fillStyle = mixc(WEB_GROUND, hex(districtCol(k.d)), lit.has(k.id) ? .34 : .13); c.beginPath(); c.arc(p.x, p.z, 6.5, 0, 7); c.fill() } })
  for (const k of CONCEPTS) { const p = NODE.get(k.id)!, on = lit.has(k.id), base = districtCol(k.d); f.add(k.d, S.blob(100, p.x, p.z, .93, [p.x, p.z + 60]), { col: on ? base : mixc(hex(base), WEB_GROUND, .58), act: on ? 'stand' : 'stand' }); f.label(k.id, k.zh, p.x, p.z, 2.6, { kind: 'node' }) }
  return f
}
/** 选中一个概念时升起的红线，线上写着动词 */
export function webLinks(id: string): Link[] {
  const seen = new Set<string>(), L = [...neighbors(id)].sort((p, q) => +(q.from === id) - +(p.from === id)).filter(e => { const k = e.from === id ? e.to : e.from; return seen.has(k) ? false : !!seen.add(k) }); return L.slice(0, 12).map((e, i) => { const a = NODE.get(e.from)!, b = NODE.get(e.to)!, out = e.from === id, col = districtCol(concept(out ? e.to : e.from)!.d); return { id: 'e' + i, from: [a.x, 2, a.z], to: [b.x, 2, b.z], text: e.verb, col: out ? 'red' : col, bend: .16 + .02 * (i % 3), w: .55, dash: !out, side: 0 } })
}
export const conceptAt = (x: number, z: number, max = 8) => { let b: string | null = null, bd = max; for (const [id, p] of NODE) { const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; b = id } } return b }
export { lumOf }
