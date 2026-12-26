import { useEffect, useRef, useState } from 'react'
import { stage, show, calm, paper } from './scene.ts'
import { REGIMES } from '../content/regimes.ts'
import { get, set, go, useStore, crowd } from './store.ts'
import { note } from './sound.ts'
const STEP = [
  { cam: { x: 63.6, z: 88.5, y: 1.15, dist: 13, az: .35, el: .13, fov: 26 }, t: '这是一个人。', big: '' },
  { cam: { x: 34, z: 44, dist: 215, az: .04, el: 1.02 }, t: '退后一步。他站在一个“人”字里。', big: '人' },
  { cam: { x: 2, z: 42, dist: 300, az: 0, el: 1.08 }, t: '再退一步。一个人跟着另一个人，念“从”。', big: '从' },
  { cam: { x: 0, z: 0, dist: 440, az: 0, el: 1.12 }, t: '三个人就成了“众”。政治从这里开始。', big: '众' },
]
const LOOP = REGIMES.filter(r => r.kind === '政体').map(r => r.id)
export function Home() {
  const s = useStore(), [k, K] = useState(() => get().intro || calm ? 4 : 0), [act, A] = useState<string | null>(null), lock = useRef(0), cur = useRef(k); cur.current = k
  const next = () => { const t = performance.now(); if (t - lock.current < 900) return; lock.current = t; const v = cur.current; if (v >= 4) return; note(v * 2); if (v === 3) set({ intro: true }); K(v + 1) }
  useEffect(() => {
    if (k < 4) { show('zhong', { cam: STEP[k].cam, cut: k === 0, you: k < 2, labels: false }); stage.damp = 1.15; stage.interactive = false; const t = setTimeout(next, k === 0 ? 3600 : 4300); return () => clearTimeout(t) }
    stage.damp = 2.6; A(null); show('zhong', { cam: { x: 0, z: 0, dist: 430, az: 0, el: 1.1 }, shift: 'left', drift: 0 })
  }, [k])
  // 停在首页不动，人群就自己换站法
  useEffect(() => { if (k < 4 || calm) return; let i = Math.floor(Math.random() * LOOP.length), n = 0; const t = setInterval(() => { if (document.hidden) return; if (n++ % 4 === 3) { A(null); show('zhong', { shift: 'left', dur: 4 }) } else { const id = LOOP[i++ % LOOP.length]; A(id); show(id, { shift: 'left', dur: 3.8, drift: .012, labels: false, links: false }) } }, 8200); return () => clearInterval(t) }, [k])
  useEffect(() => { if (k >= 4) return; const w = (e: WheelEvent) => { if (Math.abs(e.deltaY) > 8) next() }, d = (e: KeyboardEvent) => { if ([' ', 'Enter', 'ArrowDown', 'ArrowRight'].includes(e.key)) next(); if (e.key === 'Escape') { set({ intro: true }); K(4) } }; addEventListener('wheel', w, { passive: true }); addEventListener('keydown', d); return () => { removeEventListener('wheel', w); removeEventListener('keydown', d) } }, [k])
  useEffect(() => () => { stage.damp = 2.6 }, [])
  if (k < 4) return <main className="intro" onClick={next}><p key={k}>{STEP[k].t}</p><button className="skip" onClick={e => { e.stopPropagation(); set({ intro: true }); K(4) }}>跳过</button></main>
  const r = act ? REGIMES.find(x => x.id === act)! : null, last = Object.keys(s.films).length, n = crowd(s)
  return <main className="home">
    <div className="home-t"><h1>众</h1><p className="lead">同一个广场，同一万个人。<br />换一种站法，就是换一种政体。</p>
      <div className="acts"><a className="btn" href={last || n ? '#/speak' : '#/film/ep1'}>{last || n ? '接着上次学' : '从第一集开始'}</a><a className="btn ghost" href="#/regimes">先看十五种站法</a></div>
      <p className="small">你也在里面，是那个穿红衣服的。每学会一个概念，就有一百个人转过身来听你讲。　<a className="txt" href="#/credits">数据和素材的来源</a></p></div>
    <button className={'now' + (r ? ' on' : '')} onClick={() => r && go('regimes', r.id)} tabIndex={r ? 0 : -1}>{r && <><b>{r.zh}</b><span>{r.one}</span></>}</button>
  </main>
}
