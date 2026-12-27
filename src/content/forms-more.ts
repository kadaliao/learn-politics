import { Form, S, N, face, rng, mixc, type Pt } from '../stage/form.ts'
import { one, glyphPts, CROWD_DARK, CROWD_LIGHT } from './kit.ts'

const PI = Math.PI, TAU = PI * 2, NIGHT = '#1a2438', DIM = ['#3b4b69', '#465a7e', '#33415d'], LIT = ['ochre', '#f7d47e', 'bone', 'ochre']
const near = (P: Pt[], x: number, z: number, skip: number[] = []) => { let b = 0, d = 1e9; P.forEach((p, i) => { const q = Math.hypot(p[0] - x, p[1] - z); if (q < d && !skip.includes(i)) { d = q; b = i } }); return b }
/** 一个个加，颜色和动作由序号决定：站位不变，只有人变 */
const each = (f: Form, P: Pt[], of: (i: number, p: Pt) => { id: string; col: string | string[]; act?: any; scale?: number; you?: boolean }) => P.forEach((p, i) => { const o = of(i, p); f.add(o.id, [p], o) })

// ---------- 第七集 ----------
/** 夜里的广场。arg：亮起来的人数，或 all */
const square = (arg = '0') => {
  const f = new Form('square:' + arg, NIGHT, { dist: 238, el: .72, z: -13 }), b = '#2c3b58'; f.keep = 'square'
  f.box(0, -52, 74, 12, 13, b).box(0, -52, 20, 14, 26, '#34466a').box(0, -43.5, 14, 5, 1.2, '#3e527a', 20).box(0, -41.2, 14, .4, 2, '#3e527a', 21); for (let i = 0; i < 10; i++) f.box((i < 5 ? -33 + i * 5 : 13 + (i - 5) * 5), -45.9, 2.2, .3, 5, i % 3 ? '#1d2940' : '#f0b21b', 4)
  f.add('ruler', one(0, -43.4, 21.2), { col: 'bone', scale: 2.9 }); f.add('guard', S.grid(168, 0, -36, 56, 1.3, 2, 0), { col: '#0f1624', scale: 1.2 })
  const P = S.rows(f.left, 0, -44, 26, 1.13, 1.04, .1, PI - .1, true, undefined, .34, rng(31)), you = near(P, 9, 21), t: number[] = []; for (const [x, z] of [[2, 15], [5.4, 14], [3.6, 17.6]]) t.push(near(P, x, z, [you, ...t]))
  const n = arg === 'all' ? N : +arg, on = (i: number) => arg === 'all' || t.slice(0, n).includes(i) || (i === you && n > 3)
  each(f, P, i => ({ id: i === you ? 'you' : t.includes(i) ? 'first' : 'crowd', col: i === you ? 'red' : on(i) ? LIT : DIM, act: on(i) ? 'cheer' : 'stand', scale: t.includes(i) && on(i) || i === you ? 1.25 : 1, you: i === you }))
  const L = (id: string, k: number, s: string) => f.label(id, s, P[k][0], P[k][1], 3.6, { kind: 'pin' }); L('n0', t[0], '零'); L('n10', near(P, 13, 16), '十个'); L('n1000', near(P, -5, 21), '一千个'); f.label('ruler', '他', 0, -43.4, 28); return f
}
/** 两个广场，只差一个人 */
const squares = (arg = '0') => {
  const f = new Form('squares:' + arg, NIGHT, { dist: 214, el: .86, z: 4 }), on = arg === 'done'; f.keep = 'squares'
  const g = (cx: number) => S.grid(100, cx, 2, 10, 5, 5, 0).sort((a, b) => b[1] - a[1] || a[0] - b[0]); for (const sd of [-1, 1]) f.disc(sd * 34, 2, 33, '#223050')
  each(f, g(-34), i => ({ id: 'left', col: on ? LIT : '#6f86ad', act: on ? 'cheer' : 'stand', scale: 2.7 })); each(f, g(34), i => ({ id: i ? 'right' : 'alone', col: on && !i ? 'ochre' : '#6f86ad', act: on && !i ? 'cheer' : 'stand', scale: 2.7 }))
  f.add('you', one(8, 78, 0, PI), { col: 'red', you: true }).add('far', S.rows(f.left, 0, 2, 78, 1.25, 1.14, 0, TAU, true, undefined, .3), { col: DIM }); const z = 24.5
  f.label('l', '0，1，2，3……99', -34, z + 8, 0, { kind: 'small' }).label('r', '0，2，2，3……99', 34, z + 8, 0, { kind: 'small' }).label('gap', '这里本来该有个“一”', 16.5, z, 9, { kind: 'small' }); return f
}
const leipzig = () => {
  const f = new Form('leipzig', NIGHT, { dist: 236, el: .84, z: 0 }), r = rng(19), W = '#33456a', E = (k: number, a: number): [number, number] => [Math.cos(a) * k, Math.sin(a) * k * .74]
  f.line(Array.from({ length: 73 }, (_, i) => E(65, i / 72 * TAU)), 28, '#26344f'); for (let i = 0; i < 74; i++) { const a = r() * TAU, k = Math.sqrt(r()) * 44, [x, z] = E(k, a); if (Math.hypot(x + 6, z - 2) < 13) continue; f.box(x, z, 4 + r() * 4, 4 + r() * 4, 3 + r() * 5, r() < .5 ? W : '#2c3c5d', 0, r() * .5) }
  f.box(-6, 2, 9, 17, 9, '#4a608c').box(-6, 11, 9, 4, 14, '#4a608c').cyl(-6, 11, 3, 9, '#5b73a3', 14, 8, .1); for (const s of [-1, 1]) f.cyl(-6 + s * 3.2, 11, 1.2, 6, '#5b73a3', 12, 8, .1)
  for (const [a, c] of [[.6, 1], [2.5, -1], [3.8, -1], [5.6, 1]]) { const [x, z] = E(92, a); f.add('police', S.grid(285, x, z, 19, 1.15, 1.25, face(x, z, 0, 0)), { col: '#0f1624', scale: 1.1 }) }
  const P: Pt[] = []; for (let k = 53; k < 80 && P.length < f.left; k += 1.04) { const m = Math.floor(TAU * k * .875 / 1.0); for (let i = 0; i < m; i++) { const a = (i + r() * .4) / m * TAU, [x, z] = E(k, a); P.push([x, z, Math.atan2(-Math.sin(a), Math.cos(a) * .74)]) } }
  f.add('march', P.slice(0, f.left), { col: ['ochre', '#f7d47e', 'bone', '#caa24a', '#8d97ab'], act: 'march' }); if (f.left) f.add('march', S.rows(f.left, -6, 2, 8, 1.2, 1.2, .4, PI - .4), { col: LIT, act: 'march' })
  f.label('ring', '绕城一圈的大路', 0, 55, 3, { kind: 'small' }).label('church', '尼古拉教堂', -6, 11, 25, { kind: 'small' }).label('police', '军警', ...E(92, 5.6), 5, { kind: 'small' }); return f
}
/** 一百间互相看不见的屋子 */
const cells = () => {
  const f = new Form('cells', '#33343b', { dist: 262, el: .92, z: 0 }), k = 10, w = 14.4, h = k * w / 2
  for (let i = 0; i <= k; i++) f.box(0, -h + i * w, k * w, .6, 4.6, '#565863').box(-h + i * w, 0, .6, k * w, 4.6, '#4c4e58')
  for (let r = 0; r < k; r++) for (let c = 0; c < k; c++) { const x = -h + (c + .5) * w, z = -h + (r + .5) * w; f.cyl(x, z - 4.6, .4, 6, 'ink').cyl(x, z - 4.1, .7, 1.6, 'red', 5.2, 10, 1.7); f.add('people', S.grid(100, x, z + 1.4, 12, .98, 1.02, PI), { col: ['bone', '#d6cbb5', '#c4b89f'] }) }
  f.label('horn', '“别人都很满意”', 7.2, 2.6, 9, { kind: 'small' }); return f
}
const oil = () => {
  const f = new Form('oil', '#c9a15a', { dist: 226, el: .74, z: -4 }); f.cyl(0, -14, 9, 5, '#e4c78d').cyl(0, -14, 6, 6, '#efd9a9', 5); f.add('ruler', one(0, -14, 11), { col: 'red', scale: 3.4 })
  for (const [x, z, s] of [[-52, -34, 1.2], [-30, -48, 1], [0, -56, 1.35], [31, -47, 1.05], [54, -32, 1.2]]) { f.disc(x, z, 8 * s, 'ink', .9).line([[x, z], [0, -14]], 1.5, 'ink').cyl(x, z, 4.4 * s, 21 * s, 'ink', 0, 4, .7).cyl(x, z, 5 * s, .8, 'ink', 9 * s, 4).box(x, z, 2.6 * s, 2.6 * s, 1.6, 'red', 21 * s); f.add('crew', S.rows(26, x, z, 7 * s, 1.2, 1.5), { col: 'bone' }) }
  f.add('guard', S.rows(620, 0, -14, 14, 1.5, 1.35, 0, TAU, false), { col: 'ink', scale: 1.1 }); f.add('people', S.rows(f.left, 0, -34, 66, 1.12, 1.03, .2, PI - .2, true, undefined, .34, f.r), { col: ['#6b4f22', '#7c5d2c', '#5a421c'] })
  f.label('ruler', '他', 0, -14, 19).label('people', '你们', -30, 44, 4).link('oil', [-50, 14, -33], [-3, 13, -15], '钱从地下来', 'ink', { bend: .35 }).link('pay', [3, 13, -12], [14, 2, 2], '发给守门的', 'red', { bend: .5 }).link('tax', [20, 1, 36], [6, 8, -8], '税？不用了', 'bone', { bend: .3, dash: true }); return f
}

