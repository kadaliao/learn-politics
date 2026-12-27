import * as THREE from 'three'
import { N, INK, rgb, hex, lumOf, type Form, type Cam, type Label, type Link } from './form.ts'
import { personGeometry } from './person.ts'
import * as G from './shaders.ts'

THREE.ColorManagement.enabled = false
export interface State { pos: Float32Array; scale: Float32Array; act: Uint8Array; col: Float32Array; you: number; form: Form | null }
export interface FullCam { x: number; y: number; z: number; dist: number; az: number; el: number; fov: number }
const DECAL = 3072, WORLD = 250
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
const wrap = (d: number) => { d = (d + Math.PI) % (2 * Math.PI); if (d < 0) d += 2 * Math.PI; return d - Math.PI }

/** 希尔伯特序：让相邻的人走向相邻的位置，迁徙时成股而不是乱撞 */
function hilbert(x: number, z: number) {
  let X = clamp(Math.round((x + 160) / 320 * 1023), 0, 1023), Y = clamp(Math.round((z + 160) / 320 * 1023), 0, 1023), d = 0
  for (let s = 512; s > 0; s >>= 1) { const rx = (X & s) > 0 ? 1 : 0, ry = (Y & s) > 0 ? 1 : 0; d += s * s * ((3 * rx) ^ ry); if (!ry) { if (rx) { X = 1023 - X; Y = 1023 - Y } const t = X; X = Y; Y = t } }
  return d
}

interface LinkMesh { l: Link; mesh: THREE.Mesh; shadow: THREE.Mesh; el: HTMLDivElement; mid: THREE.Vector3; len: number; hw?: number }
interface LabelEl { l: Label; el: HTMLDivElement; x: number; y: number }

export class Stage {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(22, 1, 1, 3000)
  now = 0; clock = 0; still = false; w = 1; h = 1
  cam: FullCam = { x: 0, y: 0, z: 0, dist: 190, az: 0, el: 0.95, fov: 22 }; goal: FullCam = { ...this.cam }; damp = 2.6; drift = 0
  offset = { x: 0, y: 0 }; offsetGoal = { x: 0, y: 0 }
  form: Form | null = null; prev: State; t0 = 0; dur = 0.01
  mode: 'live' | 'cine' = 'live'
  hi: Float32Array = new Float32Array(32); private hiGoal = new Float32Array(32)
  /** 链接与标签的显示时间（相对 now）；live 模式下 auto 自动逐条出现 */
  linkAt = new Map<string, [number, number]>(); labelAt = new Map<string, [number, number]>(); auto = true; labelsOn = true; linksOn = true; /** 画面比 3:2 窄时，镜头往后退多少 */ fitK = 1.05
  onPick?: (i: number, x: number, z: number, sx: number, sy: number) => void; onHover?: (i: number, sx: number, sy: number) => void; onFrame?: (dt: number) => void; onMove?: (v: number) => void
  youLabel = false; interactive = true; userTouched = 0
  overlay: HTMLDivElement
  private geo: THREE.InstancedBufferGeometry; private sgeo: THREE.InstancedBufferGeometry
  private A: Record<string, THREE.InstancedBufferAttribute> = {}
  private U: Record<string, THREE.IUniform>
  private people: THREE.Mesh; private groundMat: THREE.RawShaderMaterial
  private solids: { mesh: THREE.Mesh; shadow: THREE.Mesh }[] = []
  private decals: { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; form: string }[] = []; private dec = 0
  private links: LinkMesh[] = []; private labels: LabelEl[] = []; private youEl: HTMLDivElement
  private ga: [number, number, number] = [1, 1, 1]; private gb: [number, number, number] = [1, 1, 1]; private dye: [number, number] = [0, 0]
  private wave = { t: -99, x: 0, z: 0 }; private raf = 0; private last = 0; private mouse = { x: 0, z: 0, on: 0, goal: 0 }; private ro: ResizeObserver
  private evalCache = new Float32Array(N * 4)
  running = true; maxDpr = 2; frames = 0; slow = 0

