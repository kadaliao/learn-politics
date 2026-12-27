import { Stage, type FullCam } from '../stage/stage.ts'
import { type Form, type Cam, lumOf, hex, mixc } from '../stage/form.ts'
import { form as make, FORMS } from '../content/forms.ts'
import { loadWorld, worldForm, columnsForm, newsForm } from '../content/world.ts'
import { steps } from './sound.ts'
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
export let stage: Stage
FORMS.world = () => worldForm(); FORMS.columns = () => columnsForm(); FORMS.worldnews = () => newsForm()
export async function boot(host: HTMLElement, o: { dpr?: number; preserve?: boolean } = {}) {
  await Promise.all([document.fonts.load('900 40px "Noto Serif SC Variable"', '人从众'), document.fonts.load('40px "Huiwen-mincho"', '众'), loadWorld()])
  stage = new Stage(host, o); stage.still = calm; stage.onMove = steps; stage.start(); (window as any).st = stage; return stage
}
export function paper(g: string) {
  const h = hex(g), dark = lumOf(h) < 0.42, s = document.documentElement.style, fg = dark ? '#f3ecdc' : '#17181c'
  s.setProperty('--g', h); s.setProperty('--f', fg); s.setProperty('--fd', mixc(h, fg, dark ? .72 : .76)); s.setProperty('--line', mixc(h, fg, .28)); s.setProperty('--wash', mixc(h, fg, .09)); s.setProperty('--deep', mixc(h, '#000000', dark ? .25 : .1))
  const redish = ['#d3301f', '#c4581c', '#4b2140'].includes(h); s.setProperty('--hot', redish ? '#f0b21b' : dark ? '#ff6a4d' : '#b3210f'); document.documentElement.dataset.tone = dark ? 'dark' : 'light'; document.querySelector('meta[name=theme-color]')?.setAttribute('content', h)
}
export interface Show { dur?: number; dye?: [number, number]; cam?: Cam | null; shift?: 'right' | 'left' | 'wide' | 'none' | 'low'; you?: boolean; drift?: number; labels?: boolean; links?: boolean; cut?: boolean; force?: boolean }
/** 让一万人走到新的站位 */
export function show(f: string | Form, o: Show = {}) {
  const F = typeof f === 'string' ? make(f) : f; paper(F.ground)
  stage.mode = 'live'; stage.interactive = true; stage.hiGoalReset()
  if (stage.form !== F || o.force) stage.go(F, { dur: calm ? .01 : o.dur ?? 3.2, dye: o.dye, cam: o.cam, cut: o.cut })
  else if (o.cam !== null) stage.look(o.cam ?? F.cam)
  stage.youLabel = !!o.you; stage.drift = calm ? 0 : o.drift ?? 0; stage.labelsOn = o.labels ?? true; stage.linksOn = o.links ?? true; stage.auto = true; stage.linkAt.clear(); stage.labelAt.clear(); shift(o.shift ?? 'none')
}
export function shift(s: Show['shift']) {
  const w = innerWidth, h = innerHeight, m = w < 860
  stage.offsetGoal = m ? { x: 0, y: s === 'none' ? 0 : -h * .24 } : { x: s === 'right' ? -Math.min(w * .19, 300) : s === 'left' ? Math.min(w * .19, 300) : s === 'wide' ? -w * .27 : 0, y: s === 'low' ? h * .05 : s === 'right' ? -h * .02 : 0 }
}
/** 只亮出一部分箭头和标签 */
export function spot(o: { links?: string[] | null; labels?: string[] | null; hi?: string[] | null }) {
  const n = stage.now, on = (m: Map<string, [number, number]>, ids: string[] | null | undefined, all: string[]) => { if (ids === null || ids === undefined) return; const keep = new Set(ids); for (const id of all) { const c = m.get(id); if (keep.has(id)) { if (!c || c[1] < 1e8) m.set(id, [Math.max(n, stage.t0 + stage.dur * .8) + .12 * ids.indexOf(id), 1e9]) } else m.set(id, [-9, c && c[1] > 1e8 ? n + .3 : -1]) } }
  const f = stage.form; if (!f) return; if (o.links === null && o.labels === null) { stage.linkAt.clear(); stage.labelAt.clear() }
  on(stage.linkAt, o.links, f.links.map(l => l.id)); on(stage.labelAt, o.labels, f.labels.map(l => l.id)); stage.highlight(o.hi ?? null)
}
export type { FullCam }