// ---------- 第八集 ----------
const RAIL = [['court', '法院', 'ink'], ['media', '记者', '#123f7c'], ['civil', '民间团体', '#1f6b50'], ['opp', '反对党', 'ochre'], ['term', '任期', 'bone']] as const
/** 五段栏杆，由人站成。arg：五位，1 是还在，0 是拆了 */
const rails = (arg = '11111') => {
  const f = new Form('rails:' + arg, '#6f9ab8', { dist: 224, el: .82, z: -2 }), ok = [...arg].map(c => c === '1'), gone = ok.filter(x => !x).length, A = [-90, -18, 54, 126, 198].map(d => d * PI / 180); f.keep = 'rails'
  f.cyl(0, 0, 8.5, 2, '#5b87a6').cyl(0, 0, 5, 2, '#dfe6ea', 2); f.add('you', one(0, 0, 4), { col: 'red', scale: 3.2, you: true }); f.ring(0, 0, 25, 11, '#5b87a6', .55)
  RAIL.forEach(([id, zh, col], i) => {
    const a = A[i], x = Math.cos(a) * 41, z = Math.sin(a) * 41, P = S.rows(150, 0, 0, 21, 1.9, 1.62, a - .55, a + .55, true, undefined, .1, rng(9 + i)); f.add(id, P, ok[i] ? { col, scale: 1.55, act: 'hold' } : { col: '#5a7f99', scale: 1.4, act: 'lie' })
    if (ok[i]) {
      if (i === 0) f.temple(x, z, 18, 9, 7, '#efe7d6'); if (i === 1) f.cyl(x, z, 2, 20, '#efe7d6', 0, 10, .5).box(x, z, 10, 5, 6, '#efe7d6').cyl(x, z, 3.4, .8, 'red', 13, 16)
      if (i === 2) for (const [q, w] of [[-6, 0], [0, 2.4], [6, -.6]]) f.box(x + q, z + w, 4.6, 4.6, 4, '#efe7d6').cyl(x + q, z + w, 3.6, 2.8, '#1f6b50', 4, 4, .05); if (i === 3) f.box(x, z, 14, 5, 3, '#efe7d6').box(x, z, 3, 2.4, 3, 'ochre', 3)
      if (i === 4) f.box(x - 4.4, z, 1.8, 2.4, 13, '#efe7d6').box(x + 4.4, z, 1.8, 2.4, 13, '#efe7d6').box(x, z, 10.6, 2.4, 2, '#efe7d6', 13)
    }
    f.label(id, zh, x, z, [15, 23, 10, 9, 18][i], { sub: ok[i] ? ['能说你违法', '天天盯着你', '会上街', '等着你出错', '到点就得走'][i] : '没有了' })
  })
  const all = S.rows(f.left, 0, 0, 52, 1.14, 1.05, 0, TAU, true, undefined, .34, rng(44)), sec = (p: Pt) => { const q = Math.atan2(p[1], p[0]); let b = 0, d = 9; A.forEach((a, i) => { const e = Math.abs(Math.atan2(Math.sin(q - a), Math.cos(q - a))); if (e < d) { d = e; b = i } }); return b }
  each(f, all, (_, p) => { const dn = gone > 3 || !ok[sec(p)]; return { id: 'people', col: dn ? ['#3e5f77', '#486b85', '#37566c'] : CROWD_LIGHT, act: gone > 3 ? 'bow' : 'stand' } }); return f
}

