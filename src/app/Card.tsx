import { useEffect, useMemo, useState } from 'react'
import { concept, neighbors, CONCEPTS, type Concept } from '../content/concepts.ts'
import { taughtIn } from '../content/episodes.ts'
import { light, useStore } from './store.ts'
import { yes, no, tick } from './sound.ts'
import events from '../content/events.json'
import cases from '../content/cases.json'
export interface Ev { id: string; date: string; title: string; place: string; iso3: string; lat: number; lon: number; what: string; status: string; lens: string; sides: string[]; concepts: string[]; sources: { name: string; url: string; date: string }[] }
export const EVENTS = events as Ev[]
export const CASES = cases as Record<string, { y: string; t: string; b: string; src: { n: string; u: string }[] }>
const mix = <T,>(a: T[]) => a.map(v => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map(x => x[1])
/** 考一下：从三句话里认出它 */
export function Quiz({ c, done }: { c: Concept; done: (ok: boolean) => void }) {
  const [pick, P] = useState<string | null>(null)
  const opts = useMemo(() => { const near = neighbors(c.id).map(e => e.from === c.id ? e.to : e.from), pool = mix([...new Set([...near, ...CONCEPTS.filter(x => x.d === c.d).map(x => x.id)])].filter(x => x !== c.id && concept(x))).slice(0, 2); return mix([c.id, ...pool]).map(i => concept(i)!) }, [c.id])
  return <div className="quiz"><p>哪一句说的是“{c.zh}”？</p>{opts.map(o => <button key={o.id} disabled={!!pick} className={pick ? o.id === c.id ? 'ok' : o.id === pick ? 'bad' : 'dim' : ''} onClick={() => { P(o.id); const ok = o.id === c.id; ok ? yes() : no(); setTimeout(() => done(ok), ok ? 900 : 2200) }}>{o.one}{pick && o.id !== c.id && <i>这是“{o.zh}”</i>}</button>)}</div>
}
export function Card({ c, on, lit }: { c: Concept; on?: (id: string | null) => void; lit?: (id: string) => void }) {
  const s = useStore(), [ask, A] = useState(false), m = s.lit[c.id], t = taughtIn(c.id), ev = EVENTS.filter(e => e.concepts.includes(c.id)), E = neighbors(c.id), eg = CASES[c.id]
  useEffect(() => { A(false) }, [c.id])
  return <article className="card">
    <div className="card-h"><img src={`art/${c.art}.webp`} alt="" /><div><h1>{c.zh}</h1><span className="en">{c.en}</span></div></div>
    <p className="lead">{c.one}</p><p>{c.more}</p>
    <blockquote>{c.say}</blockquote>
    {eg && <section className="eg"><b>{eg.y}</b><h2>{eg.t}</h2><p>{eg.b}</p><p className="small">出处：{eg.src.map((s, i) => <span key={i}>{i ? '；' : ''}<a href={s.u} target="_blank" rel="noreferrer">{s.n}</a></span>)}</p></section>}
    <h2>容易搞混的地方</h2><p>{c.trap}</p>
    {ask ? <Quiz c={c} done={ok => { light(c.id, ok); A(false); if (ok) lit?.(c.id) }} /> : <div className="acts"><button className="btn" onClick={() => { A(true); tick() }}>{m ? '再考一次' : '考一下，点亮它'}</button>{c.d === 'regime' && <a className="btn ghost" href={'#/regimes/' + c.id}>让人群站给我看</a>}</div>}
    {m && !ask && <p className="small">{`已经点亮，${m.n > 1 ? `答对过 ${m.n} 次，` : ''}${m.due < Date.now() ? '今天该复习了' : `${Math.max(1, Math.ceil((m.due - Date.now()) / 864e5))} 天后再来考一次`}。`}</p>}
    <h2>它牵着谁</h2><ul className="verbs">{E.map((e, i) => { const out = e.from === c.id, o = concept(out ? e.to : e.from)!; return <li key={i}><a href={'#/web/' + o.id} onClick={() => on?.(null)}>{out ? <><span>{e.verb}</span><b>{o.zh}</b></> : <><b>{o.zh}</b><span>{e.verb}</span><i>{c.zh}</i></>}</a></li> })}</ul>
    {(t || !!ev.length) && <div className="next">{t && <a href={`#/film/${t.ep.id}/${t.seg}/${t.beat}`}><img src={`art/cover-${t.ep.id}.webp`} alt="" /><span>影片里讲到它的地方<b>{t.ep.title}</b></span></a>}{ev.slice(0, t ? 1 : 2).map(e => <a key={e.id} className="ev" href={'#/world/news/' + e.id}><span>正在发生<b>{e.title}</b>{e.lens.slice(0, 56)}……</span></a>)}</div>}
  </article>
}
