import * as THREE from 'three'

/** 小人的骨骼编号：0 躯干 1 左腿 2 右腿 3 左臂 4 右臂 5 头。材质：0 上衣 1 裤子 2 皮肤 3 头发 */
type V = [number, number, number]

class Builder {
  pos: number[] = []; nor: number[] = []; bp: number[] = []
  tri(a: V, b: V, c: V, bone: number, part: number, n?: [V, V, V]) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
    let f: V = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    const l = Math.hypot(...f) || 1; f = [f[0] / l, f[1] / l, f[2] / l]
    this.pos.push(...a, ...b, ...c)
    if (n) this.nor.push(...n[0], ...n[1], ...n[2]); else this.nor.push(...f, ...f, ...f)
    this.bp.push(bone, part, bone, part, bone, part)
  }
  /** 上下大小不同的方台 */
  frustum(cx: number, cz: number, y0: number, y1: number, w0: number, d0: number, w1: number, d1: number, bone: number, part: number, caps = 3) {
    const p = (y: number, w: number, d: number): V[] => [[cx - w / 2, y, cz - d / 2], [cx + w / 2, y, cz - d / 2], [cx + w / 2, y, cz + d / 2], [cx - w / 2, y, cz + d / 2]]
    const a = p(y0, w0, d0), b = p(y1, w1, d1)
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.tri(a[i], b[i], b[j], bone, part); this.tri(a[i], b[j], a[j], bone, part) }
    if (caps & 1) { this.tri(b[0], b[3], b[2], bone, part); this.tri(b[0], b[2], b[1], bone, part) }
    if (caps & 2) { this.tri(a[0], a[1], a[2], bone, part); this.tri(a[0], a[2], a[3], bone, part) }
  }
  sphere(cy: number, r: number, detail: number, bone: number) {
    const g = new THREE.IcosahedronGeometry(r, detail), p = g.attributes.position
    for (let i = 0; i < p.count; i += 3) {
      const vs = [0, 1, 2].map(k => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)] as V)
      const cyy = (vs[0][1] + vs[1][1] + vs[2][1]) / 3 / r, cz = (vs[0][2] + vs[1][2] + vs[2][2]) / 3 / r
      const hair = cyy > 0.42 || (cz < -0.12 && cyy > -0.35)
      const n = vs.map(v => [v[0] / r, v[1] / r, v[2] / r] as V) as [V, V, V]
      const q = vs.map(v => [v[0], v[1] + cy, v[2]] as V)
      this.tri(q[0], q[1], q[2], bone, hair ? 3 : 2, n)
    }
  }
  geo() {
    const g = new THREE.InstancedBufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3))
    g.setAttribute('aBP', new THREE.Float32BufferAttribute(this.bp, 2))
    return g
  }
}

export function personGeometry(lod: 0 | 1) {
  const b = new Builder()
  b.frustum(-0.105, 0, 0, 0.74, 0.15, 0.19, 0.19, 0.2, 1, 1, 0)
  b.frustum(0.105, 0, 0, 0.74, 0.15, 0.19, 0.19, 0.2, 2, 1, 0)
  b.frustum(0, 0, 0.68, 1.18, 0.38, 0.24, 0.5, 0.27, 0, 0, 0)
  b.frustum(0, 0, 1.18, 1.29, 0.5, 0.27, 0.2, 0.17, 0, 0, 1)
  b.frustum(-0.3, 0, 0.62, 1.22, 0.1, 0.13, 0.13, 0.17, 3, 0, 3)
  b.frustum(0.3, 0, 0.62, 1.22, 0.1, 0.13, 0.13, 0.17, 4, 0, 3)
  b.sphere(1.48, 0.195, lod === 0 ? 1 : 0, 5)
  return b.geo()
}