// ---------- 第九集 ----------
const LAND9: [id: string, zh: string, col: string, n: number, x: number, z: number][] = [['red', '红国', 'red', 2700, -52, -6], ['blue', '蓝国', '#2f6fc0', 2400, 56, -10], ['green', '', '#4fa37c', 1250, 2, -50], ['plum', '', '#8d5a8f', 950, 10, 46], ['yellow', '黄国', 'ochre', 800, -38, 42], ['rust', '', 'rust', 700, 48, 38], ['rose', '', 'rose', 500, -2, -14], ['stone', '', '#a9b3b0', 450, 20, 15], ['you', '你的国家', 'bone', 250, -13, 13]]
/** 九个国家。arg：ally / bomb / trade / war / war2 / hege / eu */
const states = (arg = '') => {
  const f = new Form('states' + (arg && ':' + arg), '#1f4852', { dist: 232, el: .86, z: 0 }), at = (id: string) => LAND9.find(l => l[0] === id)!, took = arg === 'war2', cx = new Map(LAND9.map(l => [l[0], [l[4], l[5]] as [number, number]])); f.keep = 'states'
  if (arg === 'eu') { cx.set('rose', [-5, -10]); cx.set('stone', [16, -5]) }
  const road = (a: string, b: string, n: number): Pt[] => { const p = cx.get(a)!, q = cx.get(b)!, L = Math.hypot(q[0] - p[0], q[1] - p[1]), ra = Math.sqrt(at(a)[3]) * .57, rb = Math.sqrt(at(b)[3]) * .57; return Array.from({ length: n }, (_, i) => { const t = (ra + (L - ra - rb) * ((i >> 1) + .5) / (n / 2)) / L, s = i % 2 ? 1 : -1, nx = -(q[1] - p[1]) / L, nz = (q[0] - p[0]) / L; return [p[0] + (q[0] - p[0]) * t + nx * s * .8, p[1] + (q[1] - p[1]) * t + nz * s * .8, s > 0 ? face(...p, ...q) : face(...q, ...p)] as Pt }) }
  for (const [id, zh, col0, n, , ] of LAND9) {
    const [x, z] = cx.get(id)!, col = took && id === 'yellow' ? 'red' : col0, R = Math.sqrt(n) * .57 + 1.8, big = id === 'red' || id === 'blue', hub = arg === 'hege' && id === 'blue', h = hub ? 16 : big ? 6 : 3
    f.disc(x, z, R, col, .34).ring(x, z, R, .7, col).cyl(x, z, big ? 4 : 2.2, h, col).cyl(x, z, .16, big ? 11 : 8, 'ink', h).box(x + 1.7, z, 3.4, .16, 2.1, col, h + (big ? 8.6 : 5.6)); if (hub) f.cyl(x, z, 9, 7, mixc('#2f6fc0', '#ffffff', .12))
    f.add('lead', one(x + (big ? 1.4 : .8), z + 1, h), { col, scale: big ? 2.4 : 1.8 }); let P = S.blob(n + 400, x, z, 1, [x, z + 40]).map(p => [p[0], p[1], 0] as Pt).filter(p => Math.hypot(p[0] - x, p[1] - z) > (hub ? 9.6 : big ? 4.4 : 2.6)).slice(0, n - 1 - (arg === 'trade' && id === 'red' ? 260 : 0)); const Y = P.length
    if (id === 'you') { const k = near(P, x + 2, z + 6); f.add('you', [P[k]], { col: 'red', scale: 1.3, you: true }); P.splice(k, 1) }
    if (id === 'red' && (arg === 'war' || took)) {
      const go = 1300, q = cx.get(took ? 'you' : 'yellow')!, d = face(x, z, ...q), M: Pt[] = []; for (let i = 0; i < go; i++) { const c = i % 13, w = (i / 13) | 0, a = took ? 19 : 10, u = -((c - 6) * 1.25), v = a + w * -.0; const L = took ? 12 + w * .42 : 5 + w * .42; const X = q[0] - Math.sin(d) * L + Math.cos(d) * u, Z = q[1] - Math.cos(d) * L - Math.sin(d) * u; void v; M.push([X, Z, d]) }
      f.add('army', M, { col: 'red', act: 'march' }); P = P.slice(0, Y - go)
    }
    if (id === 'yellow' && arg === 'war') { f.add(id, P.slice(0, 420), { col, act: 'lie' }); P = P.slice(420).map((p, i) => [x - 4 + (i % 30) * 1.0, z + 17 + ((i / 30) | 0) * 1.3, 0]) }
    if (took && id === 'yellow') f.add(id, P, { col: ['#8a6a1c', '#7a4a1a'], act: 'bow' }); else f.add(id, P, { col, act: id === 'yellow' && arg === 'war' ? 'walk' : 'stand' })
    if (zh) f.label(id, took && id === 'yellow' ? '没有黄国了' : zh, x, z, h + (big ? 15 : 12), { kind: big ? undefined : 'small' })
    if (arg === 'bomb' && ['you', 'red', 'blue', 'rose', 'stone', 'plum'].includes(id)) { const s = id === 'you' ? 1 : big ? 1.35 : .8, X = x - (big ? 11 : 4.4), Z = z + (big ? 9 : 2.6); f.cyl(X, Z, 1.5 * s, 11 * s, '#e9ecec', 1, 14).cyl(X, Z, 1.5 * s, 4 * s, 'red', 1 + 11 * s, 14, .05).box(X, Z, 5 * s, .4, 3 * s, 'red', .6).box(X, Z, .4, 5 * s, 3 * s, 'red', .6) }
  }
  const dash = (a: string, b: string, c = 'bone') => f.line([cx.get(a)!, cx.get(b)!], .6, c, .9, [2, 1.4]), lk = (id: string, a: string, b: string, t: string, col: string, o = {}) => { const p = cx.get(a)!, q = cx.get(b)!; f.link(id, [p[0], 6, p[1]], [q[0], 8, q[1]], t, col, { bend: .35, ...o }) }
  if (arg === 'ally') { for (const s of ['you', 'rose', 'stone', 'rust']) dash(s, 'blue'); lk('a1', 'you', 'blue', '同盟', 'bone'); lk('a2', 'rust', 'blue', '同盟', 'bone'); lk('a3', 'red', 'you', '不敢动', 'red', { dash: true }) }
  if (arg === 'war' || took) lk('war', 'red', took ? 'you' : 'yellow', took ? '轮到你了' : '开进去了', 'red', { bend: .4 }); if (arg === 'war') for (const s of ['blue', 'plum', 'rust']) lk('w' + s, 'yellow', s, '求救', 'ochre', { dash: true, bend: .25 })
  if (arg === 'hege') for (const l of LAND9) if (l[0] !== 'blue') { dash('blue', l[0], '#9cc4ff'); if (l[0] !== 'red') lk('h' + l[0], 'blue', l[0], '', '#6fa8ec', { bend: .3 }) }
  if (arg === 'eu') { f.ring(5.5, -8, 25, 1.2, 'ochre', 1).box(5.8, -8, 6, 5, 4, 'ink').cyl(4.4, -8, .9, 9, 'ink', 4, 10).cyl(7, -8, .9, 8, 'ink', 4, 10); f.label('fr', '法国', -7, -10, 14, { kind: 'small' }).label('de', '德国', 19, -5, 14, { kind: 'small' }).label('coal', '煤和钢，一起管', 5.8, -8, 19, { kind: 'small' }) }
  if (arg === 'trade') { const T: Pt[] = []; for (const s of ['red', 'blue', 'rose', 'stone', 'plum', 'yellow', 'green', 'rust']) { dash('you', s, 'ochre'); T.push(...road('you', s, s === 'blue' || s === 'green' || s === 'rust' ? 46 : 26)) } f.add('trade', T.slice(0, f.left), { col: ['ochre', 'bone'], act: 'walk', scale: 1.25 }) }
  if (f.left) f.add('red', S.blob(f.left + 40, -52, -6, 1).slice(40), { col: 'red' }); return f
}

