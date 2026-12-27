import { useEffect, useMemo, useRef, useState } from 'react'
import { COUNTRIES, ROW, PER, rowAt, rowCol, share, who, whoCol, worldForm, columnsForm, geo, type Country } from '../content/world.ts'
import { concept } from '../content/concepts.ts'
import { regime } from '../content/regimes.ts'
import { tagsOf, placeOf } from '../content/tags.ts'
import { stage, show, shift } from './scene.ts'
import { type Form } from '../stage/form.ts'
import { go, useRoute } from './store.ts'
import { EVENTS, type Ev } from './Card.tsx'
import { tick, note } from './sound.ts'
import changes from '../content/changes2026.json'
import { ASOF, span, cn, zhDate } from '../content/asof.ts'
const CH = changes as { iso3: string; date: string; change: string; sources: string[] }[]
const STONE: [number, string][] = [
  [1789, '法国大革命。按今天的标准，那时有数据的七十个地方里，一个民主国家也没有。'], [1848, '革命席卷欧洲，多数在两年内失败。瑞士写下联邦宪法，留了下来。'], [1893, '新西兰成为第一个让妇女在全国选举中投票的自治国家。'], [1918, '一战结束，德意志和奥匈两个帝国在同一个月里倒下。'],
  [1933, '希特勒出任总理。他不是打进去的，是被任命的。'], [1942, '最低谷。全世界只剩十一个民主国家。'], [1960, '非洲独立年，十七个国家在这一年升起自己的国旗。'], [1974, '葡萄牙军人推翻独裁，士兵枪口插着康乃馨。亨廷顿说的“第三波民主化”从这里算起。'],
  [1989, '柏林墙倒了。'], [1991, '苏联解体，地图上多出十五个国家。'], [2017, 'V-Dem 从这一年起把印度归为选举式威权，一次就是十四亿人。印度政府不认同这种评法。'], [2025, '美国在 V-Dem 的数据里从自由民主调到了选举民主，这是 1969 年以来第一次。'],
]
interface News { src: string; title: string; url: string; at: number; sum?: string; tags?: string[]; iso?: string | null }
/** 没有后端的版本（GitHub Pages）：新闻由定时任务抓好，放在 data/news.json */
const STATIC = !!import.meta.env.VITE_STATIC
interface Feed { at: number; live: boolean; items: News[]; bad?: string[]; error?: string }
const pct = (v: number) => { const p = v * 100; return p < 1 && p > 0 ? '不到 1' : String(Math.round(p)) }
const nice = (n: number) => n >= 1e8 ? (n / 1e8).toFixed(n >= 1e9 ? 0 : 1) + ' 亿' : n >= 1e4 ? Math.round(n / 1e4).toLocaleString() + ' 万' : Math.round(n).toLocaleString()
const day = (t: number) => { const h = (Date.now() - t) / 36e5; return !t ? '' : h < 1 ? '刚刚' : h < 24 ? `${Math.floor(h)} 小时前` : h < 48 ? '昨天' : new Date(t).toLocaleDateString('zh-Hans', { month: 'long', day: 'numeric' }) }
export function World() {
  const r = useRoute(), news = r[1] === 'news', live = r[1] === 'live', ev = news && r[2] ? EVENTS.find(e => e.id === r[2]) : undefined, c = !news && !live ? COUNTRIES.find(x => x.iso === r[1]) : undefined
  const [year, Y] = useState(2025), [cols, C] = useState(false), [play, P] = useState(false), [hov, H] = useState<{ c: Country; x: number; y: number } | null>(null), F = useRef<Form | null>(null), yr = useRef(2025), col = useRef(false)
  const S = useMemo(() => share(year), [year]), n = useMemo(() => { const a = [0, 0, 0, 0, 0]; COUNTRIES.forEach(k => { const v = rowAt(k, year); a[v < 0 ? 4 : v]++ }); return a }, [year]), stone = STONE.filter(x => x[0] <= year).pop()!
  const pins = (f: Form, on: boolean) => { f.labels = on ? EVENTS.filter((e, i) => EVENTS.findIndex(x => x.iso3 === e.iso3) === i || e.id.startsWith('un-')).map(e => { const [x, z] = geo(e.lon, e.lat); return { id: e.id, text: e.id.startsWith('un-') ? '联合国' : COUNTRIES.find(k => k.iso === e.iso3)?.zh ?? e.place, x, z, y: 3, kind: 'pin' as const } }) : []; if (stage.form === f) stage.refreshLabels() }
  const lay = (co: boolean, side: boolean) => { const f = co ? columnsForm(yr.current) : worldForm(yr.current); F.current = f; col.current = co; pins(f, news); show(f, { shift: side ? 'right' : 'low', dur: 4, cam: co ? { x: 0, z: 6, dist: 345, el: 1 } : { x: 0, z: -2, dist: side ? 380 : 362, el: 1.14 } }) }
  const side = !!c || !!ev || news || live
  useEffect(() => { lay(false, side)
    stage.onPick = i => { if (i < 0) return; const k = COUNTRIES[(col.current ? whoCol : who)[i]]; go('world', k.iso) }
    stage.onHover = (i, x, y) => H(i < 0 ? null : { c: COUNTRIES[(col.current ? whoCol : who)[i]], x, y })
    return () => { stage.onPick = stage.onHover = undefined } }, [])
  useEffect(() => { if (F.current && !col.current) pins(F.current, news) }, [news])
  useEffect(() => { yr.current = year; if (!F.current || stage.form !== F.current) return; if (col.current) { lay(true, side) } else stage.recolor(i => ({ col: rowCol(rowAt(COUNTRIES[who[i]], year)) }), play ? .16 : .85) }, [year])
  useEffect(() => { if (!play) return; const t = setInterval(() => Y(v => { if (v >= 2025) { P(false); return v } return v + 1 }), 95); return () => clearInterval(t) }, [play])
  useEffect(() => { if (!F.current) return; if (col.current && (c || ev)) { C(false); lay(false, true) }
    if (c) { const s = Math.sqrt(c.n); shift('right'); stage.look({ x: c.x, z: c.z + 2, dist: Math.min(250, 60 + s * 3.6), el: .92 }); const k = COUNTRIES.indexOf(c); stage.ripple(c.x, c.z); note(k) }
    else if (ev) { const [x, z] = geo(ev.lon, ev.lat); shift('right'); stage.look({ x, z: z + 2, dist: 105, el: .9 }); stage.ripple(x, z) }
    else { shift(side ? 'right' : 'low'); if (!col.current) stage.look({ x: 0, z: -2, dist: side ? 380 : 362, el: 1.14 }) } }, [r.join('/')])
  return <main className="world">
    {!side && <section className="tl"><div className="yr"><b>{year}</b><p>{stone[0] === year ? stone[1] : `${n[2] + n[3]} 个民主国家，${n[0] + n[1]} 个威权国家。`}</p></div>
      <div className="lg">{ROW.slice(0, 4).map(x => <div key={x.id}><i style={{ background: x.col }} /><b>{pct(S[x.id])}%</b><span>{x.zh}</span><em>{x.say}</em></div>)}{S[4] > .01 && <div><i style={{ background: ROW[4].col }} /><b>{pct(S[4])}%</b><span>没有数据</span></div>}</div>
      <div className="track"><button className="btn" onClick={() => { if (!play && year >= 2025) Y(1789); if (cols) { C(false); lay(false, false) } P(!play) }}>{play ? '停' : '从 1789 年走一遍'}</button><div className="rg"><input type="range" min={1789} max={2025} value={year} aria-label="年份" onChange={e => { P(false); Y(+e.target.value) }} />{STONE.map(([y, t]) => <button key={y} title={t} aria-label={`跳到 ${y} 年`} style={{ left: `${(y - 1789) / 236 * 100}%` }} className={year === y ? 'on' : ''} onClick={() => { P(false); Y(y); tick() }}>{[1789, 1848, 1893, 1918, 1942, 1960, 1974, 1991, 2017].includes(y) ? y : ''}</button>)}</div><button className="btn ghost" onClick={() => { const v = !cols; C(v); P(false); lay(v, false); tick() }}>{cols ? '回到地图' : '按颜色排队'}</button></div>
      <p className="small">一个小人代表 {Math.round(PER / 1e4)} 万人，按 2023 年的人口和城市位置站。颜色是瑞典 V-Dem 研究所的学术分类，是一家之言，不是定论。点任何一个人，看他的国家。</p></section>}
    <nav className="tabs" aria-label="世界"><a href="#/world" aria-current={!news && !live ? 'page' : undefined}>两百年</a><a href="#/world/news" aria-current={news ? 'page' : undefined}>{span(EVENTS)} 年的大事</a><a href="#/world/live" aria-current={live ? 'page' : undefined}>今天的新闻</a></nav>
    {hov && !play && <div className="hov" style={{ left: hov.x, top: hov.y }}><b>{hov.c.zh}</b>{ROW.find(x => x.id === rowAt(hov.c, year))!.zh}</div>}
    {c && <section className="side" key={c.iso}><button className="x" onClick={() => go('world')}>看整个世界</button><Nation c={c} y={year} set={Y} /></section>}
    {news && !ev && <section className="side"><h1>{span(EVENTS)} 年的大事</h1><p className="lead">{cn(EVENTS.length)}件事，每件都有一个能带走的道理。</p><ul className="evs">{EVENTS.map(e => <li key={e.id}><a href={'#/world/news/' + e.id}><time>{+e.date.slice(5, 7)} 月 {+e.date.slice(8)} 日</time><b>{e.title}</b><span>{e.concepts.slice(0, 3).map(k => concept(k)?.zh).filter(Boolean).join('、')}</span></a></li>)}</ul></section>}
    {ev && <section className="side" key={ev.id}><button className="x" onClick={() => go('world', 'news')}>全部大事</button><Lens e={ev} /></section>}
    {live && <section className="side"><Live /></section>}
  </main>
}
function Nation({ c, y, set }: { c: Country; y: number; set: (y: number) => void }) {
  const v = rowAt(c, y), R = ROW.find(x => x.id === v)!, g = c.reg ? regime(c.reg) : null, ch = CH.filter(x => x.iso3 === c.iso), ev = EVENTS.filter(e => e.iso3 === c.iso), H = c.h.map(([a, k], i) => ({ a, k, b: c.h[i + 1]?.[0] ?? 2026 })), f0 = c.h[0]?.[0] ?? 2026
  return <article><h1>{c.zh}</h1><p className="lead">{c.n > 1 ? `一万人里，有 ${c.n.toLocaleString()} 个住在这里。` : '人口太少，按比例连一个人都不到，这里破例给一个位置。'}实际人口约 {nice(c.pop)}。</p>
    <h2>它怎么站</h2><p>{c.form ? <>制度形式是{g ? <a className="txt" href={'#/regimes/' + g.id}>{c.form}</a> : c.form}{c.fed ? <>，也是<a className="txt" href="#/regimes/federal">联邦制</a></> : ''}。</> : '制度形式暂缺。'}{v >= 0 && <>V-Dem 把它 {Math.min(y, 2025)} 年的状况归为<b className="chip" style={{ background: R.col, color: v === 0 ? '#f3ecdc' : '#17181c' }}>{R.zh}</b>：{R.say}。</>}</p>
    {g && g.self.includes(c.zh) && <p className="small">它自己怎么说：{g.self}</p>}
    {!!H.length && <><h2>两百年来的颜色</h2><div className="strip" role="img" aria-label="历年政体分类">{f0 > 1789 && <i style={{ flex: f0 - 1789, background: 'var(--wash)' }} />}{H.map(h => <button key={h.a} title={`${h.a}—${h.b - 1}：${ROW.find(x => x.id === h.k)!.zh}`} style={{ flex: h.b - h.a, background: rowCol(h.k) }} onClick={() => set(h.a)} />)}</div><div className="strip-x"><span>1789</span><span>{H.length > 1 ? `换过 ${H.length - 1} 次颜色，最近一次在 ${H[H.length - 1].a} 年` : '颜色没有变过'}</span><span>2025</span></div></>}
    {!!ch.length && <><h2>{span(CH)} 年的变化</h2><ul className="chg">{ch.map((x, i) => <li key={i}><time>{span(CH).length > 4 ? zhDate(x.date) : zhDate(x.date).slice(7)}</time>{x.change} {x.sources.map((u, j) => <a key={j} className="txt" href={u} target="_blank" rel="noreferrer">{j ? `来源 ${j + 1}` : '来源'}</a>)}</li>)}</ul></>}
    {ev.map(e => <a key={e.id} className="evl" href={'#/world/news/' + e.id}><b>{e.title}</b><span>{e.lens.slice(0, 60)}……</span></a>)}
    <p className="small">制度形式整理自维基百科的政体列表。它说的是宪法怎么写，颜色说的是实际怎么运转，两者常常对不上，对不上的地方最值得看。</p></article>
}
function Lens({ e }: { e: Ev }) {
  return <article><h1 className="t">{e.title}</h1><p className="small">{e.place}，{zhDate(e.date)}</p><p>{e.what}</p><p>{e.status}</p>
    <h2>用政治学看</h2><p className="lens">{e.lens}</p><div className="tags">{e.concepts.map(k => concept(k) && <a key={k} href={'#/web/' + k}>{concept(k)!.zh}</a>)}</div>
    <h2>各方怎么说</h2><ul className="chg">{e.sides.map((s, i) => <li key={i}>{s}</li>)}</ul>
    <p className="small">来源：{e.sources.map((s, i) => <span key={i}>{i ? '、' : ''}<a href={s.url} target="_blank" rel="noreferrer">{s.name}</a></span>)}。资料截至 {ASOF.events}。</p></article>
}
function Live() {
  const [d, D] = useState<Feed | null>(null), [f, F] = useState<string | null>(null), [busy, B] = useState(false)
  const load = (force = false) => { B(true); (STATIC ? Promise.reject() : fetch('api/news' + (force ? '?force' : '')).then(r => r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : Promise.reject())).catch(() => fetch('data/news.json').then(r => r.json())).then(D).catch(() => D({ at: 0, live: false, items: [] })).finally(() => B(false)) }
  useEffect(() => { load() }, [])
  const L = useMemo(() => (d?.items ?? []).map(x => ({ ...x, tags: x.tags ?? tagsOf(x.title + ' ' + (x.sum ?? '')), iso: (x.tags ? x.iso : placeOf(x.title) ?? placeOf(x.sum ?? '')) ?? null })).filter(x => x.tags.length), [d]), T = useMemo(() => { const m = new Map<string, number>(); L.forEach(x => x.tags.forEach(t => m.set(t, (m.get(t) ?? 0) + 1))); return [...m].sort((a, b) => b[1] - a[1]) }, [L])
  const fly = (iso: string | null) => { const c = COUNTRIES.find(k => k.iso === iso); if (c) { stage.look({ x: c.x, z: c.z + 2, dist: 120, el: .95 }); stage.ripple(c.x, c.z) } }
  return <article><h1>今天的新闻</h1><p className="lead">每条新闻背后都站着几个概念。先看概念，再看标题。</p>
    <p className="small">{!d ? '正在取新闻。' : d.live ? `刚从 ${9 - (d.bad?.length ?? 0)} 家媒体取回，更新于 ${new Date(d.at).toLocaleTimeString('zh-Hans', { hour: '2-digit', minute: '2-digit' })}。` : d.items.length && STATIC ? `${new Date(d.at).toLocaleString('zh-Hans', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}取自各家媒体，每六小时更新一次。` : d.items.length ? `现在连不上新闻源，先看 ${new Date(d.at).toLocaleDateString('zh-Hans')} 的存档。` : '连不上新闻源，也没有存档。检查网络后再刷新。'} {!STATIC && <button className="txt" disabled={busy} onClick={() => load(true)}>{busy ? '正在刷新' : '刷新'}</button>}</p>
    <div className="tags">{T.slice(0, 14).map(([t, n]) => <button key={t} aria-pressed={f === t} onClick={() => F(f === t ? null : t)}>{concept(t)!.zh} {n}</button>)}</div>
    <ul className="feed">{L.filter(x => !f || x.tags.includes(f)).slice(0, 60).map(x => <li key={x.url} onPointerEnter={() => fly(x.iso)}><a href={x.url} target="_blank" rel="noreferrer"><b>{x.title}</b></a><span>{x.src}，{day(x.at)}　{x.tags.map(t => <a key={t} className="txt" href={'#/web/' + t}>{concept(t)!.zh}</a>)}{x.iso && <a className="txt" href={'#/world/' + x.iso}>{COUNTRIES.find(c => c.iso === x.iso)!.zh}</a>}</span></li>)}</ul></article>
}
