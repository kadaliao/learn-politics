import { useEffect, useMemo, useRef, useState } from 'react'
import { REGIMES, SIX, regime, type Regime } from '../content/regimes.ts'
import { SPOTS } from '../content/spots.ts'
import { form } from '../content/forms.ts'
import { taughtIn, episode } from '../content/episodes.ts'
import { stage, show, spot, shift } from './scene.ts'
import { go, useRoute, mark, useStore } from './store.ts'
import { note, tick } from './sound.ts'
import { COUNTRIES } from '../content/world.ts'
export function Regimes() { const r = useRoute(); return r[1] === 'vs' && regime(r[2]) && regime(r[3]) ? <Versus a={r[2]} b={r[3]} /> : r[1] && regime(r[1]) ? <One key={r[1]} R={regime(r[1])!} q0={r[2]} /> : <Wall /> }
function Wall() {
  const s = useStore(), [h, H] = useState<string | null>(null)
  useEffect(() => { show('zhong', { shift: 'none', cam: { x: 0, z: 0, dist: 470, az: 0, el: 1.2 } }) }, [])
  return <main className="wall"><h1>十五种站法</h1><p className="lead">前十二种回答“谁说了算”，后三种回答“中央和地方怎么分”。随便挑一张，人群会走给你看。</p>
    <div className="posters">{REGIMES.map(r => <a key={r.id} href={'#/regimes/' + r.id} onClick={tick} onPointerEnter={() => H(r.id)} className={s.seen.includes(r.id) ? 'seen' : ''}><img src={`art/poster-${r.id}.webp`} alt="" loading="lazy" /><b>{r.zh}</b><span>{r.one}</span></a>)}</div></main>
}
const samples = (id: string) => COUNTRIES.filter(c => c.reg === id).sort((a, b) => b.pop - a.pop)
function One({ R, q0 }: { R: Regime; q0?: string }) {
  const [q, Q] = useState<number>(() => Math.max(-1, SIX.findIndex(x => x.k === q0))), [ci, C] = useState(-1), [play, P] = useState(-1), [vs, V] = useState(false), t = useRef(0), box = useRef<HTMLDivElement>(null)
  const F = useMemo(() => form(R.id), [R.id]), at = REGIMES.indexOf(R), film = taughtIn(R.id), L = samples(R.id)
  useEffect(() => { show(F, { shift: 'right', drift: .006, cam: { ...F.cam, dist: F.cam.dist! * 1.1 } }); mark('seen', R.id); return () => { clearTimeout(t.current); relabel(null) } }, [F])
  const relabel = (m: Record<string, string> | null) => { for (const l of F.labels) { const e = stage.overlay.querySelector<HTMLElement>(`.stage-label[data-id="${l.id}"] b`); if (e) e.textContent = m?.[l.id] ?? l.text } }
  useEffect(() => { if (q < 0) { spot({ links: null, labels: null }); return } const s = SPOTS[R.id]?.[SIX[q].k] ?? {}; spot({ links: s.links ?? [], labels: s.labels ?? [], hi: s.hi ?? null }) }, [q, R.id])
  useEffect(() => { relabel(ci < 0 ? null : R.cases[ci]?.relabel ?? null) }, [ci, F])
  // 演一遍：六个问题连着走
  useEffect(() => { if (play < 0) return; if (play > 5) { P(-1); Q(-1); return } Q(play); note(play); t.current = window.setTimeout(() => P(play + 1), 5200); return () => clearTimeout(t.current) }, [play])
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.target as HTMLElement).closest('input,textarea')) return; if (e.key === 'ArrowRight') go('regimes', REGIMES[(at + 1) % REGIMES.length].id); if (e.key === 'ArrowLeft') go('regimes', REGIMES[(at + REGIMES.length - 1) % REGIMES.length].id); if (/^[1-6]$/.test(e.key)) Q(+e.key - 1); if (e.key === 'Escape') { Q(-1); P(-1) } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [at])
  return <main className="regime">
    <section className="side" ref={box} aria-live="polite">
      <h1>{R.zh}</h1><p className="lead">{R.one}</p>
      <div className="six" role="group" aria-label="六个问题">{SIX.map((x, i) => <div key={x.k} className={'q' + (q === i ? ' on' : '')}><button aria-expanded={q === i} onClick={() => { P(-1); clearTimeout(t.current); Q(q === i ? -1 : i); note(i) }}><b>{x.q}</b><span>{x.hint}</span></button><div className="a"><p>{R[x.k]}</p></div></div>)}</div>
      <div className="acts"><button className="btn" onClick={() => play >= 0 ? (P(-1), Q(-1)) : P(0)}>{play >= 0 ? '停下' : '六问连着演一遍'}</button><button className="btn ghost" onClick={() => V(!vs)} aria-expanded={vs}>和另一种比</button></div>
      {vs && <div className="pick">{REGIMES.filter(x => x !== R).map(x => <a key={x.id} href={`#/regimes/vs/${R.id}/${x.id}`}>{x.zh}</a>)}</div>}
      <blockquote>{R.say}</blockquote>
      <h2>它自己怎么说</h2><p>{R.self}</p>
      <h2>它的长处</h2><p>{R.good}</p>
      <h2>最常见的误会</h2><p>{R.trap}</p>
      <h2>谁这样站</h2><div className="cases">{R.cases.map((c, i) => <button key={c.name} className={ci === i ? 'on' : ''} aria-pressed={ci === i} onClick={() => { C(ci === i ? -1 : i); Q(-1); tick() }}><b>{c.name}</b><span>{c.text}</span></button>)}</div>
      {!!L.length && <p className="small">按维基百科的分类，{L.length} 个国家和地区属于或接近这一类：{L.slice(0, 7).map((c, i) => <span key={c.iso}>{i ? '、' : ''}<a href={'#/world/' + c.iso}>{c.zh}</a></span>)}{L.length > 7 ? '等' : ''}。</p>}
      <div className="next">{film && <a href={`#/film/${film.ep.id}/${film.seg}/${film.beat}`}><img src={`art/cover-${film.ep.id}.webp`} alt="" /><span>影片里讲到这一段<b>{film.ep.title}</b></span></a>}<a href={'#/web/' + R.id}><img src={`art/poster-${R.id}.webp`} alt="" /><span>在概念网里看它连着谁<b>{R.zh}</b></span></a></div>
    </section>
    <nav className="rail" aria-label="切换政体">{REGIMES.map((x, i) => <a key={x.id} href={'#/regimes/' + x.id} aria-current={x === R ? 'page' : undefined} className={x.kind === '国家结构' && REGIMES[i - 1]?.kind === '政体' ? 'gap' : ''}>{x.zh}</a>)}</nav>
  </main>
}
function Versus({ a, b }: { a: string; b: string }) {
  const [w, W] = useState(0), A = regime(a)!, B = regime(b)!, [q, Q] = useState(-1), cur = w ? B : A
  useEffect(() => { show(form(cur.id), { shift: 'wide', drift: .006 }); if (q >= 0) { const s = SPOTS[cur.id]?.[SIX[q].k] ?? {}; spot({ links: s.links ?? [], labels: s.labels ?? [], hi: s.hi ?? null }) } }, [cur])
  useEffect(() => { if (q < 0) { spot({ links: null, labels: null }); return } const s = SPOTS[cur.id]?.[SIX[q].k] ?? {}; spot({ links: s.links ?? [], labels: s.labels ?? [], hi: s.hi ?? null }) }, [q])
  return <main className="versus"><section className="side">
    <div className="vs-h">{[A, B].map((x, i) => <button key={x.id} aria-pressed={w === i} onClick={() => { W(i); note(i * 4) }}><h1>{x.zh}</h1><span>{w === i ? '人群现在这样站' : '点一下，让人群走过去'}</span></button>)}</div>
    {SIX.map((x, i) => <div className={'row' + (q === i ? ' on' : '')} key={x.k} onClick={() => Q(q === i ? -1 : i)}><button className="h">{x.q}</button><p className={w === 0 ? 'cur' : ''}>{A[x.k]}</p><p className={w === 1 ? 'cur' : ''}>{B[x.k]}</p></div>)}
    <div className="row q"><span className="h">一句话</span><p>{A.say}</p><p>{B.say}</p></div>
    <div className="acts"><a className="btn ghost" href={'#/regimes/' + a}>回到{A.zh}</a><a className="btn ghost" href={'#/regimes/' + b}>去看{B.zh}</a></div></section></main>
}