// ---------- 第十集 ----------
/** 一个人抬手，一万个人停下 */
const road = () => {
  const f = new Form('road', '#1f6b50', { dist: 232, el: .82, z: 10 }); f.line([[0, -96], [0, 96]], 9, '#2b7d60').ring(0, -34, 7.4, .9, 'bone', 1, .3, PI - .3); f.add('officer', one(0, -34), { col: 'ochre', scale: 1.25, act: 'vote' }); f.add('you', one(0, -25.6, 0, PI), { col: 'red', scale: 1.15, you: true })
  f.add('people', S.rows(f.left, 0, -34, 10, 1.13, 1.05, .3, PI - .3, true, undefined, .34, f.r), { col: CROWD_LIGHT }); f.label('officer', '他', 0, -34, 4, { kind: 'small' }).label('people', '一万个人', 0, 30, 4); return f
}
const weber3 = () => {
  const f = new Form('weber3', '#1f6b50', { dist: 238, el: .74, z: -10 }), X = [-60, 0, 60], n = Math.floor((N - 3) / 3), c = '#efe7d6'
  f.box(-60, -34, 16, 12, 3, c).box(-60, -35, 10, 8, 3, c, 3).box(-60, -38.4, 6, 1.4, 11, 'ochre', 6); f.crown(-60, -34, 12.6, 1.5); f.add('trad', one(-60, -34, 6), { col: 'ochre', scale: 3.1 })
  f.box(0, -34, 6, 5, 4, '#c08a4a'); f.add('char', one(0, -34, 4), { col: 'red', scale: 3.6, act: 'cheer' }); f.temple(60, -40, 20, 9, 9, c).box(60, -31.6, 7, 3, 2.6, '#c08a4a').box(60, -31.6, 3.4, 2, .5, 'bone', 2.6); f.add('legal', one(60, -34.2), { col: 'ink', scale: 2.6 })
  X.forEach((x, i) => f.add(['p1', 'p2', 'p3'][i], S.grid(i === 2 ? f.left : n, x, 18, 50, 1.06, 1.06, PI, 0, .24, rng(i + 3)), { col: [['bone', '#e6d3a0'], ['bone', '#e9a99c'], ['bone', '#c9cbd2']][i], act: (['bow', 'cheer', 'stand'] as const)[i] }))
  f.label('trad', '传统', -60, -34, 19, { sub: '向来如此' }).label('char', '魅力', 0, -34, 15, { sub: '他不一样' }).label('legal', '法理', 60, -40, 21, { sub: '按章程上来的' }); return f
}
/** 机关。arg = gone：最上面的人走了 */
const post = (arg = '') => {
  const f = new Form('post' + (arg && ':' + arg), '#2c5a48', { dist: 246, el: .8, z: -14 }), w = '#e3dac6'; f.keep = 'post'; f.box(0, -38, 112, 40, 1.2, '#3a6e59'); if (!arg) f.box(0, -66, 12, 8, 9, 'ochre').box(0, -69.4, 6, 1.2, 10, 'red', 9); else f.box(0, -66, 12, 8, 9, w)
  f.add('top', one(0, -65, 9), { col: arg ? 'ink' : 'ochre', scale: arg ? 2 : 3 }); for (let r = 0; r < 7; r++) for (let c = 0; c < 20; c++) { const x = (c - 9.5) * 5.4, z = -54 + r * 5.4; f.box(x, z + .9, 3.4, 1.3, 1.3, w, 1.2); f.add('clerk', one(x, z - .7, 1.2), { col: 'ink', scale: 1.35 }) }
  const V = [-60, -36, -12, 12, 36, 60]; f.line([[-72, -12], [72, -12]], 3.4, '#3a6e59'); for (const x of V) { f.line([[x, -12], [x, 88]], 3.4, '#3a6e59'); f.add('mail', Array.from({ length: 16 }, (_, i) => [x + (i % 2 ? .8 : -.8), -8 + i * 6, i % 2 ? 0 : PI] as Pt), { col: 'ochre', act: 'walk', scale: 1.4 }) }
  const P: Pt[] = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const x = -72 + c * 24, z = 4 + r * 23; if (r > 2 && (c === 0 || c === 6)) continue; f.box(x, z - 8.4, 15, 3, 3.4, '#24493b'); P.push(...S.grid(400, x, z + 1.8, 18, 1, .78, PI)) }
  f.add('people', P.slice(0, f.left), { col: CROWD_LIGHT }); if (f.left) f.add('people', S.grid(f.left, 0, 92, 140, 1.04, 1, PI), { col: CROWD_LIGHT })
  f.label('top', arg ? '新来的' : '皇帝', 0, -66, 23).label('clerk', '机关', -46, -40, 6).label('mail', '邮差', 12, 22, 4, { kind: 'small' }); return f
}
const border = () => {
  const f = new Form('border', '#1f6b50', { dist: 214, el: .78, z: 0 }); f.paint(c => { c.fillStyle = '#35588c'; c.fillRect(0, -220, 220, 440) }); for (let i = 0; i < 26; i++) f.cyl(0, -76 + i * 6 + (i > 12 ? 4 : 0), .5, 4.4, i % 2 ? 'bone' : 'red', 0, 8); f.box(0, 1, .5, 9, .5, 'red', 2.4)
  f.add('a', one(-5, 1, 0, PI / 2), { col: 'ochre', scale: 2.3, act: 'vote' }).add('b', one(5, 1, 0, -PI / 2), { col: 'red', scale: 2.3, act: 'vote' }); f.add('left', S.rows(4999, 4, 1, 16, 1.13, 1.04, PI * .62, PI * 1.38, true, undefined, .3), { col: CROWD_LIGHT }); f.add('right', S.rows(f.left, -4, 1, 16, 1.13, 1.04, -PI * .38, PI * .38, true, undefined, .3), { col: ['#d5e2f3', '#b9cbe6'] })
  f.label('a', '这边他说了算', -5, 1, 8, { kind: 'small' }).label('b', '那边他说了算', 5, 1, 8, { kind: 'small' }); return f
}
/** 投完票，输的一方没有交枪 */
const armed = () => {
  const f = new Form('armed', '#4d6b45', { dist: 226, el: .78, z: 0 }); f.box(-46, -24, 9, 7, 7, 'bone').box(-46, -24, 5, .8, .3, 'ink', 7); f.add('win', S.blob(5200, -46, 6, 1, [-46, -24]).filter(p => Math.abs(p[0] + 46) > 6 || Math.abs(p[1] + 24) > 5), { col: ['bone', 'bone', '#9cc0ea'], act: 'cheer' })
  for (const [x, z] of [[22, -22], [22, 2], [22, 26]]) f.box(x, z, 12, 7, 2.6, '#2b3a22').box(x, z, 6, 4.4, 2, '#2b3a22', 2.6).box(x - 8, z, 9, .9, .9, '#2b3a22', 3.2); f.add('lose', S.grid(f.left, 62, 2, 50, 1.08, 1.02, -PI / 2), { col: ['#2b3322', '#3a4430', 'red', '#2b3322'], act: 'march' })
  f.label('win', '赢了的一边', -46, 6, 5).label('lose', '输了的一边，没有交枪', 62, 2, 5); return f
}

