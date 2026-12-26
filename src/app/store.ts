import { useSyncExternalStore } from 'react'
import { CONCEPTS } from '../content/concepts.ts'
/** 一个概念学会以后，隔 1、3、7、16、35 天再考一次 */
const GAP = [1, 3, 7, 16, 35], DAY = 864e5
export interface Mem { t: number; n: number; due: number }
export interface Saved { lit: Record<string, Mem>; seen: string[]; films: Record<string, string[]>; done: Record<string, number>; said: Record<string, number>; intro: boolean; start: number; sound: boolean; subs: boolean; rate: number; day: number[] }
const KEY = 'zhong.v1', init: Saved = { lit: {}, seen: [], films: {}, done: {}, said: {}, intro: false, start: 0, sound: true, subs: true, rate: 1, day: [] }
let S: Saved = init; try { S = { ...init, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } } catch {}
const subs = new Set<() => void>(), sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const get = () => S
export function set(p: Partial<Saved>) { S = { ...S, ...p }; try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} ; subs.forEach(f => f()) }
export const useStore = () => useSyncExternalStore(sub, get)
export const now = () => Date.now()
export function light(id: string, ok = true) {
  const m = S.lit[id], n = ok ? Math.min((m?.n ?? 0) + 1, GAP.length) : 1
  set({ lit: { ...S.lit, [id]: { t: m?.t ?? now(), n, due: now() + GAP[n - 1] * DAY } }, start: S.start || now() })
}
export const litSet = (s = S) => new Set(Object.keys(s.lit).filter(k => CONCEPTS.some(c => c.id === k)))
export const crowd = (s = S) => litSet(s).size * 100
export const due = (s = S) => Object.entries(s.lit).filter(([, m]) => m.due < now()).sort((a, b) => a[1].due - b[1].due).map(([k]) => k)
export const mark = (k: 'seen', id: string) => { if (!S[k].includes(id)) set({ [k]: [...S[k], id], start: S.start || now() }) }

// ---------- 路由 ----------
const read = () => decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/').filter(Boolean)
let R = read(); const rs = new Set<() => void>()
addEventListener('hashchange', () => { R = read(); rs.forEach(f => f()) })
export const route = () => R
export const useRoute = () => useSyncExternalStore(f => { rs.add(f); return () => { rs.delete(f) } }, route)
export const go = (...p: (string | number)[]) => { const h = '#/' + p.filter(x => x !== '').map(x => encodeURIComponent(String(x))).join('/'); if (location.hash !== h) location.hash = h }
