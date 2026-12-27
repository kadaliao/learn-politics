// 每月核对大事记、各国变化和概念案例：格式对不对，哪些“定于某天”已经到了，来源链接还活不活
// node tools/facts.mjs [--links 逐条打开来源] [--today 2027-01-31]
import fs from 'node:fs'
import { CONCEPTS } from '../src/content/concepts.ts'
const R = f => JSON.parse(fs.readFileSync(new URL('../src/content/' + f, import.meta.url), 'utf8')), A = process.argv, today = A.includes('--today') ? A[A.indexOf('--today') + 1] : new Date().toISOString().slice(0, 10)
const EV = R('events.json'), CH = R('changes2026.json'), EG = R('cases.json'), AS = R('asof.json'), ids = new Set(CONCEPTS.map(c => c.id)), bad = [], due = [], dead = [], shy = []
const day = /^\d{4}-\d{2}-\d{2}$/, src = (w, u) => { let h = ''; try { h = new URL(u).hostname } catch { bad.push(`${w}：来源不是网址 ${u}`); return } if (/(^|\.)baidu\.com$/.test(h)) bad.push(`${w}：这个来源不用 ${u}`) }
for (const e of EV) { const w = '大事 ' + e.id; for (const k of ['date', 'title', 'place', 'what', 'status', 'lens']) if (!e[k]) bad.push(`${w}：缺 ${k}`); if (!day.test(e.date) || e.date > AS.events) bad.push(`${w}：日期 ${e.date} 晚于截止日 ${AS.events}`); if (e.sources.length < 2) bad.push(`${w}：来源不足两个`); for (const c of e.concepts) if (!ids.has(c)) bad.push(`${w}：没有概念 ${c}`); e.sources.forEach(s => src(w, s.url)) }
for (const c of CH) { const w = `变化 ${c.iso3} ${c.date}`; if (!day.test(c.date) || c.date > AS.changes) bad.push(`${w}：日期不对`); if (!c.change || !c.sources.length) bad.push(`${w}：缺正文或来源`); c.sources.forEach(u => src(w, u)) }
for (const id of ids) if (!EG[id]) bad.push(`案例：概念 ${id} 没有例子`); for (const [id, c] of Object.entries(EG)) { if (!ids.has(id)) bad.push(`案例 ${id}：没有这个概念`); if (!c.y || !c.t || !c.b || !c.src?.length) bad.push(`案例 ${id}：不完整`); c.src?.forEach(s => src('案例 ' + id, s.u)) }
// 正文里提到的日子，写的时候还在将来，现在已经过去
const look = (w, base, asof, text) => { let y = +base.slice(0, 4); for (const m of text.matchAll(/(?:(\d{4})年)?(\d{1,2})月(?:(\d{1,2})日)?/g)) { if (m[1]) y = +m[1]; const d = `${y}-${m[2].padStart(2, '0')}-${(m[3] ?? '28').padStart(2, '0')}`; if (d >= asof && d <= today) { const i = m.index; due.push(`${w}：“${text.slice(Math.max(0, i - 14), i + 26)}”`) } } }
for (const e of EV) look('大事 ' + e.id, e.date, AS.events, e.status + '。' + e.what); for (const c of CH) look('变化 ' + c.iso3, c.date, AS.changes, c.change)
if (A.includes('--links')) {
  const U = new Map(); const put = (w, u) => U.set(u, [...(U.get(u) ?? []), w]); EV.forEach(e => e.sources.forEach(s => put('大事 ' + e.id, s.url))); CH.forEach(c => c.sources.forEach(u => put('变化 ' + c.iso3, u))); Object.entries(EG).forEach(([k, c]) => c.src.forEach(s => put('案例 ' + k, s.u)))
  const Q = [...U], one = async ([u, w]) => { for (let k = 0; k < 2; k++) try { const r = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(9000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; link-check)' } }); await r.body?.cancel(); if (r.status === 404 || r.status === 410) dead.push(`${w.join('、')}：${r.status} ${u}`); else if (!r.ok) shy.push(`${r.status} ${u}`); return } catch (e) { if (k) shy.push(`${e.cause?.code ?? e.name} ${u}`) } }
  await Promise.all(Array.from({ length: 24 }, async () => { while (Q.length) await one(Q.pop()) })); console.log(`打开了 ${U.size} 个来源链接`)
}
const show = (t, L) => { if (L.length) console.log(`\n## ${t}（${L.length}）\n` + L.map(x => '- ' + x).join('\n')) }
console.log(`大事 ${EV.length} 条，截至 ${AS.events}；各国变化 ${CH.length} 条，截至 ${AS.changes}；案例 ${Object.keys(EG).length} 个`)
show('格式有问题', bad); show('写的时候还没发生，现在该回头看', due); show('来源打不开了，要换', dead); show('来源拦截自动访问或超时，点开看一眼', shy)
const old = (Date.parse(today) - Date.parse(AS.events)) / 864e5; if (old > 31) console.log(`\n大事记已经 ${Math.round(old)} 天没有更新。`)
process.exitCode = bad.length ? 1 : 0