// ---------- 第十一集 ----------
export const ISMS: [id: string, zh: string, col: string][] = [['liberalism', '自由主义', 'ochre'], ['conservatism', '保守主义', '#123f7c'], ['socialism', '社会主义', 'red'], ['communism', '共产主义', '#8f1d12'], ['social-democracy', '社会民主主义', '#d9506a'], ['nationalism', '民族主义', '#1b7f80'], ['populism', '民粹主义', 'rust'], ['anarchism', '无政府主义', '#5b5d66'], ['feminism', '女性主义', '#6d3a78'], ['green', '绿色政治', '#1f6b50'], ['fascism', '法西斯主义', 'ink']]
const plant = (f: Form, open: boolean) => { const c = open ? '#8a5a4a' : '#8d857c'; f.box(0, -56, 74, 18, 10, c); for (let i = 0; i < 6; i++) f.slope(-30.8 + i * 12.3, -56, 12.3, 18, 10, 17, mixc(c, '#ffffff', .08)); for (const x of [-26, -14, 27]) f.cyl(x, -66, 2.6, 27, mixc(c, '#000000', .18), 0, 16, 2).cyl(x, -66, 2.3, 1.6, open ? 'red' : 'ink', 25.6, 16); f.box(0, -46.7, 9, .5, 6, 'ink') }
const river = (f: Form, col: string) => f.line([[-140, -30], [-104, -38], [-86, -22], [-92, 4], [-84, 30], [-98, 54], [-90, 90], [-104, 140]], 15, col)
/** 十一种主义开会。arg：你先救什么 */
const isms = (arg = '') => {
  const f = new Form('isms' + (arg && ':' + arg), '#dcc3b4', { dist: 244, el: .84, z: 2 }), front = ({ plant: ['conservatism', 'socialism', 'nationalism'], people: ['social-democracy', 'feminism', 'liberalism'], river: ['green', 'conservatism'], who: ['populism', 'nationalism', 'communism'] } as Record<string, string[]>)[arg] ?? [], back = ISMS.filter(i => !front.includes(i[0])), n = Math.floor((N - 1) / 11); f.keep = 'isms'
  if (arg !== 'people' && arg !== 'river') plant(f, arg !== 'who'); river(f, arg === 'river' ? '#3f86b8' : '#7d7a66')
  if (front.length) f.disc(0, 52, front.length > 2 ? 52 : 38, '#f3e6da', .75)
  const at = (id: string): [number, number] => { const k = front.indexOf(id); if (k >= 0) return [(k - (front.length - 1) / 2) * 36, 50]; const i = back.findIndex(b => b[0] === id), top = Math.ceil(back.length / 2); if (front.length) return i < top ? [(i - (top - 1) / 2) * 32, -26] : [(i - top - (back.length - top - 1) / 2) * 32, 4]; return i < 4 ? [(i - 1.5) * 35, -20] : i < 8 ? [(i - 5.5) * 35, 14] : [(i - 9) * 35, 48] }
  f.add('you', one(0, front.length ? 76 : 70, 0, PI), { col: 'red', scale: 1.6, you: true }); ISMS.forEach(([id, zh, col], i) => { const [x, z] = at(id), dim = front.length && !front.includes(id); f.cyl(x, z, .35, 9, 'ink', 0, 8).box(x, z, 7, .5, 4, dim ? mixc(col === 'ink' ? '#17181c' : col === 'red' ? '#d3301f' : col === 'ochre' ? '#f0b21b' : col === 'rust' ? '#c4581c' : col, '#dcc3b4', .5) : col, 9); f.add(id, S.blob(i === 10 ? f.left : n, x, z, .94, [0, front.length ? 90 : -40]).filter(p => Math.hypot(p[0] - x, p[1] - z) > .9), { col, act: dim ? 'stand' : front.length ? 'cheer' : 'argue' }); f.label(id, zh, x, z, 15, { kind: 'small' }) })
  if (f.left) f.add('people', S.grid(f.left, 0, 84, 40, 1.1, 1.1, PI), { col: 'bone' }); return f
}
const factory = () => {
  const f = new Form('factory', '#dcc3b4', { dist: 232, el: .7, z: -4 }); f.keep = 'isms'; plant(f, true); river(f, '#7d7a66'); f.add('boss', one(24, -44), { col: 'ink', scale: 2.4 })
  f.add('workers', S.rows(3000, 0, -44, 12, 1.12, 1.05, .5, PI - .5, true, undefined, .3), { col: ['ochre', '#e0a52a', 'bone'], scale: 1.08 }); f.add('town', S.rows(f.left, 0, -44, 58, 1.13, 1.05, .42, PI - .42, true, undefined, .3), { col: CROWD_DARK }); f.label('boss', '老板', 24, -44, 7, { kind: 'small' }).label('workers', '三千个工人', 0, 0, 4).label('town', '镇上的人', 0, 40, 4, { kind: 'small' }).label('river', '没有鱼的河', -88, 14, 3, { kind: 'small' }); return f
}
/** 散会 */
const oneblock = () => { const f = new Form('oneblock', '#dcc3b4', { dist: 250, el: .78, z: -12 }); f.keep = 'isms'; f.box(0, -66, 12, 8, 12, 'ink').box(0, -66, 34, 7, 5, 'ink'); f.add('leader', one(0, -65, 12), { col: 'red', scale: 4 }); f.add('all', S.grid(f.left, 0, 4, 100, 1.06, 1.06, PI), { col: 'ink', act: 'march' }); return f }

