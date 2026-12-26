import { Form, S, N, rng, type Pt } from '../stage/form.ts'
import raw from './countries.json'
import { geoEqualEarth } from 'd3-geo'
export interface Country { iso: string; zh: string; en: string; pop: number; n: number; x: number; z: number; form: string; reg: string; fed: number; h: [number, number][] }
export const COUNTRIES = raw.countries as unknown as Country[]
export const PER = raw.perPerson
export const ROW = [
  { id: 0, zh: '封闭威权', col: '#c8351f', say: '没有真正的多党选举来决定最高领导人或议会' }, { id: 1, zh: '选举式威权', col: '#f0b21b', say: '有多党选举，但自由和公平不达标' },
  { id: 2, zh: '选举民主', col: '#6fa8d8', say: '选举自由公平，对权力的约束和权利保障还不完整' }, { id: 3, zh: '自由民主', col: '#efe7d6', say: '选举之外，法治、制衡和个人权利也到位' }, { id: -1, zh: '没有数据', col: '#56617a', say: '该年份或该地区没有评估' },
]
export const rowCol = (v: number) => ROW.find(r => r.id === v)!.col
export function rowAt(c: Country, year: number) { let v = -1; for (const [y, k] of c.h) { if (y <= year) v = k; else break } return v }
const proj = geoEqualEarth().rotate([-150, 0]).translate([0, 0]).scale(raw.scale)
export const geo = (lon: number, lat: number) => proj([lon, lat]) as [number, number]
export let who = new Uint8Array(N); let P: Pt[] = []; const r0 = rng(77)
export async function loadWorld() { if (P.length) return; const b = new Int16Array(await (await fetch('data/world.bin')).arrayBuffer()); P = []; for (let i = 0; i < N; i++) { P.push([b[i * 3] / 100, b[i * 3 + 1] / 100, r0() * 6.28]); who[i] = b[i * 3 + 2] } }
export const SEA = '#15233a', LAND = '#24395c'
export function worldForm(year = 2025): Form {
  const f = new Form('world' + year, SEA, { dist: 345, el: 1.12, x: 0, z: 2 })
  P.forEach((p, i) => f.add('w', [p], { col: rowCol(rowAt(COUNTRIES[who[i]], year)), scale: 0.72 }))
  f.paint(c => { const p = new Path2D(raw.land); c.fillStyle = LAND; c.fill(p); c.strokeStyle = '#31496f'; c.lineWidth = .22; c.stroke(p) })
  return f
}
export const PINS: [string, string, number, number][] = [['hungary', '匈牙利', 19.05, 47.5], ['brazil', '巴西', -47.9, -15.8], ['usa', '美国', -90, 38.9], ['myanmar', '缅甸', 95.5, 21], ['un', '联合国', -73.97, 40.75], ['ukraine', '乌克兰', 31, 49.8]]
export function newsForm(): Form { const f = worldForm(); f.id = 'worldnews'; for (const [id, t, lon, lat] of PINS) { const [x, z] = geo(lon, lat); f.label(id, t, x, z, 3) } return f }
/** 每个人在站队图里属于谁：与 whoCol 对应 */
export let whoCol = new Uint8Array(N)
export function columnsForm(year = 2025): Form {
  const f = new Form('columns' + year, SEA, { dist: 330, el: 0.95, z: 6 }), W = 40, gap = 48; let k = 0
  const ids = [0, 1, 2, 3]
  ids.forEach((v, ci) => {
    const L: number[] = []; for (let i = 0; i < N; i++) if (rowAt(COUNTRIES[who[i]], year) === v) L.push(i)
    L.sort((a, b) => COUNTRIES[who[b]].pop - COUNTRIES[who[a]].pop || who[a] - who[b]); const cx = (ci - 1.5) * gap, cols = 44, g = W / cols
    f.paint(c => { c.fillStyle = ROW[v].col; c.globalAlpha = .9; c.fillRect(cx - W / 2, 57, W, 1.1) })
    L.forEach((i, q) => { f.add('c' + v, [[cx + (q % cols - (cols - 1) / 2) * g, 54 - ((q / cols) | 0) * .98, 0]], { col: rowCol(v), scale: .92 }); whoCol[k++] = who[i] })
    f.label('c' + v, ROW[v].zh, cx, 68, 0, { sub: `每一万人里有 ${L.length.toLocaleString()} 人` })
  })
  for (let i = 0; i < N && k < N; i++) if (rowAt(COUNTRIES[who[i]], year) === -1) { f.add('none', [[-88 + k % 180, 86, 0]], { col: rowCol(-1), scale: .5 }); whoCol[k++] = who[i] }
  return f
}
export const share = (year: number) => { const a = [0, 0, 0, 0, 0]; let t = 0; for (const c of COUNTRIES) { const v = rowAt(c, year); a[v < 0 ? 4 : v] += c.pop; t += c.pop } return a.map(x => x / t) }
export { S }
