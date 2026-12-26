import { get } from './store.ts'
/** 声音全部现场合成：一万双脚、木琴似的提示音 */
let cx: AudioContext | null = null, walk: GainNode, out: GainNode, lp: BiquadFilterNode
export function wake() {
  if (cx) { if (cx.state === 'suspended') cx.resume(); return } if (!get().sound) return
  try { cx = new AudioContext() } catch { return }
  out = cx.createGain(); out.gain.value = .7; out.connect(cx.destination)
  // 脚步：几千个极短的沙砾声叠在一起，循环播放
  const n = cx.sampleRate * 4, b = cx.createBuffer(2, n, cx.sampleRate)
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let k = 0; k < 2600; k++) { const at = (Math.random() * n) | 0, len = 160 + Math.random() * 900, a = .05 + Math.random() ** 3 * .32; for (let i = 0; i < len; i++) d[(at + i) % n] += (Math.random() * 2 - 1) * a * Math.exp(-i / (len * .22)) } }
  const s = cx.createBufferSource(); s.buffer = b; s.loop = true; lp = cx.createBiquadFilter(); lp.type = 'bandpass'; lp.frequency.value = 900; lp.Q.value = .5; walk = cx.createGain(); walk.gain.value = 0; s.connect(lp).connect(walk).connect(out); s.start()
}
export function steps(v: number) { if (!cx) return; const g = get().sound ? v * .5 : 0; walk.gain.setTargetAtTime(g, cx.currentTime, .12); lp.frequency.setTargetAtTime(600 + v * 700, cx.currentTime, .2) }
export function tone(f: number, at = 0, a = .16, len = .5) {
  if (!cx || !get().sound) return; const t = cx.currentTime + at
  for (const [k, g] of [[1, 1], [3.93, .22], [9.2, .06]]) { const o = cx.createOscillator(), v = cx.createGain(); o.type = 'sine'; o.frequency.value = f * k; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(a * g, t + .004); v.gain.exponentialRampToValueAtTime(.0001, t + len / k ** .5); o.connect(v).connect(out); o.start(t); o.stop(t + len) }
}
const P = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3]
export const tick = () => tone(P[2], 0, .06, .16)
export const yes = () => [0, 2, 4, 5].forEach((k, i) => tone(P[k], i * .08, .15, .7))
export const no = () => { tone(196, 0, .14, .35); tone(185, .1, .12, .4) }
export const note = (i: number) => tone(P[((i % 8) + 8) % 8], 0, .12, .5)