// ---------- 第十二集 ----------
/** 弯着画：红的多赢两区。每个字母是一个选区 */
const SNAKE = ['CCCDDDEEEB', 'CCCDDDEEEB', 'CDDDDEEEEB', 'CCCBBBBBBB', 'AAAAAAAAAA']
/** 五十个街区，每区两百人，上面两排是红的。arg：怎么划线 */
const dist = (arg = 'none') => {
  const f = new Form('dist:' + arg, '#d8d4c8', { dist: 236, el: .92, z: 0 }), W = 15, zone = (r: number, c: number) => arg === 'row' ? 'ABCDE'[r] : arg === 'col' ? 'ABCDE'[c >> 1] : arg === 'snake' ? SNAKE[r][c] : '-', X = (c: number) => (c - 4.5) * W, Z = (r: number) => (r - 2) * W, home = arg === 'home'; f.keep = 'dist'
  const cnt: Record<string, { b: number; r: number; x: number; z: number }> = {}; for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) { const q = cnt[zone(r, c)] ??= { b: 0, r: 0, x: 0, z: 0 }; r < 2 ? q.r++ : q.b++; q.x += X(c) / 10; q.z += Z(r) / 10 }
  const cut = !['none', 'home', 'all'].includes(arg); let k = 0
  for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) {
    const x = X(c), z = Z(r), q = cnt[zone(r, c)], red = r < 2; if (cut) f.paint(g => { g.fillStyle = q.r > q.b ? '#eda79c' : '#a9c1e4'; g.fillRect(x - W / 2, z - W / 2, W, W) }); else f.paint(g => { g.strokeStyle = '#c3beb0'; g.lineWidth = .3; g.strokeRect(x - W / 2, z - W / 2, W, W) })
    each(f, S.grid(200, x, z, 14, .9, .9, 0, 0, .16, rng(r * 10 + c + 1)), () => { const off = home && !red && ++k * 5 % 12 < 5; return { id: red ? 'red' : off ? 'off' : 'blue', col: red ? 'red' : off ? '#c9cbc8' : 'blue', act: off ? 'lie' : arg === 'all' ? 'vote' : 'stand', scale: off ? .8 : 1 } })
    if (cut) { if (c === 9 || zone(r, c + 1) !== zone(r, c)) f.box(x + W / 2, z, .8, W + .8, 3.4, 'ink'); if (r === 4 || zone(r + 1, c) !== zone(r, c)) f.box(x, z + W / 2, W + .8, .8, 3.4, 'ink'); if (!c) f.box(x - W / 2, z, .8, W + .8, 3.4, 'ink'); if (!r) f.box(x, z - W / 2, W + .8, .8, 3.4, 'ink') }
  }
  if (cut) for (const [id, q] of Object.entries(cnt)) { const w = q.r > q.b, p = arg === 'snake' ? ({ A: [0, 30], B: [30, 15], C: [-52, -9], D: [-15, -9], E: [30, -9] } as Record<string, [number, number]>)[id] : [q.x, q.z]; f.label('d' + id, w ? '红赢' : '蓝赢', p[0], p[1], 5, { sub: `蓝 ${q.b} 块，红 ${q.r} 块`, kind: 'small' }) }
  f.label('blue', home ? '蓝 来了 3500' : '蓝 6000', 0, 15, 5).label('red', '红 4000', 0, -22.5, 5); if (home) f.label('off', '在家睡觉的 2500', 40, 30, 4, { kind: 'small' }); return f
}
/** 2016：人多的一边，选举人少 */
const college = () => {
  const f = new Form('college', '#d8d4c8', { dist: 230, el: .78, z: -2 }); for (const [sd, n, col, c2] of [[-1, 227, 'blue', '#a9c1e4'], [1, 304, 'red', '#eda79c']] as const) { const w = n / 304 * 48; f.box(sd * 40, -38, w + 4, 18, sd > 0 ? 13 : 8, c2); f.add(sd > 0 ? 'seatR' : 'seatB', S.grid(n, sd * 40, -38, Math.round(w / 2.4), 2.4, 1.0 * 16 / Math.ceil(n / Math.round(w / 2.4)), 0, sd > 0 ? 13 : 8), { col, scale: 1.7 }) }
  const L = f.left, a = Math.round(L * .5111); f.add('blue', S.blob(a, -42, 22, 1, [-42, -30], .8), { col: 'blue' }).add('red', S.blob(L - a, 42, 22, 1, [42, -30], .8), { col: 'red' }); f.label('blue', '6584 万票', -42, 22, 5, { sub: '希拉里' }).label('red', '6298 万票', 42, 22, 5, { sub: '特朗普' }).label('seatB', '227 张选举人票', -40, -38, 17).label('seatR', '304 张选举人票', 40, -38, 22); return f
}

