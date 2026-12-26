import { Form, S, face, rng, N, mixc, hex, type Pt } from '../stage/form.ts'

const PI = Math.PI, TAU = PI * 2
const CROWD_LIGHT = ['bone', 'bone', '#dcd2bd', '#f6f0e2'], CROWD_DARK = ['ink', 'ink', '#2b2d34', '#3a3530']
/** 前景里的一大片民众，留出中间的舞台 */
const people = (f: Form, n: number, o: { cz?: number; r0?: number; a0?: number; a1?: number; col?: string | string[]; act?: any; mix?: [string, number]; gapR?: number; gapA?: number; id?: string; cx?: number; scale?: number } = {}) =>
  f.add(o.id ?? 'people', S.rows(n, o.cx ?? 0, o.cz ?? 0, o.r0 ?? 34, o.gapR ?? 1.15, o.gapA ?? 1.02, o.a0 ?? 0.06, o.a1 ?? PI - 0.06, true, undefined, 0.35, f.r), { col: o.col ?? CROWD_LIGHT, act: o.act, mix: o.mix, scale: o.scale })

/** 半圆形议会：座位逐排升高。colors 按席位从左到右着色 */
function hemicycle(f: Form, cx: number, cz: number, o: { r0?: number; rows?: number; gap?: number; step?: number; seatGap?: number; base: string; parts: [string, string, number][]; a0?: number; a1?: number; act?: any; y0?: number; scale?: number }) {
  const r0 = o.r0 ?? 9, rows = o.rows ?? 9, gap = o.gap ?? 1.7, step = o.step ?? 0.55, sg = o.seatGap ?? 1.15, a0 = o.a0 ?? PI, a1 = o.a1 ?? TAU, y0 = o.y0 ?? 0
  const seats: { p: Pt; a: number }[] = []
  for (let i = 0; i < rows; i++) {
    const R = r0 + i * gap; f.arc(cx, cz, R - gap * .5, R + gap * .5, y0 + (i + 1) * step, a0, a1, mixc(hex(o.base), '#ffffff', 0.04 * (i % 2)), 0, 36)
    const m = Math.floor((a1 - a0) * R / sg); for (let k = 0; k < m; k++) { const a = a0 + (a1 - a0) * (k + .5) / m, x = cx + Math.cos(a) * R, z = cz + Math.sin(a) * R; seats.push({ p: [x, z, face(x, z, cx, cz), y0 + (i + 1) * step], a }) }
  }
  seats.sort((a, b) => a.a - b.a); let k = 0; const tot = o.parts.reduce((s, p) => s + p[2], 0)
  o.parts.forEach(([id, col, w], i) => { const e = i === o.parts.length - 1 ? seats.length : Math.round(k + seats.length * w / tot); f.add(id, seats.slice(k, e).map(s => s.p), { col, act: o.act, scale: o.scale }); k = e })
  return r0 + rows * gap
}
const one = (x: number, z: number, y = 0, rot = 0): Pt[] => [[x, z, rot, y]]

