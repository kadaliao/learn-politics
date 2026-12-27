import { S, type Pt } from '../stage/form.ts'
/** 各队形文件共用的小工具 */
export const CROWD_LIGHT = ['bone', 'bone', '#dcd2bd', '#f6f0e2'], CROWD_DARK = ['ink', 'ink', '#2b2d34', '#3a3530']
export const one = (x: number, z: number, y = 0, rot = 0): Pt[] => [[x, z, rot, y]]
/** 用黑体粗字做模板，把一万人排成字 */
export function glyphPts(ch: string, n: number, w: number, h: number, rot = 0): Pt[] {
  return S.mask(n, w, h, c => { c.font = `900 ${Math.min(w / [...ch].length, h) * 1.02}px "Noto Serif SC Variable","Songti SC",serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(w / 2, h / 2 * 1.02); c.scale(1, h / Math.min(w / [...ch].length, h) * .98); c.fillText(ch, 0, 0); c.restore() }, 0.16, rot)
}