// ---------- 第十三集 ----------
const VAL: [string, number, number][] = [['red', -48, -24], ['ochre', 46, -28], ['#4a86c4', -46, 34], ['bone', 48, 32]]
/** 四个山谷。arg：dam 淹了一个；dark 停电 */
const valley = (arg = '') => {
  const f = new Form('valley' + (arg && ':' + arg), arg === 'dark' ? '#1d3128' : '#4d8159', { dist: 232, el: .82, z: 2 }), r = rng(12), g = arg === 'dark' ? '#2b443a' : '#386646'; f.keep = 'valley'; const M = (x: number, z: number, s: number) => f.cyl(x, z, 8 * s, 15 * s, g, 0, 6, .05).cyl(x, z, 2.7 * s, 5.05 * s, arg === 'dark' ? '#5b6f68' : 'bone', 10 * s, 6, .05)
  for (let i = -7; i <= 7; i++) if (Math.abs(i) > 1) { M(i * 12 + r() * 4, 3 + r() * 5, .8 + r() * .5); if (Math.abs(i) < 6) M(r() * 5 - 2, i * 13 + 3, .8 + r() * .5) } f.cyl(0, 4, 6, 1, 'bone').box(0, 4, 5, 4, 5, '#efe7d6', 1); const n = Math.floor(N / 4)
  VAL.forEach(([col, x, z], i) => { const wet = arg === 'dam' && i === 3; if (wet) f.disc(x, z, 25, '#2f78a8').box(x - 27, z - 8, 3, 26, 8, '#c9c6bd', 0, .35); f.disc(x, z, wet ? 0 : 27, '#5f9468', arg === 'dark' ? .15 : .7); const P = S.blob(i === 3 ? f.left : n, x, z, .93, [0, 4], .92); if (!wet) for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, X = x + Math.cos(a) * 31, Zz = z + Math.sin(a) * 27; if (Math.abs(X) > 14 && Math.abs(Zz - 4) > 12) f.box(X, Zz, 3, 3, 2.4, col).cyl(X, Zz, 2.6, 2, 'ink', 2.4, 4, .05) }
    f.add('v' + i, wet ? P.map((p, k) => { const q = Math.hypot(p[0] - x, p[1] - z), a = Math.atan2(p[1] - z, p[0] - x); return q < 26.5 ? [x + Math.cos(a) * (27 + (k % 9) * 1.1), z + Math.sin(a) * (27 + (k % 9) * 1.1), a, 0] as Pt : p }) : P, { col: arg === 'dark' ? mixc(col === 'red' ? '#d3301f' : col === 'ochre' ? '#f0b21b' : col === 'bone' ? '#efe7d6' : col, '#1d3128', .55) : col, act: wet ? 'walk' : 'stand' }); f.label('v' + i, ['松谷', '石谷', '盐谷', '花谷'][i], x, z, 5, { kind: 'small', sub: '说自己的话' }) })
  f.label('cap', '还空着的首都', 0, 4, 12, { kind: 'small' }); return f
}