export type FormMaker = () => Form
export const FORMS: Record<string, FormMaker> = {
  /** 序：众 */
  zhong: () => { const f = new Form('zhong', 'ochre', { dist: 440, el: 1.12 }, 0); f.add('you', [[64, 88.5, .25, 0]], { col: 'red', you: true }).add('glyph', glyphPts('众', N - 1, 150, 164), { col: CROWD_DARK }); return f },

  nature: () => {
    const f = new Form('nature', '#a9aaa4', { dist: 210, el: 0.8, z: -5 }); const r = rng(5)
    const pts = S.scatter(N, (x, z) => Math.hypot(x, z * 1.15) < 92, [-92, -82, 92, 82], 1.15, () => r() * TAU, 21)
    f.add('alone', pts.slice(0, 9000), { col: ['ink', 'blue', 'red', 'bone', 'ochre', 'green'], act: 'stand' }); f.add('fight', pts.slice(9000), { col: ['red', 'ink'], act: 'argue' })
    f.label('a', '谁也不欠谁', -34, -14, 4, { kind: 'small' }).label('b', '谁也护不了谁', 30, 22, 4, { kind: 'small' })
    return f
  },
  /** 一万人拼成的巨人 */
  leviathan: () => {
    const f = new Form('leviathan', 'red', { dist: 385, el: 1.08, z: 0 })
    const pts = S.mask(N - 260, 170, 150, c => {
      c.translate(85, 0); const P = (s: string) => c.fill(new Path2D(s))
      P('M-13 22 L-15 6 L-7.5 14 L0 2 L7.5 14 L15 6 L13 22 Z'); c.beginPath(); c.ellipse(0, 35, 12.5, 15, 0, 0, 7); c.fill(); c.fillRect(-6, 46, 12, 12)
      P('M-6 53 C-20 56 -40 58 -46 72 C-52 90 -48 112 -58 146 L58 146 C48 112 52 90 46 72 C40 58 20 56 6 53 Z')
      P('M-44 66 C-56 70 -66 74 -70 84 L-62 92 C-56 88 -50 86 -40 88 Z'); P('M44 66 C56 70 66 74 70 84 L62 92 C56 88 50 86 40 88 Z')
      c.save(); c.translate(-67, 88); c.rotate(-.12); c.fillRect(-2.6, -78, 5.2, 74); P('M-2.6 -78 L0 -88 L2.6 -78 Z'); c.fillRect(-9, -6, 18, 4); c.restore()
      c.save(); c.translate(67, 88); c.rotate(.1); c.fillRect(-1.9, -72, 3.8, 96); c.beginPath(); c.lineWidth = 4; c.arc(7, -72, 7, Math.PI, Math.PI * 2.3); c.stroke(); c.restore()
    }, .2)
    const crown = pts.filter(p => p[1] < -53 && Math.abs(p[0]) < 16), arms = pts.filter(p => !(p[1] < -53 && Math.abs(p[0]) < 16) && (Math.abs(p[0]) > 60 && p[1] < 20)), body = pts.filter(p => !crown.includes(p) && !arms.includes(p))
    f.add('crown', crown, { col: 'ochre' }); f.add('arms', arms, { col: 'ink' }); f.add('body', body, { col: ['bone', '#f6f0e2', '#dcd2bd'], act: 'stand' })
    const r = rng(8); for (let i = 0; i < 26; i++) { const x = -92 + i * 7.4 + r() * 2, z = 80 + r() * 5, w = 3 + r() * 2.4; f.box(x, z, w, 3.4, 2 + r() * 2, 'ink'); f.box(x, z, w * .7, 2.4, 1, '#3a2320', 3.6) } f.cyl(14, 82, 1.6, 9, 'ink', 0, 10).cyl(14, 82, 1.9, 4, '#3a2320', 9, 10, .1)
    f.add('town', S.scatter(f.left, (x, z) => z > 85 && z < 92, [-90, 85, 90, 92], 1.4, () => Math.PI, 3), { col: 'ink' })
    f.label('sword', '剑：惩罚的权力', -74, -58, 2, { kind: 'small' }).label('staff', '杖：信仰的权力', 78, -52, 2, { kind: 'small' }).label('body', '身体：你，和另外九千多人', 0, 26, 3, { kind: 'small' })
    return f
  },
  /** 选举实验：三种颜色的一万张票 */
  votes: () => { const f = new Form('votes', '#d8d4c8', { dist: 246, el: .86, z: 0 }); f.add('red', S.blob(4000, -52, 2, 1.0, [0, 40]), { col: 'red' }); f.add('blue', S.blob(3500, 18, -14, 1.0, [0, 40]), { col: 'blue' }); f.add('yellow', S.blob(2500, 66, 22, 1.0, [0, 40]), { col: 'ochre' }); f.label('red', '红 4000', -52, 2, 4).label('blue', '蓝 3500', 18, -14, 4).label('yellow', '黄 2500', 66, 22, 4); return f },
  plural: () => { const f = new Form('plural', '#d8d4c8', { dist: 240, el: .8, z: -2 }); f.cyl(0, -34, 9, 7, 'red').add('win', one(0, -34, 7), { col: 'red', scale: 4 }); f.add('red', S.blob(3999, 0, -6, .8, [0, -34], .62).filter(p => Math.hypot(p[0], p[1] + 34) > 11), { col: 'red', act: 'cheer' }); f.add('blue', S.blob(3500, -58, 34, 1, [-90, 90], .6), { col: 'blue' }); f.add('yellow', S.blob(f.left, 58, 34, 1, [90, 90], .6), { col: 'ochre' }); f.label('win', '红当选', 0, -34, 16).label('lose', '六千人没有选他', 0, 58, 3, { kind: 'small' }); return f },
  runoff: () => { const f = new Form('runoff', '#d8d4c8', { dist: 250, el: .82, z: 0 }); f.add('red', S.blob(4000, -48, 0, 1, [0, 40]), { col: 'red' }); f.add('y2r', S.rows(500, -48, 0, 36.6, 1.1, 1.05, 0, TAU), { col: 'ochre' }); f.add('blue', S.blob(3500, 46, 0, 1, [0, 40]), { col: 'blue', act: 'cheer' }); f.add('y2b', S.rows(2000, 46, 0, 34.2, 1.1, 1.05, 0, TAU), { col: 'ochre', act: 'cheer' }); f.label('red', '红 4500', -48, 0, 4).label('blue', '蓝 5500', 46, 0, 4, { sub: '反超当选' }); return f },
  twoparty: () => { const f = new Form('twoparty', '#d8d4c8', { dist: 240, el: .9, z: 0 }); f.add('red', S.blob(4550, -48, 0, 1, [0, 40]), { col: 'red' }); f.add('blue', S.blob(5300, 48, 0, 1, [0, 40]), { col: 'blue' }); f.add('yellow', S.blob(f.left, 0, 52, 1.1, [0, 90]), { col: 'ochre' }); f.label('red', '红', -48, 0, 4).label('blue', '蓝', 48, 0, 4).label('yellow', '还剩一百五十人', 0, 52, 4, { kind: 'small' }); return f },
  seats: () => { const f = new Form('seats', '#d8d4c8', { dist: 206, el: .8, z: -4 }); hemicycle(f, 0, 6, { r0: 15, rows: 13, gap: 2, step: .6, base: '#bdb6a6', parts: [['red', 'red', 40], ['yellow', 'ochre', 25], ['blue', 'blue', 35]], scale: 1.15 }); people(f, f.left, { cz: 2, r0: 46, col: CROWD_DARK }); f.label('red', '红 40 席', -33, -10, 10).label('yellow', '黄 25 席', 0, -36, 12).label('blue', '蓝 35 席', 33, -10, 10); f.link('r2y', [-26, 9, -12], [-2, 9, -30], '来我这边？', 'red', { bend: .4 }).link('b2y', [26, 9, -12], [4, 9, -30], '来我这边？', 'blue', { bend: .4 }); return f },
  monarchy: () => {
    const f = new Form('monarchy', 'ochre', { dist: 211, el: 0.74, z: -5 }); const c = '#c98d12', T = [24, 18.5, 13, 8, 3.4], H = 3.6
    T.forEach((s, i) => f.box(0, -8, s * 2, s * 2, H * (i + 1), i % 2 ? c : '#bb8210'))
    const ring = (s: number, y: number, inner: number, col: any, id: string, n: number) => { const P: Pt[] = []; for (let k = 0; k < 2; k++) { const e = inner + 1.1 + k * 1.7; if (e > s - .6) break; const per = Math.floor(e * 8 / 1.35); for (let i = 0; i < per; i++) { const t = i / per * 4, q = t | 0, u = (t - q) * 2 - 1; const [x, z] = q === 0 ? [u * e, e] : q === 1 ? [e, -u * e] : q === 2 ? [-u * e, -e] : [-e, u * e]; P.push([x, z - 8, face(x, z, 0, 0), y]) } } f.add(id, P.slice(0, n), { col, act: 'bow' }) }
    f.add('king', one(0, -8, H * 5), { col: 'red', scale: 3.4 }); f.crown(0, -8, H * 5 + 5.6, 1.5)
    ring(8, H * 4, 3.4, 'red', 'court', 90); ring(13, H * 3, 8, 'blue', 'nobles', 200); ring(18.5, H * 2, 13, 'green', 'clergy', 300); ring(24, H, 18.5, 'ink', 'army', 400)
    f.add('people', S.scatter(f.left, (x, z) => (Math.abs(x) > 27 || Math.abs(z + 8) > 27) && Math.hypot(x, z + 4) < 78, [-78, -74, 78, 74], 1.12, (x, z) => face(x, z, 0, -8), 4), { col: CROWD_LIGHT, act: 'bow' })
    f.label('king', '君主', 0, -8, H * 5 + 9).label('nobles', '贵族与大臣', 13, -8, H * 3 + 3, { kind: 'small' }).label('army', '军队', -23, 12, H + 3, { kind: 'small' }).label('people', '臣民', -48, 30, 3)
    f.link('order', [0, H * 5 + 1, -5], [30, 1, 34], '敕令', 'red', { bend: .3 }).link('tax', [-44, 1, 26], [-9, H * 4, -2], '赋税与兵役', 'ink', { bend: .3 }).link('grant', [2, H * 5 + 2, -10], [13, H * 3 + 1, -20], '封赏与罢黜', 'blue', { bend: .45 })
    return f
  },
  'constitutional-monarchy': () => {
    const f = new Form('constitutional-monarchy', 'blue', { dist: 214, el: 0.8, z: -5 }); const b = '#1d5296'
    hemicycle(f, 14, -10, { r0: 9, rows: 9, base: b, parts: [['gov', 'ochre', 55], ['opp', 'bone', 45]] })
    f.cyl(14, -10, 4.4, 1.6, '#2a63ab'); f.add('pm', one(14, -10, 1.6), { col: 'red', scale: 2.5 }); f.add('cabinet', S.rows(14, 14, -10, 6.4, 1.3, 1.5, .2, PI - .2, false), { col: 'ochre', scale: 1.25 })
    f.cyl(-46, -22, 5.2, 8, '#d9d1c0', 0, 28, 3.6).cyl(-46, -22, 4.4, 1, '#efe7d6', 8); f.add('monarch', one(-46, -22, 9), { col: 'ochre', scale: 2.9 }); f.crown(-46, -22, 9 + 4.8, 1.3)
    f.add('guard', S.rows(60, -46, -22, 8, 1.6, 1.7, 0, TAU, false), { col: 'red' })
    people(f, f.left, { cz: -14, r0: 40, gapA: 1.06 })
    f.label('monarch', '君主', -46, -22, 18, { sub: '象征，不决策' }).label('pm', '首相', 14, -10, 6.6).label('parl', '议会', 14, -33, 8).label('people', '选民', -30, 44, 3)
    f.link('elect', [-24, 1, 32], [4, 3, -13], '选举议员', 'ochre', { bend: .35 }).link('trust', [30, 6, -20], [17, 5, -9], '信任与倒阁', 'red', { bend: .5 }).link('advise', [10, 5, -11], [-42, 11, -21], '“建议”', 'bone', { bend: .32 }).link('appoint', [-43, 14, -23], [11, 6, -12], '礼节性任命', 'sky', { bend: .55, dash: true })
    return f
  },
  parliamentary: () => {
    const f = new Form('parliamentary', 'green', { dist: 204, el: 0.78, z: -5 }); const b = '#2f8264'
    hemicycle(f, 0, -8, { r0: 11, rows: 12, base: b, parts: [['gov', 'red', 34], ['ally', 'ochre', 19], ['opp', 'blue', 30], ['small', 'bone', 17]] })
    f.cyl(0, -8, 5.4, 3, '#3a9574'); f.add('pm', one(0, -8, 3), { col: 'red', scale: 2.8 }); f.add('cabinet', S.rows(16, 0, -8, 7.6, 1.3, 1.5, .1, PI - .1, false), { col: ['red', 'red', 'ochre'], scale: 1.3 })
    f.cyl(48, -34, 3.4, 3, '#d9d1c0'); f.add('head', one(48, -34, 3), { col: 'bone', scale: 2.2 })
    people(f, f.left, { cz: -12, r0: 43, gapA: 1.05 })
    f.label('pm', '总理', 0, -8, 9).label('gov', '执政联盟', -24, -20, 9, { kind: 'small' }).label('opp', '反对党', 25, -18, 9, { kind: 'small' }).label('head', '虚位总统', 48, -34, 8, { kind: 'small', sub: '礼仪性元首' }).label('people', '选民', -34, 42, 3)
    f.link('elect', [-16, 1, 34], [-10, 3, -4], '只投这一票', 'ochre', { bend: .4 }).link('make', [-19, 7, -21], [-2, 7, -9], '推举', 'bone', { bend: .45 }).link('unmake', [21, 7, -20], [3, 7, -9], '不信任投票', 'red', { bend: .45 }).link('dissolve', [4, 5, -5], [30, 7, -8], '提请解散', 'ink', { bend: .5, dash: true })
    return f
  },
  presidential: () => {
    const f = new Form('presidential', '#d8d4c8', { dist: 221, el: 0.78, z: -5 }); const s = '#c3bdae'
    f.cyl(-34, -14, 10, 4, s).cyl(-34, -14, 7, 5, s, 4).cyl(-34, -14, 4, 4, '#d3301f', 9); f.add('president', one(-34, -14, 13), { col: 'red', scale: 3 }); f.add('cabinet', S.rows(22, -34, -14, 5.6, 1.4, 1.5, 0, TAU, false, () => 9), { col: 'ink', scale: 1.2 }); f.add('gov', S.rows(90, -34, -14, 7.8, 1.3, 1.2, 0, TAU, false, () => 4), { col: 'grey' })
    hemicycle(f, 34, -10, { r0: 6, rows: 11, base: s, parts: [['congressA', 'blue', 49], ['congressB', 'red', 51]], step: .7 })
    f.temple(0, -46, 18, 10, 7, '#efe7d6', 0); f.add('court', S.grid(9, 0, -38.5, 9, 1.9), { col: 'ink', scale: 1.7 })
    const pts = S.rows(f.left, 0, -14, 46, 1.15, 1.05, .1, PI - .1, true, undefined, .3, f.r); const path = (sx: number, ex: number, ez: number, n: number, off: number) => { const o: Pt[] = []; for (let i = 0; i < n; i++) { const t = i / n, x = sx + (ex - sx) * t + ((i % 3) - 1) * 1.3 + off, z = 32 + (ez - 32) * t; o.push([x, z, face(sx, 32, ex, ez)]) } return o }
    f.add('voteP', path(-12, -32, -1, 90, 0), { col: 'red', act: 'walk' }); f.add('voteC', path(12, 32, -3, 90, 0), { col: 'blue', act: 'walk' })
    f.add('people', pts.slice(0, f.left), { col: CROWD_DARK })
    f.label('president', '总统', -34, -14, 19).label('congress', '国会', 34, -28, 10).label('court', '最高法院', 0, -46, 14, { kind: 'small' }).label('people', '选民', 0, 52, 3, { sub: '投两张不同的票' })
    f.link('voteP', [-14, 1, 34], [-32, 4, -4], '选总统', 'red', { bend: .3 }).link('voteC', [14, 1, 34], [32, 4, -6], '选国会', 'blue', { bend: .3 }).link('veto', [-31, 15, -14], [28, 8, -16], '否决法案', 'red', { bend: .22 }).link('impeach', [30, 6, -8], [-28, 9, -10], '弹劾 / 卡预算', 'blue', { bend: .12, side: -.12 }).link('review', [4, 9, -40], [30, 8, -22], '违宪审查', 'ink', { bend: .4 })
    return f
  },
  'semi-presidential': () => {
    const f = new Form('semi-presidential', '#2a6fae', { dist: 211, el: 0.8, z: -5 }); const b = '#3a80c0'
    hemicycle(f, 0, -16, { r0: 12, rows: 11, base: b, parts: [['left', 'red', 30], ['mid', 'ochre', 32], ['right', 'ink', 38]] })
    f.cyl(-19, 4, 5, 9, '#efe7d6').cyl(15, 2, 4.4, 4, '#efe7d6'); f.add('president', one(-19, 4, 9), { col: 'red', scale: 3.1 }); f.add('pm', one(15, 2, 4), { col: 'ochre', scale: 2.6 })
    f.add('cabinet', S.rows(18, 15, 2, 6, 1.4, 1.5, 0, PI, false), { col: 'ochre', scale: 1.25 })
    people(f, f.left, { cz: -14, r0: 46 })
    f.label('president', '总统', -19, 4, 15.5, { sub: '外交、国防' }).label('pm', '总理', 15, 2, 9.6, { sub: '内政、预算' }).label('parl', '议会', 0, -46, 10).label('people', '选民', 0, 52, 3)
    f.link('voteP', [-20, 1, 34], [-19, 10, 8], '直选总统', 'red', { bend: .3 }).link('voteC', [30, 1, 32], [20, 4, -16], '选议会', 'ochre', { bend: .45 }).link('appoint', [-16, 13, 3], [12, 9, 2], '任命', 'red', { bend: .3 }).link('censure', [8, 7, -30], [16, 9, -1], '可以倒阁', 'ink', { bend: .4 }).link('dissolve', [-19, 14, 1], [-12, 7, -28], '可以解散', 'bone', { bend: .4 })
    return f
  },
  'one-party': () => {
    const f = new Form('one-party', '#c22a1c', { dist: 226, el: 0.84, z: -5 }); const s = '#a92015'
    const L = [{ z: -52, w: 12, y: 12, t: '中央' }, { z: -36, w: 26, y: 9, t: '省' }, { z: -20, w: 42, y: 6, t: '市、县' }, { z: -4, w: 60, y: 3, t: '乡镇' }]
    L.forEach((l, i) => { f.box(0, l.z, l.w, 13, l.y, s); f.box(0, l.z, 5, 15.9, l.y + .5, '#f0b21b')
      const half = l.w / 2 - 3.4, cols = Math.max(1, Math.floor(half / 1.5)); for (const sd of [-1, 1]) f.add('state', S.grid(cols * 5, sd * (3.6 + half / 2), l.z, cols, 1.45, 2.1, 0, l.y), { col: 'bone' })
      f.label('l' + i, l.t, l.w / 2 + 1, l.z, l.y + 2, { kind: 'small' }) })
    f.add('leader', one(0, -54, 12.5), { col: 'ochre', scale: 2.6 }); f.add('core', S.grid(6, 0, -50.5, 6, .85, 1, 0, 12.5), { col: 'ochre', scale: 1.2 })
    for (const l of L.slice(1)) f.add('party', S.grid(18, 0, l.z, 3, 1.5, 2, 0, l.y + .5), { col: 'ochre', scale: 1.15 })
    f.line([[0, 4], [0, 74]], 4, 'ochre', 1)
    const blocks: Pt[] = [], pm: Pt[] = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) { const cx = (c - 4.5) * 13.6 + (c > 4 ? 3 : -3), cz = 11 + r * 11.6; for (let i = 0; i < 160; i++) { const x = cx + (i % 15 - 7) * .8, z = cz + (((i / 15) | 0) - 5) * .92; (((i * 31 + c * 7 + r * 13) % 15) === 3 ? pm : blocks).push([x, z, PI]) } }
    f.line(Array.from({ length: 6 }, (_, r) => [[-74, 11 + r * 11.6], [74, 11 + r * 11.6]] as [number, number][]).flat().slice(0, 0), 1, 'ochre')
    for (let r = 0; r < 6; r++) f.line([[-72, 11 + r * 11.6 + 5.6], [72, 11 + r * 11.6 + 5.6]], .5, 'ochre', .8)
    f.add('members', pm.slice(0, 640), { col: 'ochre', scale: 1.12 }); f.add('people', blocks.slice(0, f.left), { col: CROWD_DARK }); if (f.left) f.add('people', S.grid(f.left, 0, 82, 120, 1.1, 1.1, PI), { col: CROWD_DARK })
    f.label('party', '执政党', 0, -54, 20, { sub: '主干贯穿每一层' }).label('state', '国家机关', 24, -36, 13, { kind: 'small' }).label('members', '党员与基层组织', -46, 30, 4, { kind: 'small' }).label('people', '民众', 44, 58, 3)
    f.link('lead', [1.5, 15, -50], [1.5, 5, -4], '领导与任命', 'ochre', { bend: .25 }).link('state', [3, 13, -50], [22, 8, -20], '人事与政策', 'ochre', { bend: .35 }).link('ground', [0, 5, 0], [0, 1, 56], '组织延伸到基层', 'ochre', { bend: .2 }).link('up', [-34, 1, 34], [-20, 5, -5], '逐级选举与反映意见', 'bone', { bend: .35, dash: true })
    return f
  },
  junta: () => {
    const f = new Form('junta', 'olive', { dist: 211, el: 0.72, z: -5 }); const s = '#55532c'
    f.box(0, -30, 40, 12, 7, s).box(0, -30, 30, 7, 2, s, 7); f.add('generals', S.grid(7, 0, -29, 7, 4, 1, 0, 9), { col: 'ink', scale: 2.4 })
    for (const sd of [-1, 1]) for (let r = 0; r < 4; r++) f.add('troops', S.grid(168, sd * 44, -44 + r * 15, 14, 1.5, 1.05 + .3, 0), { col: ['#3d4022', '#494b28', '#31331b'], act: 'march' })
    for (const sd of [-1, 1]) { f.box(sd * 24, -10, 7, 12, 2.6, '#3a3b20').box(sd * 24, -10, 4.4, 6, 2, '#3a3b20', 2.6).box(sd * 24, -1.5, .9, 9, .9, '#3a3b20', 3.2) }
    for (let i = 0; i < 35; i++) f.box(-68 + i * 4, 20, .5, .5, 4.6, 'ink'); f.box(0, 20, 137, .35, .35, 'ink', 3.9).box(0, 20, 137, .35, .35, 'ink', 1.9)
    f.box(3, 6, 3, 3, .5, 'bone', 1.2, .5).box(4.4, 6.7, .5, 3, 3, 'bone', 0, .5); f.add('civil', one(8, 9), { col: 'bone', scale: 1.4 })
    people(f, f.left, { cz: -34, r0: 60, a0: .22, a1: PI - .22 })
    f.label('generals', '军政委员会', 0, -30, 15).label('civil', '被推翻的文官政府', 5, 6, 6, { kind: 'small' }).label('people', '民众', -30, 44, 4).label('troops', '军队', 46, -30, 5, { kind: 'small' })
    f.link('command', [-8, 11, -28], [-40, 3, -20], '指挥', 'ink', { bend: .4 }).link('decree', [6, 10, -26], [20, 1, 36], '法令代替法律', 'ochre', { bend: .28 }).link('coup', [-24, 6, -4], [1, 3, 6], '政变', 'red', { bend: .6 })
    return f
  },
  personalist: () => {
    const f = new Form('personalist', '#33343b', { dist: 214, el: 0.8, z: -5 })
    f.cyl(0, -20, 6, 6, '#4a4b54').cyl(0, -20, 4, 9, '#5a5b65', 6); f.add('leader', one(0, -20, 15), { col: 'red', scale: 3.6 })
    f.add('family', S.rows(14, 0, -20, 4.9, 1, 1.9, 0, TAU, true, () => 6), { col: 'ochre', scale: 1.3 }); f.add('guard', S.rows(300, 0, -20, 12, 1.6, 1.4, 0, TAU, false), { col: 'red' })
    const sh = new Path2D(); sh.arc(0, 11.6, 1.7, 0, 7); sh.moveTo(-1.1, 0); sh.lineTo(-2.2, 6); sh.lineTo(-2.8, 9.8); sh.lineTo(2.8, 9.8); sh.lineTo(2.2, 6); sh.lineTo(1.1, 0); const pc = document.createElement('canvas').getContext('2d')!; const inS = (x: number, z: number) => { const X = x + 2, Z = z + 20, c = Math.cos(-.62), q = Math.sin(-.62); return pc.isPointInPath(sh, (X * c - Z * q * -1) / 7.4, (Z * c - X * q) / 7.4 ) }
    const a = S.rows(f.left, 0, -20, 28, 1.14, 1.04, 0, TAU, true, undefined, .3, f.r); const dark = a.filter(q => inS(q[0], q[1])), lit = a.filter(q => !inS(q[0], q[1])); f.add('shadow', dark, { col: ['#3c3a3c', '#454244', '#302f33'], act: 'bow' }); f.add('cheer', lit.slice(0, 1200), { col: CROWD_LIGHT, act: 'cheer' }); f.add('people', lit.slice(1200), { col: ['bone', '#e3d8c2', '#d6cbb5'] })
    f.label('leader', '领袖', 0, -20, 23).label('family', '家人、亲信', 8, -16, 9.5, { kind: 'small' }).label('guard', '卫队', -15, -10, 4, { kind: 'small' }).label('shadow', '他的影子比他大得多', 34, 32, 4, { kind: 'small' }).label('people', '民众', -44, 34, 3)
    f.link('buy', [2, 17, -18], [13, 2, -10], '用好处换忠诚', 'ochre', { bend: .5 }).link('fear', [-3, 17, -18], [-36, 1, 20], '宣传与恐惧', 'red', { bend: .3 })
    return f
  },
  theocracy: () => {
    const f = new Form('theocracy', 'teal', { dist: 216, el: 0.74, z: -5 }); const s = '#d9d1c0', t = '#2fa3a0'
    f.box(0, -44, 44, 16, 4, s).box(0, -46, 34, 12, 4, s, 4).cyl(0, -46, 9, 7, s, 8).dome(0, -46, 9.6, 15, t, 1.15).cyl(0, -46, .5, 3.4, 'ochre', 25.5, 8, .1); for (const sd of [-1, 1]) f.cyl(sd * 26, -46, 1.9, 24, s, 0, 14, 1.5).dome(sd * 26, -46, 2.2, 24, t, 1.5, 14, 5)
    for (let i = 0; i < 5; i++) f.box(0, -34 + i * 2, 14 - i * .6, 2, 4 - i * .8, s)
    f.add('supreme', one(0, -37.5, 4), { col: 'ink', scale: 3 }); f.add('clergy', S.grid(12, 0, -21, 12, 2.6, 1), { col: 'bone', scale: 1.8 }); f.box(0, -21, 36, 3, .01, s)
    f.box(-24, -10, 12, 9, 2, s).box(24, -10, 16, 11, 2, s); f.add('president', one(-24, -10, 2), { col: 'ochre', scale: 2.2 }); f.add('parl', S.grid(48, 24, -10, 8, 1.8, 1.6, 0, 2), { col: 'ochre' })
    const rows: Pt[] = []; for (let r = 0; r < 62; r++) for (let c = 0; c < 170; c++) { const x = (c - 84.5) * .98, z = 4 + r * 1.22; if (Math.abs(x) > 82 - Math.max(0, r - 34) * 1.1 || Math.abs(x) < 1.6) continue; rows.push([x, z, PI]) }
    f.add('people', rows.slice(0, f.left), { col: ['bone', '#f6f0e2'] }); if (f.left) f.add('people', S.grid(f.left, 0, 84, 100, 1, 1.2, PI), { col: 'bone' })
    f.label('supreme', '最高宗教领袖', 0, -37.5, 10.5).label('clergy', '宗教法学家', -17, -21, 5, { kind: 'small', sub: '审查候选人与法律' }).label('president', '民选总统', -24, -10, 7, { kind: 'small' }).label('parl', '民选议会', 24, -10, 5, { kind: 'small' }).label('people', '信众 / 选民', 40, 34, 3)
    f.link('appoint', [3, 9, -36], [10, 3, -21], '任命', 'ink', { bend: .5 }).link('filter', [-10, 4, -20], [-23, 6, -12], '筛选', 'red', { bend: .7 }).link('elect', [-36, 1, 16], [-27, 4, -8], '投票', 'ochre', { bend: .5 }).link('elect2', [36, 1, 16], [27, 4, -8], '投票', 'ochre', { bend: .5 })
    return f
  },
  oligarchy: () => {
    const f = new Form('oligarchy', 'plum', { dist: 209, el: 0.76, z: -5 }); const s = '#6d3560'
    f.box(0, -28, 46, 18, 12, s).box(0, -28, 26, 6, 1.6, '#e2d8c4', 12); const seat: Pt[] = []; for (let i = 0; i < 7; i++) { const x = (i - 3) * 3.6; seat.push([x, -33, 0, 12]) } seat.push([-15.4, -28, PI / 2, 12], [15.4, -28, -PI / 2, 12]); f.add('rich', seat, { col: 'ink', scale: 2.3 })
    for (const p of seat) f.cyl(p[0], p[1], 1.0, .25, 'ink', 12 + 3.75, 14).cyl(p[0], p[1], .62, 1.5, 'ink', 12 + 3.9, 14); f.cyl(0, -28, 2.6, 1.6, 'ochre', 13.6).cyl(-6, -28, 1.4, 1, 'ochre', 13.6).cyl(7, -28, 1.7, 2.2, 'ochre', 13.6)
    f.box(0, -4, 22, 8, 3, '#8a4a7a'); f.add('puppet', S.grid(5, 0, -4, 5, 4, 1, 0, 3), { col: 'red', scale: 1.9, act: 'reach' })
    const all = S.rows(f.left, 0, -20, 38, 1.15, 1.05, .04, PI - .04, true, undefined, .4, f.r); f.add('people', all, { col: ['bone', '#cfc4ae', '#b8a993'] })
    f.label('rich', '少数富人 / 家族', 0, -28, 20).label('puppet', '台前的政客', 0, -4, 7.6).label('people', '其他人', -38, 34, 3)
    f.link('s1', [-9, 14, -26], [-6, 7, -5], '出钱', 'ochre', { bend: .15 }).link('s2', [9, 14, -26], [6, 7, -5], '出人', 'ochre', { bend: .15 }).link('policy', [5, 5, -6], [15, 13, -24], '回报：合同与牌照', 'red', { bend: .35, side: .25 }).link('vote', [26, 1, 24], [7, 5, -2], '投票', 'bone', { bend: .35, dash: true })
    return f
  },
  'competitive-authoritarian': () => {
    const f = new Form('competitive-authoritarian', 'rust', { dist: 214, el: 0.7, z: -5 }); const x0 = -52, x1 = 52, hl = 19, hr = 1, Y = (x: number) => hl + (hr - hl) * (x - x0) / (x1 - x0)
    f.slope(0, -14, 104, 40, hl, hr, '#de7533'); const on = (p: Pt[]) => p.map(q => [q[0], q[1], q[2], Y(q[0])] as Pt)
    f.add('strong', on(S.grid(360, -33, -14, 18, 1.75, 1.75, PI / 2)), { col: 'red', scale: 1.35 }); f.add('boss', on(one(-20, -14, 0, PI / 2)), { col: 'red', scale: 3.6 })
    f.add('weak', on(S.scatter(90, (x, z) => Math.abs(z + 14) < 16 && x > 26 && x < 48, [26, -31, 48, 3], 2, () => -PI / 2, 5)), { col: 'blue', act: 'argue' }); f.box(3, -14, 4, 4, 4, '#efe7d6', Y(3) - .4).box(3, -14, 2.4, .5, .2, 'ink', Y(3) + 3.6)
    f.add('ref', on(one(-6, -24, 0, PI / 2)), { col: 'ink', scale: 2 }); for (const z of [-30, 2]) f.cyl(-46, z, .4, 8, 'ink', Y(-46)).box(-45, z, 3, 3.4, 2.6, 'ink', Y(-46) + 7)
    people(f, f.left, { cz: -22, r0: 45, a0: .1, a1: PI - .1, col: CROWD_LIGHT })
    f.label('boss', '在任者', -20, -14, Y(-20) + 8).label('weak', '反对派', 38, -14, Y(38) + 4, { sub: '真的参赛，真的往上跑' }).label('ref', '裁判', -6, -24, Y(-6) + 5, { kind: 'small' }).label('media', '喇叭都在一边', -46, 2, Y(-46) + 13, { kind: 'small' }).label('people', '选民', -30, 44, 3)
    f.link('vote', [4, 1, 26], [3, Y(3) + 5, -12], '票是真投的', 'bone', { bend: .35 }).link('own', [-18, Y(-18) + 5, -15], [-7, Y(-6) + 4, -23], '任命裁判', 'red', { bend: .6 }).link('press', [-16, Y(-16) + 3, -12], [32, Y(32) + 1, -12], '起诉、罚款、断资金', 'red', { bend: .22 })
    return f
  },
  'direct-democracy': () => {
    const f = new Form('direct-democracy', '#3f8a4c', { dist: 228, el: 0.86, z: -5 })
    f.box(0, 0, 13, 8, 2, '#c08a4a'); f.add('council', S.grid(7, 0, 0, 7, 1.7, 1, 0, 2), { col: 'ink', scale: 1.5 }); f.ring(0, 0, 15, .7, 'bone', .9)
    const all = S.rows(f.left, 0, 0, 17, 1.13, 1.03, 0, TAU, true, undefined, .25, f.r); f.add('yes', all.filter((_, i) => (i * 7919) % 100 < 61), { col: ['bone', '#f6f0e2', 'ochre', 'bone'], act: 'vote' }); f.add('no', all.filter((_, i) => (i * 7919) % 100 >= 61), { col: ['#d9cfb9', '#1f5a2e'] })
    f.label('council', '七人委员会', 0, 0, 7, { sub: '轮流当主席，一年一换' }).label('yes', '举手表决', -36, -20, 4).label('no', '公民', 38, 26, 3)
    f.link('law', [-30, 2, 14], [-5, 3, 2], '直接立法', 'ochre', { bend: .4 }).link('recall', [30, 2, 16], [5, 3, 2], '公投推翻法律', 'red', { bend: .4 }).link('exec', [0, 5, -2], [22, 1, -30], '只负责执行', 'bone', { bend: .4, dash: true })
    return f
  },
  unitary: () => {
    const f = new Form('unitary', '#b8382a', { dist: 240, el: 0.92, z: -5 }); f.disc(0, 0, 15, 'ink', .16).cyl(0, 0, 8, 5, '#d9d1c0'); f.add('centre', S.blob(150, 0, 0, 1.15).map(p => [p[0], p[1], 0, 5] as Pt), { col: 'ochre', scale: 1.15 })
    const k = 12, per = Math.floor((N - 150) / k); for (let i = 0; i < k; i++) { const a = i / k * TAU, R = i % 2 ? 66 : 42, x = Math.cos(a) * R, z = Math.sin(a) * R; f.line([[Math.cos(a) * 12, Math.sin(a) * 12], [x, z]], 1.6, 'ochre', .95); f.add('local', S.blob(i === k - 1 ? f.left : per, x, z, .84, [0, 0]), { col: CROWD_LIGHT, mix: ['ochre', .03] }) }
    f.label('centre', '中央政府', 0, 0, 10).label('local', '地方政府', -42, 0, 4, { kind: 'small', sub: '权力由中央授予，也可收回' }); f.link('g1', [4, 6, 2], [42 * Math.cos(TAU / 6), 2, 42 * Math.sin(TAU / 6)], '授权', 'ochre', { bend: .35 }).link('g2', [-4, 6, -2], [66 * Math.cos(TAU * 7 / 12), 2, 66 * Math.sin(TAU * 7 / 12)], '收回', 'ink', { bend: .3 })
    return f
  },
  federal: () => {
    const f = new Form('federal', '#1f4f8f', { dist: 240, el: 0.9, z: -5 }); f.cyl(0, 0, 9, 4, '#efe7d6'); f.add('centre', S.blob(130, 0, 0, 1.2).map(p => [p[0], p[1], 0, 4] as Pt), { col: 'ochre', scale: 1.2 })
    const C = ['red', 'bone', 'green', 'sky', 'ink', 'rose', 'bone', 'red', 'sky', 'olive'], k = 10, per = Math.floor((N - 130) / k); f.ring(0, 0, 76, 1.2, 'ochre', .9)
    for (let i = 0; i < k; i++) { const a = i / k * TAU + .2, R = i % 2 ? 63 : 40, x = Math.cos(a) * R, z = Math.sin(a) * R; f.disc(x, z, 13.8, C[i], .28); f.cyl(x, z, 2.6, 2.6, C[i]); f.add('gov', one(x, z, 2.6), { col: 'ochre', scale: 1.9 }); f.add('state' + i, S.rows(i === k - 1 ? f.left : per - 1, x, z, 3.8, .82, .8, 0, TAU, true, undefined, .15, f.r), { col: C[i] }) }
    f.label('centre', '联邦政府', 0, 0, 9, { sub: '外交、国防、货币' }).label('gov', '州 / 邦政府', -39, 8, 8, { sub: '教育、警察、税法' }).label('all', '一条写进宪法的边界', 0, -76, 3, { kind: 'small' })
    f.link('a', [40 * Math.cos(.2), 3, 40 * Math.sin(.2)], [7, 6, 1], '各州派代表', 'ochre', { bend: .4 }).link('b', [-4, 6, 4], [40 * Math.cos(.2 + TAU * .4), 4, 40 * Math.sin(.2 + TAU * .4)], '不能随意收回', 'red', { bend: .35, dash: true })
    return f
  },
  confederation: () => {
    const f = new Form('confederation', '#7d9aa6', { dist: 240, el: 0.88, z: -5 }); f.cyl(0, 0, 4.6, 1, 'bone'); const C = ['red', 'blue', 'green', 'ochre', 'ink', 'plum', 'rust'], k = 7, per = Math.floor(N / k)
    for (let i = 0; i < k; i++) { const a = i / k * TAU + .35, x = Math.cos(a) * 56, z = Math.sin(a) * 52; f.line([[Math.cos(a) * 6, Math.sin(a) * 6], [Math.cos(a) * 36, Math.sin(a) * 34]], .5, 'bone', .9, [2, 1.6]); f.cyl(x, z, 4.4, 5, C[i]); f.add('gov', one(x, z, 5), { col: C[i], scale: 2.9 }); f.add('envoy', one(Math.cos(a) * 6.4, Math.sin(a) * 6.4, 0, face(Math.cos(a), Math.sin(a), 0, 0)), { col: C[i], scale: 1.6 }); f.add('m' + i, S.rows(i === k - 1 ? f.left : per - 2, x, z, 6, .92, .9, 0, TAU, true, undefined, .15, f.r), { col: C[i] }) }
    f.label('table', '一张会议桌', 0, 0, 5, { sub: '没有自己的军队，也收不了税' }).label('gov', '主权仍在各成员国', 56 * Math.cos(.35 + TAU / 7 * 3), 52 * Math.sin(.35 + TAU / 7 * 3), 12, { kind: 'small' })
    return f
  },
}

/** 用黑体粗字做模板，把一万人排成字 */
export function glyphPts(ch: string, n: number, w: number, h: number, rot = 0): Pt[] {
  return S.mask(n, w, h, c => { c.font = `900 ${Math.min(w / [...ch].length, h) * 1.02}px "Noto Serif SC Variable","Songti SC",serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(w / 2, h / 2 * 1.02); c.scale(1, h / Math.min(w / [...ch].length, h) * .98); c.fillText(ch, 0, 0); c.restore() }, 0.16, rot)
}
const cache = new Map<string, Form>()
export function form(id: string): Form { let f = cache.get(id); if (!f) { const m = FORMS[id]; if (!m) throw new Error('没有这个队形：' + id); f = m(); cache.set(id, f) } return f }
export { CROWD_DARK, CROWD_LIGHT, hemicycle, people, one }
