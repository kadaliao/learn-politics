import a from './asof.json'
/** 每月更新时只改 asof.json，页面上的日期跟着变 */
export const zhDate = (d: string) => `${+d.slice(0, 4)} 年 ${+d.slice(5, 7)} 月 ${+d.slice(8)} 日`
export const ASOF = { events: zhDate(a.events), changes: zhDate(a.changes), cases: zhDate(a.cases) }
/** 一组条目横跨哪几年：“2026” 或 “2026 到 2027” */
export const span = (L: { date: string }[]) => { const y = L.map(x => x.date.slice(0, 4)).sort(); return y[0] === y.at(-1) ? y[0] : `${y[0]} 到 ${y.at(-1)}` }
/** 一百以内的中文数字 */
export const cn = (n: number) => { const D = '零一二三四五六七八九'; return n < 10 ? D[n] : (n < 20 ? '' : D[(n / 10) | 0]) + '十' + (n % 10 ? D[n % 10] : '') }