  constructor(public host: HTMLElement, opts: { dpr?: number; preserve?: boolean } = {}) {
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, stencil: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.preserve })
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.autoClear = true; r.sortObjects = true
    this.maxDpr = opts.dpr ?? Math.min(devicePixelRatio, 2)
    host.appendChild(r.domElement); r.domElement.className = 'stage-canvas'
    this.overlay = document.createElement('div'); this.overlay.className = 'stage-overlay'; host.appendChild(this.overlay)
    this.youEl = document.createElement('div'); this.youEl.className = 'you-tag'; this.youEl.textContent = '你'; this.overlay.appendChild(this.youEl)
    const zero = () => new Float32Array(N * 4)
    this.prev = { pos: zero(), scale: new Float32Array(N).fill(1), act: new Uint8Array(N), col: new Float32Array(N * 3).fill(0.1), you: 0, form: null }
    this.geo = personGeometry(0); this.sgeo = personGeometry(1)
    const mk = (n: string, size: number, arr: Float32Array | Uint8Array = new Float32Array(N * size)) => { const a = new THREE.InstancedBufferAttribute(arr, size); a.setUsage(THREE.DynamicDrawUsage); this.A[n] = a; this.geo.setAttribute(n, a); this.sgeo.setAttribute(n, a) }
    mk('iFrom', 4); mk('iTo', 4); mk('iTime', 4); mk('iColA', 3); mk('iColB', 3); mk('iMeta', 4); mk('iGroup', 1)
    this.geo.instanceCount = this.sgeo.instanceCount = N
    const v3 = () => ({ value: new THREE.Vector3() })
    this.U = { uT: { value: 0 }, uSink: { value: 0 }, uRise: { value: 1 }, uKeep: { value: 0 }, uClock: { value: 0 }, uMouse: { value: new THREE.Vector4(0, 0, 0, 7) }, uWave: { value: new THREE.Vector4() }, uHi: { value: this.hi }, uScale: { value: 1 },
      uGroundNow: v3(), uYouCol: { value: new THREE.Vector3(...rgb('red')) }, uYouIdx: { value: 0 }, uMono: { value: 0 }, uSun: { value: new THREE.Vector2(1.15, 0.42) }, uShade: { value: new THREE.Vector3(0.56, 0.54, 0.6) },
      uGA: v3(), uGB: v3(), uDye: { value: new THREE.Vector4() }, uDecA: { value: null }, uDecB: { value: null }, uDecOn: { value: new THREE.Vector2() }, uDecSize: { value: WORLD }, uCam: v3(), uFocus: v3(), uDist: { value: 100 } }
    const raw = (vs: string, fs: string, extra: Partial<THREE.ShaderMaterialParameters> = {}, u: Record<string, THREE.IUniform> = {}) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vs, fragmentShader: fs, uniforms: { ...this.U, ...u }, ...extra })
    this.raw = raw
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(4200, 4200).rotateX(-Math.PI / 2), this.groundMat = raw(G.groundVert, G.groundFrag)); ground.renderOrder = 0; ground.frustumCulled = false
    const ppl = this.people = new THREE.Mesh(this.geo, raw(G.personVert, G.personFrag)); ppl.frustumCulled = false; ppl.renderOrder = 4
    const sh = new THREE.Mesh(this.sgeo, raw(G.shadowVert, G.shadowFrag, this.shadowParams())); sh.frustumCulled = false; sh.renderOrder = 3
    this.scene.add(ground, sh, ppl)
    for (let i = 0; i < 2; i++) {
      const mesh = new THREE.Mesh(new THREE.BufferGeometry(), raw(G.structVert, G.structFrag, {}, { uUp: { value: 0 } })), shadow = new THREE.Mesh(mesh.geometry, raw(G.structShadowVert, G.shadowFrag, this.shadowParams(), { uUp: (mesh.material as THREE.RawShaderMaterial).uniforms.uUp }))
      mesh.frustumCulled = shadow.frustumCulled = false; mesh.renderOrder = 1; shadow.renderOrder = 2; mesh.visible = shadow.visible = false; this.scene.add(mesh, shadow); this.solids.push({ mesh, shadow })
      const cv = document.createElement('canvas'); cv.width = cv.height = DECAL; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.NoColorSpace; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 8; tex.premultiplyAlpha = true
      this.decals.push({ cv, tex, form: '' })
    }
    this.U.uDecA.value = this.decals[0].tex; this.U.uDecB.value = this.decals[1].tex
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host); this.resize(); this.bindInput()
  }
  private raw: (vs: string, fs: string, extra?: Partial<THREE.ShaderMaterialParameters>, u?: Record<string, THREE.IUniform>) => THREE.RawShaderMaterial
  /** 影子只压暗一次：用模板缓冲避免重叠处越叠越黑 */
  private shadowParams(): Partial<THREE.ShaderMaterialParameters> {
    return { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor, blendEquation: THREE.AddEquation,
      stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp }
  }
  resize() {
    this.w = this.host.clientWidth || 1; this.h = this.host.clientHeight || 1
    this.renderer.setPixelRatio(this.maxDpr); this.renderer.setSize(this.w, this.h); this.camera.aspect = this.w / this.h
  }

  // ---------- 队形切换 ----------
  /** 现在每个人在哪（CPU 版，与着色器同一套公式） */
  evalAt(now = this.now): State {
    const f = this.form; if (!f) return this.prev
    const T = now - this.t0, tl = T / this.dur, sink = smooth(0, 0.14, tl), rise = smooth(0.78, 1, tl)
    const F = this.A.iFrom.array as Float32Array, B = this.A.iTo.array as Float32Array, I = this.A.iTime.array as Float32Array, CA = this.A.iColA.array as Float32Array, CB = this.A.iColB.array as Float32Array, M = this.A.iMeta.array as Float32Array
    const s: State = { pos: new Float32Array(N * 4), scale: new Float32Array(N), act: new Uint8Array(N), col: new Float32Array(N * 3), you: Math.max(0, f.you), form: f }
    for (let i = 0; i < N; i++) {
      const j = i * 4, t = clamp((T - I[j]) / I[j + 1]), e = t * t * (3 - 2 * t), dx = B[j] - F[j], dz = B[j + 2] - F[j + 2], d = Math.hypot(dx, dz) || 1, c = Math.sin(Math.PI * e) * I[j + 2]
      s.pos[j] = F[j] + dx * e - dz / d * c; s.pos[j + 1] = this.recolored ? F[j + 1] + (B[j + 1] - F[j + 1]) * e : F[j + 1] * (1 - sink) + B[j + 1] * rise; s.pos[j + 2] = F[j + 2] + dz * e + dx / d * c; s.pos[j + 3] = t > 0.5 ? B[j + 3] : F[j + 3]
      s.scale[i] = M[j] + (M[j + 1] - M[j]) * smooth(0.3, 1, t); s.act[i] = t > 0.86 ? M[j + 3] : M[j + 2]
      const k = smooth(0.15, 0.9, t), q = i * 3; for (let a = 0; a < 3; a++) s.col[q + a] = CA[q + a] + (CB[q + a] - CA[q + a]) * k
    }
    return s
  }
  go(form: Form, o: { dur?: number; dye?: [number, number]; cam?: Cam | null; cut?: boolean } = {}) {
    const first = !this.form
    this.load(this.evalAt(), form, this.now, first || o.cut ? 0.01 : o.dur ?? 3.4, o.dye)
    if (o.cam !== null) this.look(o.cam ?? form.cam, first || o.cut)
    this.hiGoal.fill(0); this.linkAt.clear(); this.labelAt.clear(); this.auto = true
  }
  load(from: State, form: Form, t0: number, dur: number, dye: [number, number] = [0, 0], spread = 0.28) {
    if (form.n < N) { const g = form.gid('_'); for (let i = form.n; i < N; i++) { const a = i * 2.4; form.pos.set([Math.cos(a) * 170, 0, Math.sin(a) * 170, 0], i * 4); form.scale[i] = 0; form.group[i] = g } form.n = N }
    if (form.you < 0) form.you = this.pickYou(form)
    const idx = (p: Float32Array) => { const k = new Float64Array(N); for (let i = 0; i < N; i++) k[i] = hilbert(p[i * 4], p[i * 4 + 2]) * 16384 + i; k.sort(); const o = new Uint16Array(N); for (let i = 0; i < N; i++) o[i] = k[i] % 16384; return o }
    const a = idx(from.pos), b = idx(form.pos), src = new Uint16Array(N); for (let i = 0; i < N; i++) src[b[i]] = a[i]
    const yo = src.indexOf(from.you); if (yo !== form.you && yo >= 0) { src[yo] = src[form.you]; src[form.you] = from.you }
    const F = this.A.iFrom.array as Float32Array, I = this.A.iTime.array as Float32Array, CA = this.A.iColA.array as Float32Array, M = this.A.iMeta.array as Float32Array, Gp = this.A.iGroup.array as Float32Array
    const T = dur, w0 = 0.12 * T, w1 = 0.8 * T
    for (let i = 0; i < N; i++) {
      const s = src[i], j = i * 4, q = i * 3, h = Math.abs(Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1
      F.set(from.pos.subarray(s * 4, s * 4 + 4), j); CA.set(from.col.subarray(s * 3, s * 3 + 3), q)
      const far = Math.hypot(from.pos[s * 4] - dye[0], from.pos[s * 4 + 2] - dye[1]), dl = w0 + (w1 - w0) * (spread * clamp(far / 130) + 0.14 * h), du = (w1 - w0) * (0.80 - spread + 0.06 * h)
      I[j] = dl; I[j + 1] = du; const dist = Math.hypot(form.pos[j] - F[j], form.pos[j + 2] - F[j + 2]); I[j + 2] = (h - 0.5) * Math.min(6, dist * 0.12); I[j + 3] = ((s * 0.61803398875) % 1)
      M[j] = from.scale[s]; M[j + 1] = form.scale[i]; M[j + 2] = from.act[s]; M[j + 3] = form.act[i]; Gp[i] = form.group[i]
    }
    ;(this.A.iTo.array as Float32Array).set(form.pos); (this.A.iColB.array as Float32Array).set(form.col)
    for (const k in this.A) this.A[k].needsUpdate = true
    // 建筑：旧的下沉，新的升起
    const [old, nu] = this.solids; this.solids = [nu, old]
    const S = form.solid; nu.mesh.geometry.dispose(); const g = new THREE.BufferGeometry()
    if (S.pos.length) { g.setAttribute('position', new THREE.Float32BufferAttribute(S.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(S.nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(S.col, 3)) }
    nu.mesh.geometry = nu.shadow.geometry = g; nu.mesh.visible = nu.shadow.visible = S.pos.length > 0
    if (from.form !== this.form) this.setSolid(old, from.form)
    // 地面
    const gnow = this.form ? this.gb : rgb(form.ground); this.ga = from.form ? rgb(from.form.ground) : gnow; this.gb = rgb(form.ground); this.dye = dye
    this.drawDecal(1 - this.dec, form); this.dec = 1 - this.dec
    if (from.form && this.decals[1 - this.dec].form !== from.form.id) this.drawDecal(1 - this.dec, from.form)
    this.form = form; this.t0 = t0; this.dur = dur
    this.U.uYouIdx.value = form.you; this.recolored = !!form.keep && from.form?.keep === form.keep
    if (this.recolored) { this.ga = this.gb; this.setSolid(old, from.form, form) }
    this.buildLinks(form); this.buildLabels(form)
  }
  /** minus：只留下新队形里没有的那些面，让它们单独沉下去 */
  private setSolid(o: { mesh: THREE.Mesh; shadow: THREE.Mesh }, f: Form | null, minus?: Form) {
    o.mesh.geometry.dispose(); const g = new THREE.BufferGeometry(); let S = f?.solid
    if (S && minus) { const q = (a: number[], i: number) => a.slice(i, i + 18).map(v => v.toFixed(2)).join(), has = new Set<string>(); for (let i = 0; i < minus.solid.pos.length; i += 18) has.add(q(minus.solid.pos, i)); const R = { pos: [] as number[], nor: [] as number[], col: [] as number[] }; for (let i = 0; i < S.pos.length; i += 18) if (!has.has(q(S.pos, i))) for (const k of ['pos', 'nor', 'col'] as const) R[k].push(...S[k].slice(i, i + 18)); S = R }
    if (S?.pos.length) { g.setAttribute('position', new THREE.Float32BufferAttribute(S.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(S.nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(S.col, 3)) }
    o.mesh.geometry = o.shadow.geometry = g; o.mesh.visible = o.shadow.visible = !!S?.pos.length
  }
  /** 队形没说谁是“你”时，挑前排靠中间的一个 */
  pickYou(f: Form) { let b = 0, bd = 1e9; for (let i = 0; i < N; i++) { const x = f.pos[i * 4], z = f.pos[i * 4 + 2], d = Math.abs(x + 12) + Math.abs(z - 38) + (f.pos[i * 4 + 1] > 0.1 ? 99 : 0) + (f.scale[i] < 0.5 ? 999 : 0); if (d < bd) { bd = d; b = i } } return b }
  private drawDecal(k: number, f: Form) {
    const d = this.decals[k], c = d.cv.getContext('2d')!; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, DECAL, DECAL); const s = DECAL / WORLD; c.setTransform(s, 0, 0, s, DECAL / 2, DECAL / 2)
    for (const p of f.paints) p(c); d.form = f.id; d.tex.needsUpdate = true
  }
  redrawDecal() { if (this.form) this.drawDecal(this.dec, this.form) }
  /** 不挪人，只换颜色 / 动作 / 朝向 */
  recolor(fn: (i: number, f: Form) => { col?: string; act?: number; scale?: number } | void, len = 0.85) {
    const f = this.form; if (!f) return; const s = this.evalAt(); (this.A.iColA.array as Float32Array).set(s.col); (this.A.iFrom.array as Float32Array).set(s.pos)
    const M = this.A.iMeta.array as Float32Array, CB = this.A.iColB.array as Float32Array, I = this.A.iTime.array as Float32Array
    for (let i = 0; i < N; i++) { const r = fn(i, f); M[i * 4] = s.scale[i]; M[i * 4 + 2] = s.act[i]; if (r?.col) { const c = rgb(r.col); f.col.set(c, i * 3); CB.set(c, i * 3) } if (r?.act !== undefined) M[i * 4 + 3] = f.act[i] = r.act; if (r?.scale !== undefined) M[i * 4 + 1] = f.scale[i] = r.scale; I[i * 4] = len * (0.06 + 0.35 * I[i * 4 + 3]); I[i * 4 + 1] = len * 0.58 }
    this.t0 = this.now; this.dur = len; this.ga = this.gb; this.recolored = true
    for (const k of ['iColA', 'iColB', 'iMeta', 'iTime', 'iFrom']) this.A[k].needsUpdate = true
  }
  private recolored = false
  highlight(ids: string[] | null, dim = true) { this.hiGoal.fill(0); if (ids && this.form) this.form.groups.forEach((g, i) => { if (i < 32) this.hiGoal[i] = ids.includes(g) ? 1 : dim ? -1 : 0 }) }
  /** 指定哪一个小人是“你” */
  setYou(i: number) { if (this.form) { this.form.you = i; this.U.uYouIdx.value = i } }
  hiGoalReset() { this.hiGoal.fill(0) }
  setHi(v: Float32Array) { this.hiGoal.set(v); this.hi.set(v) }
  look(c: Cam, cut = false) { const g = this.goal; Object.assign(g, { x: 0, y: 0, z: 0, dist: 190, az: 0, el: 0.95, fov: 22 }, c); g.az = this.cam.az + wrap(g.az - this.cam.az); if (cut) this.cam = { ...g } }
  nudge(c: Cam) { Object.assign(this.goal, c) }
  ripple(x: number, z: number) { this.wave = { t: this.now, x, z } }

  // ---------- 箭头与标签 ----------
  private buildLinks(f: Form) {
    for (const o of this.links) { this.scene.remove(o.mesh, o.shadow); o.mesh.geometry.dispose(); o.el.remove() } this.links = []
    for (const l of f.links) {
      const a = new THREE.Vector3(...l.from), b = new THREE.Vector3(...l.to), d = a.distanceTo(b), m = a.clone().add(b).multiplyScalar(0.5); m.y = Math.max(a.y, b.y) + (l.bend ?? 0.32) * d
      const sidev = new THREE.Vector3(-(b.z - a.z), 0, b.x - a.x).normalize().multiplyScalar((l.side ?? 0) * d); m.add(sidev)
      const cv = new THREE.QuadraticBezierCurve3(a, m, b), n = 48, len = cv.getLength(), W = (l.w ?? 1) * 1.7, P: number[] = [], U: number[] = [], X: number[] = []
      for (let i = 0; i <= n; i++) { const p = cv.getPoint(i / n), t = cv.getTangent(i / n), s = new THREE.Vector3(-t.z, 0, t.x); if (s.length() < 0.05) s.set(1, 0, 0); s.normalize().multiplyScalar(W); P.push(p.x - s.x, p.y, p.z - s.z, p.x + s.x, p.y, p.z + s.z); U.push(i / n, 0, i / n, 1); if (i < n) { const k = i * 2; X.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(X)
      const u = { uShow: { value: 0 }, uLen: { value: len }, uAlpha: { value: 1 }, uDash: { value: l.dash ? 1 : 0 }, uCol: { value: new THREE.Vector3(...rgb(l.col)) } }
      const mesh = new THREE.Mesh(g, this.raw(G.linkVert, G.linkFrag, { side: THREE.DoubleSide, transparent: true }, { ...u, uFlat: { value: 0 } })), shadow = new THREE.Mesh(g, this.raw(G.linkVert, G.linkFrag, this.shadowParams(), { ...u, uFlat: { value: 1 } }))
      mesh.renderOrder = 6; shadow.renderOrder = 2.5; mesh.frustumCulled = shadow.frustumCulled = false; mesh.visible = shadow.visible = false; this.scene.add(mesh, shadow)
      const el = document.createElement('div'); el.className = 'link-tag'; el.textContent = l.text; el.style.background = hex(l.col); el.style.color = lumOf(l.col) > 0.5 ? INK.ink : INK.bone; el.dataset.id = l.id; this.overlay.appendChild(el)
      this.links.push({ l, mesh, shadow, el, mid: cv.getPoint(0.5), len })
    }
  }
  private buildLabels(f: Form) {
    for (const o of this.labels) o.el.remove(); this.labels = []; const dark = lumOf(f.ground) < 0.42
    for (const l of f.labels) { const el = document.createElement('div'); el.className = `stage-label k-${l.kind ?? 'big'} ${dark ? 'on-dark' : 'on-light'}`; el.style.setProperty('--g', f.ground.startsWith('#') ? f.ground : hex(f.ground)); el.dataset.id = l.id; el.innerHTML = `<b></b>${l.sub ? '<i></i>' : ''}`; el.querySelector('b')!.textContent = l.text; if (l.sub) el.querySelector('i')!.textContent = l.sub; this.overlay.appendChild(el); this.labels.push({ l, el, x: 0, y: 0 }) }
  }
  /** 重建标签（内容变化时） */
  refreshLabels() { if (this.form) { this.buildLabels(this.form); this.buildLinks(this.form) } }
  setLinkText(id: string, text: string) { const o = this.links.find(l => l.l.id === id); if (o) o.el.textContent = text }
  private v = new THREE.Vector3()
  project(x: number, y: number, z: number) { const v = this.v.set(x, y, z).project(this.camera); return { x: (v.x * .5 + .5) * this.w, y: (-v.y * .5 + .5) * this.h, z: v.z } }
  personAt(i: number) { const s = this.pos4(i); return s }
  private pos4(i: number) {
    const T = this.now - this.t0, tl = T / this.dur, F = this.A.iFrom.array as Float32Array, B = this.A.iTo.array as Float32Array, I = this.A.iTime.array as Float32Array, M = this.A.iMeta.array as Float32Array, j = i * 4
    const t = clamp((T - I[j]) / I[j + 1]), e = t * t * (3 - 2 * t), dx = B[j] - F[j], dz = B[j + 2] - F[j + 2], d = Math.hypot(dx, dz) || 1, c = Math.sin(Math.PI * e) * I[j + 2]
    return { x: F[j] + dx * e - dz / d * c, y: this.recolored ? F[j + 1] + (B[j + 1] - F[j + 1]) * e : F[j + 1] * (1 - smooth(0, 0.14, tl)) + B[j + 1] * smooth(0.78, 1, tl), z: F[j + 2] + dz * e + dx / d * c, s: M[j] + (M[j + 1] - M[j]) * smooth(0.3, 1, t) }
  }

  // ---------- 每帧 ----------
  start() { this.last = performance.now(); const loop = (t: number) => { this.raf = requestAnimationFrame(loop); if (!this.running) { this.last = t; return } const raw = (t - this.last) / 1000; this.last = t; const dt = Math.min(raw, 0.05); if (this.mode === 'live') { this.now += dt; if (!this.still) this.clock += dt } this.frame(dt); this.adapt(raw) }; this.raf = requestAnimationFrame(loop) }
  stop() { cancelAnimationFrame(this.raf) }
  /** 掉帧时自动降分辨率，保住一万人 */
  private adapt(raw: number) { if (document.hidden || raw > 0.4) return; this.frames++; this.slow = this.slow * 0.97 + (raw > 0.034 ? 0.03 : 0); if (this.frames > 150 && this.slow > 0.6 && this.maxDpr > 0.9) { this.maxDpr = Math.max(0.85, this.maxDpr * 0.8); this.frames = 0; this.slow = 0; this.resize() } }
  frame(dt: number) {
    this.onFrame?.(dt)
    const u = this.U, T = this.now - this.t0, tl = clamp(T / this.dur)
    if (tl >= 1) this.recolored = this.recolored && true
    u.uT.value = T; u.uClock.value = this.clock; u.uSink.value = this.recolored ? 0 : smooth(0, 0.14, tl); u.uRise.value = this.recolored ? 0 : smooth(0.78, 1, tl)
    u.uKeep.value = this.recolored ? 1 : 0 // 地面没换时，人是直接走上走下的
    const rise = this.recolored ? 1 : smooth(0.78, 1, tl), sink = this.recolored ? 1 : smooth(0, 0.14, tl)
    ;(this.solids[0].mesh.material as THREE.RawShaderMaterial).uniforms.uUp.value = Math.max(rise, 0.0001); (this.solids[1].mesh.material as THREE.RawShaderMaterial).uniforms.uUp.value = this.recolored ? 1 - smooth(0.05, 0.4, tl) : 1 - sink
    { const has = !!this.solids[0].mesh.geometry.attributes.position && rise > 0.012; this.solids[0].mesh.visible = this.solids[0].shadow.visible = has }
    this.solids[1].mesh.visible = this.solids[1].shadow.visible = (this.recolored ? tl < 0.4 : sink < 0.99) && !!this.solids[1].mesh.geometry.attributes.position
    const k = smooth(0.02, 0.55, tl), R = k * 330; u.uGA.value.set(...this.ga); u.uGB.value.set(...this.gb); u.uDye.value.set(this.dye[0], this.dye[1], tl >= 0.6 ? 9999 : R, 3 + R * 0.05)
    u.uGroundNow.value.set(this.ga[0] + (this.gb[0] - this.ga[0]) * k, this.ga[1] + (this.gb[1] - this.ga[1]) * k, this.ga[2] + (this.gb[2] - this.ga[2]) * k)
    const on = this.recolored ? 1 : smooth(0.5, 0.85, tl), off = this.recolored ? 0 : 1 - smooth(0, 0.25, tl); u.uDecOn.value.set(this.dec === 0 ? on : off, this.dec === 1 ? on : off)
    u.uMono.value = this.form?.mono ?? 0
    const gl = 0.3 * this.gb[0] + 0.59 * this.gb[1] + 0.11 * this.gb[2]; u.uShade.value.set(...(gl < 0.25 ? [0.5, 0.5, 0.58] : [0.60, 0.55, 0.60]) as [number, number, number])
    const wt = this.now - this.wave.t; u.uWave.value.set(this.wave.x, this.wave.z, wt * 60, wt < 3 ? 1 - wt / 3 : 0)
    this.mouse.on += (this.mouse.goal - this.mouse.on) * Math.min(1, dt * 5); u.uMouse.value.set(this.mouse.x, this.mouse.z, this.mouse.on, Math.max(2.4, this.cam.dist * 0.03))
    const hk = this.mode === 'cine' ? 1 : Math.min(1, dt * 7); for (let i = 0; i < 32; i++) this.hi[i] += (this.hiGoal[i] - this.hi[i]) * hk
    this.updateCam(dt); u.uDist.value = this.cam.dist; u.uCam.value.copy(this.camera.position); u.uFocus.value.set(this.cam.x, 0, this.cam.z)
    this.renderer.setClearColor(new THREE.Color().setRGB(u.uGroundNow.value.x * .93, u.uGroundNow.value.y * .93, u.uGroundNow.value.z * .95), 1)
    this.onMove?.(this.recolored ? 0 : tl < 1 ? smooth(0.1, 0.25, tl) * (1 - smooth(0.6, 0.85, tl)) : 0)
    this.updateOverlay(); this.renderer.render(this.scene, this.camera)
  }
  private updateCam(dt: number) {
    const c = this.cam, g = this.goal
    if (this.mode === 'live') { const k = 1 - Math.exp(-dt * this.damp); if (this.drift && performance.now() - this.userTouched > 4000) g.az += this.drift * dt; for (const p of ['x', 'y', 'z', 'dist', 'az', 'el', 'fov'] as const) c[p] += (g[p] - c[p]) * k; const ko = 1 - Math.exp(-dt * 3.5); this.offset.x += (this.offsetGoal.x - this.offset.x) * ko; this.offset.y += (this.offsetGoal.y - this.offset.y) * ko }
    this.applyCam(c)
  }
  applyCam(c: FullCam) {
    const cam = this.camera, asp = this.w / this.h, fit = asp < 1.5 ? 1.5 / Math.max(asp, 0.42) : 1, D = c.dist * (1 + (fit - 1) * this.fitK)
    cam.fov = c.fov; const ce = Math.cos(c.el), se = Math.sin(c.el)
    cam.position.set(c.x + Math.sin(c.az) * ce * D, c.y + se * D, c.z + Math.cos(c.az) * ce * D); cam.up.set(0, 1, 0); if (c.el > 1.5) cam.up.set(-Math.sin(c.az), 0, -Math.cos(c.az)); cam.lookAt(c.x, c.y, c.z)
    cam.near = Math.max(0.3, D * 0.04); cam.far = D * 12 + 800
    if (Math.abs(this.offset.x) + Math.abs(this.offset.y) > 0.5) cam.setViewOffset(this.w, this.h, -this.offset.x, -this.offset.y, this.w, this.h); else cam.clearViewOffset()
    cam.updateProjectionMatrix(); cam.updateMatrixWorld()
  }
  private updateOverlay() {
    const settle = this.recolored ? 9 : this.now - this.t0 - this.dur * 0.86
    this.labels.forEach((o, i) => {
      const at = this.labelAt.get(o.l.id); let a = at ? smooth(at[0], at[0] + 0.45, this.now) * (1 - smooth(at[1] - 0.35, at[1], this.now)) : this.auto ? smooth((o.l.kind === 'node' ? 0.006 : 0.05) * i, (o.l.kind === 'node' ? 0.006 : 0.05) * i + 0.4, settle) : 0
      if (!this.labelsOn) a = 0
      const st = o.el.style; if (a < 0.01) { if (st.visibility !== 'hidden') st.visibility = 'hidden'; return }
      const p = this.project(o.l.x, o.l.y * (this.recolored ? 1 : smooth(0.78, 1, (this.now - this.t0) / this.dur)), o.l.z)
      // 放片子时，贴着画面上沿的标签往下收一点，别被切掉
      if (this.mode === 'cine') { const h = ((o as { h?: number }).h ||= o.el.offsetHeight) + 14; if (p.y < h && p.y > -h * 2.2) p.y = h; const w = ((o as { w?: number }).w ||= o.el.offsetWidth) / 2 + 14; if (p.x > this.w - w && p.x < this.w + w * .6) p.x = this.w - w; if (p.x < w && p.x > -w * .6) p.x = w }
      o.x = p.x; o.y = p.y; st.visibility = p.z > 1 ? 'hidden' : 'visible'; st.opacity = String(a); st.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-100%)`
    })
    const put: [number, number, number][] = []
    this.links.forEach((o, i) => {
      const at = this.linkAt.get(o.l.id); let s = at ? smooth(at[0], at[0] + 0.7, this.now) : this.auto ? smooth(0.35 + i * 0.22, 1.05 + i * 0.22, settle) : 0, a = at ? 1 - smooth(at[1] - 0.4, at[1], this.now) : 1
      if (!this.linksOn) s = 0
      const m = (o.mesh.material as THREE.RawShaderMaterial).uniforms, vis = s > 0.01 && a > 0.01; o.mesh.visible = vis; o.shadow.visible = vis && a > 0.5; m.uShow.value = s; m.uAlpha.value = a
      const st = o.el.style; if (!vis || s < 0.5) { st.visibility = 'hidden'; return }
      const p = this.project(o.mid.x, o.mid.y, o.mid.z), hw = (o.hw ||= o.el.offsetWidth / 2) + 5; st.visibility = 'visible'
      // 标签互相让开
      for (let k = 0, dir = p.y < this.h * .5 ? -1 : 1; k < 9; k++) { const c = put.find(q => Math.abs(q[0] - p.x) < q[2] + hw && Math.abs(q[1] - p.y) < 29); if (!c) break; p.y = c[1] + dir * 30 } put.push([p.x, p.y, hw]); st.opacity = String(a * smooth(0.5, 0.9, s)); st.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%)`
    })
    const ys = this.youEl.style; if (this.youLabel && this.form) { const y = this.pos4(this.form.you), p = this.project(y.x, y.y + 2.1 * y.s, y.z); ys.visibility = 'visible'; ys.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-100%)` } else ys.visibility = 'hidden'
  }

  // ---------- 输入 ----------
  ground(sx: number, sy: number) { const v = new THREE.Vector3(sx / this.w * 2 - 1, -(sy / this.h * 2 - 1), 0.5).unproject(this.camera), o = this.camera.position, d = v.sub(o); if (d.y > -1e-4) return null; const t = -o.y / d.y; return { x: o.x + d.x * t, z: o.z + d.z * t } }
  nearest(sx: number, sy: number, max = 18) { let b = -1, bd = max * max; for (let i = 0; i < N; i++) { const p = this.pos4(i); if (p.s < 0.1) continue; const q = this.project(p.x, p.y + 0.9 * p.s, p.z), d = (q.x - sx) ** 2 + (q.y - sy) ** 2; if (d < bd) { bd = d; b = i } } return b }
  private bindInput() {
    const el = this.renderer.domElement, ptr = new Map<number, { x: number; y: number }>(); let moved = 0, pinch = 0, lastHover = 0
    const local = (e: PointerEvent | WheelEvent) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
    el.addEventListener('pointerdown', e => { if (!this.interactive) return; el.setPointerCapture(e.pointerId); ptr.set(e.pointerId, local(e)); moved = 0; this.userTouched = performance.now(); if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y) } })
    el.addEventListener('pointermove', e => {
      const p = local(e), q = ptr.get(e.pointerId)
      if (this.interactive) { const g = this.ground(p.x, p.y); if (g && e.pointerType === 'mouse') { this.mouse.x = g.x; this.mouse.z = g.z; this.mouse.goal = 1 } }
      if (!q) { const t = performance.now(); if (this.onHover && t - lastHover > 70 && this.interactive) { lastHover = t; this.onHover(this.nearest(p.x, p.y), p.x, p.y) } return }
      const dx = p.x - q.x, dy = p.y - q.y; moved += Math.abs(dx) + Math.abs(dy); ptr.set(e.pointerId, p); this.userTouched = performance.now(); const g = this.goal
      if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y); g.dist = clamp(g.dist * pinch / d, 9, 420); pinch = d; return }
      if (e.shiftKey || e.buttons === 2) { const s = g.dist * 0.00042 * (g.fov / 22), c = Math.cos(g.az), n = Math.sin(g.az); g.x -= (dx * c + dy * n) * s; g.z -= (-dx * n + dy * c) * s } else { g.az -= dx * 0.0042; g.el = clamp(g.el + dy * 0.0035, 0.12, 1.5) }
    })
    const up = (e: PointerEvent) => { if (ptr.delete(e.pointerId) && moved < 7 && this.interactive) { const p = local(e), g = this.ground(p.x, p.y); if (g) this.ripple(g.x, g.z); this.onPick?.(this.nearest(p.x, p.y, 26), g?.x ?? 0, g?.z ?? 0, p.x, p.y) } }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', e => ptr.delete(e.pointerId)); el.addEventListener('pointerleave', () => { this.mouse.goal = 0; this.onHover?.(-1, 0, 0) }); el.addEventListener('contextmenu', e => e.preventDefault())
    el.addEventListener('wheel', e => { if (!this.interactive) return; e.preventDefault(); this.userTouched = performance.now(); this.goal.dist = clamp(this.goal.dist * Math.exp(e.deltaY * 0.0012), 9, 420) }, { passive: false })
  }
}