// ---------- 第十四集 ----------
/** 两位老先生，一人一边。arg：k 你站孔子，h 你站韩非 */
const debate = (arg = '') => {
  const f = new Form('debate' + (arg && ':' + arg), '#c43a28', { dist: 240, el: .72, z: -10 }); f.keep = 'debate'; for (const sd of [-1, 1]) f.box(sd * 46, -38, 17, 12, 5, sd < 0 ? 'bone' : 'ink').box(sd * 46, -38, 12, 8, 4, sd < 0 ? '#dcd2bd' : '#2b2d34', 5)
  f.add('kong', one(-46, -38, 9, .35), { col: 'bone', scale: 5, act: 'reach' }).add('han', one(46, -38, 9, -.35), { col: 'ink', scale: 5, act: 'reach' }); f.add('you', one(arg === 'k' ? -16 : arg === 'h' ? 16 : 0, arg ? 44 : 50, 0, PI), { col: 'ochre', scale: 2, you: true })
  f.add('left', S.blob(4998, -44, 18, 1, [-46, -38], .86), { col: ['bone', '#f6f0e2', '#dcd2bd'], act: arg === 'k' ? 'cheer' : 'argue' }).add('right', S.blob(f.left, 44, 18, 1, [46, -38], .86), { col: ['ink', '#2b2d34'], act: arg === 'h' ? 'cheer' : 'argue' }); f.label('kong', '孔子', -46, -38, 21, { sub: '先找好人' }).label('han', '韩非', 46, -38, 21, { sub: '先定规矩' }); return f
}
const GL: Record<string, [ground: string, col: string | string[]]> = { 仁: ['#c43a28', ['bone', '#f6f0e2', '#dcd2bd']], 法: ['#d8d4c8', CROWD_DARK], 中: ['#1b7f80', CROWD_LIGHT], 怕: ['#4b2140', ['#e58a74', '#f0a792']], 约: ['#f0b21b', CROWD_DARK], 分: ['#123f7c', CROWD_LIGHT], 公: ['#1f6b50', CROWD_LIGHT], 工: ['#17181c', ['red', 'red', '#e8503f']], 同: ['#9a9ea0', CROWD_DARK], 想: ['#33343b', ['ochre', '#f7d47e', 'bone']] }
/** 一万人站成一个字 */
const glyph = (ch = '众') => { const [g, col] = GL[ch] ?? ['ochre', CROWD_DARK], f = new Form('glyph:' + ch, g, { dist: 400, el: 1.12 }); const P = glyphPts(ch, N, 150, 150), y = near(P, 40, 60); f.add('you', [P[y]], { col: 'red', you: true }); P.splice(y, 1); f.add('glyph', P, { col }); return f }

export const MORE_FORMS: Record<string, (a?: string) => Form> = { square, squares, leipzig, cells, oil, rails, states, road, weber3, post, border, armed, factory, isms, oneblock, dist, college, valley, debate, glyph }
