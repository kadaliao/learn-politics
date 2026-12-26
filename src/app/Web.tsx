import { useEffect, useMemo, useRef, useState } from 'react'
import { CONCEPTS, DISTRICTS, EDGES, concept, neighbors, type District } from '../content/concepts.ts'
import { NODE, webForm, webLinks, conceptAt, districtCol } from '../content/web.ts'
import { mixc, hex, ACT, type Form } from '../stage/form.ts'
import { stage, show, shift } from './scene.ts'
import { go, useRoute, useStore, litSet, light } from './store.ts'
import { note } from './sound.ts'
import { Card } from './Card.tsx'
import { WEB_GROUND } from '../content/web.ts'
/** 两个概念之间最短的一条路，读出来就是一段话 */
export function chain(a: string, b: string) {
  const from = new Map<string, [string, typeof EDGES[number]]>(), q = [a], seen = new Set([a])
  while (q.length) { const x = q.shift()!; if (x === b) break; for (const e of [...neighbors(x)].sort((p, r) => +(r.from === x) - +(p.from === x))) { const y = e.from === x ? e.to : e.from; if (!seen.has(y)) { seen.add(y); from.set(y, [x, e]); q.push(y) } } }
  const out: { at: string; e: typeof EDGES[number] }[] = []; let x = b; while (x !== a) { const f = from.get(x); if (!f) return []; out.unshift({ at: x, e: f[1] }); x = f[0] } return out
}
export function Web() {
  const r = useRoute(), s = useStore(), lit = litSet(s), path = r[1] === 'path', id = !path && r[1] && concept(r[1]) ? r[1] : null, c = id ? concept(id)! : null
  const [d, D] = useState<District | null>(null), [find, F] = useState(''), [hov, H] = useState<string | null>(null), [a, setA] = useState<string>(r[2] ?? 'social-contract'), [b, setB] = useState<string>(r[3] ?? 'propaganda'), form = useRef<Form | null>(null)
  const way = useMemo(() => path ? chain(a, b) : [], [path, a, b])
  const paint = (L = litSet()) => stage.recolor(i => { const k = CONCEPTS[Math.floor(i / 100)], on = L.has(k.id), dim = d && k.d !== d, base = districtCol(k.d); return { col: dim ? mixc(hex(base), WEB_GROUND, .86) : on ? hex(base) : mixc(hex(base), WEB_GROUND, d ? .36 : .58), act: on ? ACT.cheer * +(Math.random() < .04) : 0 } })
  useEffect(() => { form.current = webForm(litSet()); show(form.current, { shift: id ? 'right' : 'none', cam: id ? null : { x: -8, z: 4, dist: 325, el: 1.12 } }); stage.onPick = (_, x, z) => { const k = conceptAt(x, z); go('web', k ?? '') }; stage.onHover = (_, sx, sy) => { const g = stage.ground(sx, sy); H(g ? conceptAt(g.x, g.z, 7) : null) }; return () => { stage.onPick = stage.onHover = undefined; stage.renderer.domElement.style.cursor = '' } }, [])
  useEffect(() => { stage.renderer.domElement.style.cursor = hov ? 'pointer' : '' }, [hov])
  useEffect(() => {
    const f = form.current!; if (stage.form !== f) return
    f.links = id ? webLinks(id) : path ? way.map((w, i) => { const A = NODE.get(w.e.from)!, B = NODE.get(w.e.to)!; return { id: 'p' + i, from: [A.x, 2, A.z], to: [B.x, 2, B.z], text: w.e.verb, col: 'red', bend: .22, w: .8 } as Form['links'][number] }) : []
    stage.refreshLabels(); stage.linkAt.clear(); const n = Math.max(stage.now, stage.t0 + stage.dur * .8); f.links.forEach((l, i) => stage.linkAt.set(l.id, [n + .25 + i * (path ? .5 : .07), 1e9]))
    const near = id ? new Set([id, ...neighbors(id).flatMap(e => [e.from, e.to])]) : path ? new Set([a, ...way.map(w => w.at)]) : null
    stage.labelAt.clear(); for (const l of f.labels) if (near) stage.labelAt.set(l.id, near.has(l.id) ? [stage.now - 1, 1e9] : [-9, -1])
    if (id) { const p = NODE.get(id)!, q = [...near!].map(k => NODE.get(k)!), span = Math.max(26, ...q.map(k => Math.hypot(k.x - p.x, k.z - p.z))), cx = q.reduce((v, k) => v + k.x, 0) / q.length, cz = q.reduce((v, k) => v + k.z, 0) / q.length; shift('right'); stage.look({ x: (p.x + cx) / 2, z: (p.z + cz) / 2 + 2, dist: 74 + span * 1.75, el: .95, az: 0 }); stage.ripple(p.x, p.z); note(CONCEPTS.findIndex(k => k.id === id)) }
    else if (path && way.length) { const q = [a, ...way.map(w => w.at)].map(k => NODE.get(k)!), X = q.map(k => k.x), Z = q.map(k => k.z), w = Math.max(Math.max(...X) - Math.min(...X), 1.6 * (Math.max(...Z) - Math.min(...Z)), 40); shift('right'); stage.look({ x: (Math.max(...X) + Math.min(...X)) / 2, z: (Math.max(...Z) + Math.min(...Z)) / 2, dist: 90 + w * 1.55, el: 1.02 }) }
    else { shift('none'); if (d) { const q = CONCEPTS.filter(k => k.d === d).map(k => NODE.get(k.id)!); stage.look({ x: q.reduce((v, k) => v + k.x, 0) / q.length, z: q.reduce((v, k) => v + k.z, 0) / q.length + 3, dist: 175, el: 1.05 }) } else stage.look({ x: -8, z: 4, dist: 325, el: 1.12 }) }
  }, [id, path, way, d])
  useEffect(() => { if (stage.form === form.current && stage.now - stage.t0 > stage.dur) paint() }, [d, lit.size])
  const cheer = (k: string) => { const i = CONCEPTS.findIndex(x => x.id === k), p = NODE.get(k)!; paint(new Set([...litSet(), k])); stage.recolor(j => Math.floor(j / 100) === i ? { col: hex(districtCol(CONCEPTS[i].d)), act: ACT.cheer } : undefined); stage.ripple(p.x, p.z) }
  const hits = find ? CONCEPTS.filter(k => k.zh.includes(find) || k.en.toLowerCase().includes(find.toLowerCase())) : []
  const side = !!c || path
  return <main className={'web' + (side ? ' open' : '')}>
    <section className="web-l"><h1>一百个概念</h1><p className="small">每堆一百人，点亮一堆，就多一百人。现在亮了 {lit.size} 堆。</p>
      <ul>{DISTRICTS.map(x => <li key={x.id}><button aria-pressed={d === x.id} onClick={() => { D(d === x.id ? null : x.id); if (id) go('web') }}><i style={{ background: hex(x.col) }} /><b>{x.zh}</b><span>{x.q}</span></button></li>)}</ul>
      <input value={find} onChange={e => F(e.target.value)} placeholder="找一个概念" aria-label="找一个概念" onKeyDown={e => { if (e.key === 'Enter' && hits[0]) { go('web', hits[0].id); F('') } }} />
      {!!hits.length && <div className="hits">{hits.slice(0, 7).map(k => <button key={k.id} onClick={() => { go('web', k.id); F('') }}>{k.zh}</button>)}</div>}
      <a className="txt" href={path ? '#/web' : `#/web/path/${a}/${b}`}>{path ? '回到整张网' : '随便两个概念，连成一段话'}</a></section>
    {hov && !side && <p className="tip"><b>{concept(hov)!.zh}</b>{concept(hov)!.one}</p>}
    {c && <section className="side" key={c.id}><button className="x" onClick={() => go('web')}>看整张网</button><Card c={c} lit={cheer} /></section>}
    {path && <section className="side"><h1>连成一段话</h1><p className="lead">随便挑两个概念，它们之间总有一条路。沿着红线读，就是一段能讲给别人听的话。</p>
      <div className="two">{([[a, setA], [b, setB]] as const).map(([v, f], i) => <select key={i} value={v} aria-label={i ? '终点' : '起点'} onChange={e => { f(e.target.value); go('web', 'path', i ? a : e.target.value, i ? e.target.value : b) }}>{DISTRICTS.map(x => <optgroup key={x.id} label={x.zh}>{CONCEPTS.filter(k => k.d === x.id).map(k => <option key={k.id} value={k.id}>{k.zh}</option>)}</optgroup>)}</select>)}<button className="btn" onClick={() => { const p = () => CONCEPTS[(Math.random() * 100) | 0].id; let x = p(), y = p(); while (chain(x, y).length < 3) { x = p(); y = p() } setA(x); setB(y); go('web', 'path', x, y) }}>换一对</button></div>
      <ol className="way">{way.map((w, i) => <li key={i}><a href={'#/web/' + w.e.from}>{concept(w.e.from)!.zh}</a><span>{w.e.verb}</span><a href={'#/web/' + w.e.to}>{concept(w.e.to)!.zh}</a><p>{concept(w.at)!.one}</p></li>)}</ol></section>}
  </main>
}
export { light }
