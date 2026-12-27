import { useEffect, useMemo, useRef, useState } from 'react'
import { Form, S, ACT, N, mixc, rng } from '../stage/form.ts'
import { stage, show, calm } from './scene.ts'
import { useStore, useRoute, get, set, litSet, due, light } from './store.ts'
import { CONCEPTS, concept } from '../content/concepts.ts'
import { districtCol } from '../content/web.ts'
import { ROUTE } from '../content/route.ts'
import { span } from '../content/asof.ts'
import { EVENTS, Quiz } from './Card.tsx'
import { tick, yes } from './sound.ts'
const G = '#1c4a3b'
/** 你站在中间。学会的越多，转过身来听的人越多 */
function audience(lit: string[]) {
  const f = new Form('audience', G, { dist: 205, el: .82, z: 6 }), p = S.rows(N - 1, 0, 0, 9, 1.18, 1.06, 0, Math.PI * 2, true, undefined, .25), n = lit.length * 100, r = rng(4)
  f.cyl(0, 0, 3.2, 2.4, 'ochre').add('you', [[0, 0, .2, 2.4]], { col: 'red', scale: 1.9, you: true })
  for (let i = 0; i < p.length; i++) { const on = i < n, c = on ? districtCol(concept(lit[Math.floor(r() * lit.length)])!.d) : mixc(G, '#0c1f19', .55); f.add(on ? 'near' : 'far', [on ? p[i] : [p[i][0], p[i][1], (p[i][2] ?? 0) + Math.PI]], { col: c }) }
  if (n) f.ring(0, 0, 9 + (Math.hypot(p[Math.min(n, p.length) - 1][0], p[Math.min(n, p.length) - 1][1]) - 9) + 1.3, .5, 'ochre', .85)
  return f
}
const seedDay = () => { const d = new Date(); return d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate() }
export function Speak() {
  const r = useRoute(), s = useStore(), L = useMemo(() => [...litSet(s)], [Object.keys(s.lit).length]), n = L.length * 100, d = due(s), say = r[1] === 'say' ? concept(r[2]) : null, ev = r[1] === 'ev' ? EVENTS.find(e => e.id === r[2]) : null, rev = r[1] === 'review'
  useEffect(() => { show(audience(L), { shift: 'right', drift: .01, you: true }); return () => { stage.youLabel = false } }, [L.length])
  const step = ROUTE.findIndex(x => x.c.some(c => !s.lit[c])), day = ROUTE[step], rnd = rng(seedDay()), pool = L.length >= 6 ? L : CONCEPTS.map(c => c.id), three = useMemo(() => { const a: string[] = []; while (a.length < 3) { const x = pool[(rnd() * pool.length) | 0]; if (!a.includes(x)) a.push(x) } return a }, [L.length > 5]), [wipe, W] = useState(false)
  return <main><section className="side" key={r.join('/')}>
    {say || ev ? <Practice key={r[2]} id={say ? say.id : ev!.id} ask={say ? `没学过政治的朋友问你：${say.zh}是什么？` : `饭桌上有人问：“${ev!.title}”，这事怎么看？`} ref3={say ? [['先给一个画面', say.say], ['再说一个道理', say.one], ['别踩这个坑', say.trap]] : [['先说发生了什么', ev!.what], ['再说背后的道理', ev!.lens], ['留一句各方的说法', ev!.sides[0]]]} next={three.find(x => x !== say?.id) ?? 'power'} />
      : rev ? <Review ids={d} />
      : <><h1>{n ? `${n.toLocaleString()} 人` : '还没有人听'}</h1><p className="lead">{!n ? '你站在一万人中间，他们都背对着你。点亮一个概念，就有一百个人转过身来。' : n < 3000 ? '转过身来听你讲了。你已经是一个“人”。' : n < 10000 ? '转过身来听你讲了。有人开始跟着你，成了“从”。' : '全都转过来了。这就是“众”。'}</p>
        <div className="acts">{!!d.length && <a className="btn" href="#/speak/review">复习 {d.length} 个</a>}{day && <a className={'btn' + (d.length ? ' ghost' : '')} href={day.go && !day.c.some(c => s.lit[c]) ? day.go[0][1] : '#/web/' + day.c.find(c => !s.lit[c])}>第 {step + 1} 天：{day.t}</a>}</div>
        <h2>今天能讲给别人听的三句</h2><ul className="says">{three.map(k => <li key={k}><a href={'#/speak/say/' + k}><q>{concept(k)!.say}</q><span>{concept(k)!.zh}{s.said[k] ? `，讲过 ${s.said[k]} 次` : '，练一遍'}</span></a></li>)}</ul>
        <h2>二十一天</h2><ol className="route">{ROUTE.map((x, i) => { const k = x.c.filter(c => s.lit[c]).length; return <li key={i} className={k === x.c.length ? 'done' : i === step ? 'cur' : ''}><span className="d">{i + 1}</span><div><b>{x.t}</b><p>{x.go?.map(g => <a key={g[1]} className="txt" href={g[1]}>{g[0]}</a>)}{x.c.map(c => <a key={c} className={s.lit[c] ? 'lit' : ''} href={'#/web/' + c}>{concept(c)!.zh}</a>)}</p></div></li> })}</ol>
        <h2>讲一件 {span(EVENTS.slice(0, 5))} 年的事</h2><ul className="evs">{EVENTS.slice(0, 5).map(e => <li key={e.id}><a href={'#/speak/ev/' + e.id}><b>{e.title}</b><span>{s.said[e.id] ? `讲过 ${s.said[e.id]} 次` : '用一分钟讲清楚'}</span></a></li>)}</ul>
        <p className="small">进度存在这台电脑的浏览器里，没有上传到任何地方。{wipe ? <>确定全部清空？<button className="txt" onClick={() => { set({ lit: {}, seen: [], films: {}, done: {}, said: {}, start: 0 }); W(false) }}>清空</button>　<button className="txt" onClick={() => W(false)}>留着</button></> : <button className="txt" onClick={() => W(true)}>清空进度</button>}　<a className="txt" href="#/credits">数据和素材的来源</a></p></>}
  </section></main>
}
function Review({ ids }: { ids: string[] }) {
  const [q] = useState(ids), [i, I] = useState(0), [ok, K] = useState(0), c = q[i] ? concept(q[i]) : null
  return <><a className="x" href="#/speak">回去</a><h1>复习</h1>{c ? <><p className="small">还有 {q.length - i} 个。答对的，隔更久再来；答错的，明天再见。</p><Quiz key={c.id} c={c} done={r => { light(c.id, r); if (r) K(ok + 1); I(i + 1) }} /></> : <><p className="lead">{q.length ? `${q.length} 个里答对了 ${ok} 个。` : '今天没有要复习的。'}</p><div className="acts"><a className="btn" href="#/speak">好</a></div></>}</>
}
function Practice({ id, ask, ref3, next }: { id: string; ask: string; ref3: [string, string][]; next: string }) {
  const [st, T] = useState<'idle' | 'on' | 'done'>('idle'), [t, C] = useState(0), [url, U] = useState(''), [msg, E] = useState(''), rec = useRef<MediaRecorder | null>(null), stop = useRef<() => void>(() => {}), LEN = 60
  useEffect(() => () => { stop.current(); if (url) URL.revokeObjectURL(url) }, [])
  const wave = (v: number) => { if (v > .035) stage.ripple(0, 0) }
  const begin = async () => {
    T('on'); C(0); E(''); const t0 = performance.now(); let ms: MediaStream | null = null, cx: AudioContext | null = null, an: AnalyserNode | null = null, last = 0, fin = false; const buf = new Float32Array(1024)
    try { ms = await navigator.mediaDevices.getUserMedia({ audio: true }); cx = new AudioContext(); an = cx.createAnalyser(); an.fftSize = 1024; cx.createMediaStreamSource(ms).connect(an); const R = rec.current = new MediaRecorder(ms), parts: Blob[] = []; R.ondataavailable = e => parts.push(e.data); R.onstop = () => U(URL.createObjectURL(new Blob(parts, { type: R.mimeType }))); R.start() } catch { E('没有拿到麦克风，这次不录音。对着屏幕讲，一样算数。') }
    const iv = window.setInterval(() => { const s = (performance.now() - t0) / 1000; C(s); if (an) { an.getFloatTimeDomainData(buf); let q = 0; for (const x of buf) q += x * x; if (performance.now() - last > 1100) { const v = Math.sqrt(q / buf.length); if (v > .035) { wave(v); last = performance.now() } } } if (s >= LEN) end() }, 100)
    const end = () => { if (fin) return; fin = true; clearInterval(iv); if (rec.current?.state === 'recording') rec.current.stop(); ms?.getTracks().forEach(x => x.stop()); cx?.close(); T('done') }; stop.current = end
  }
  const good = () => { set({ said: { ...get().said, [id]: (get().said[id] ?? 0) + 1 }, start: get().start || Date.now() }); yes(); const f = stage.form!; if (!calm) stage.recolor(i => f.groups[f.group[i]] === 'near' ? { act: ACT.cheer } : undefined); stage.ripple(0, 0); setTimeout(() => { location.hash = '#/speak' }, 2600) }
  return <><a className="x" href="#/speak">回去</a><h1>开口</h1><p className="lead">{ask}</p>
    {st === 'idle' && <><p>别背定义。先给一个画面，再说一个道理，最后提醒一个坑。一分钟讲完。你开口的时候，广场上会有回声。</p><div className="acts"><button className="btn" onClick={() => { tick(); begin() }}>开始讲</button><button className="btn ghost" onClick={() => T('done')}>先看怎么讲</button></div><p className="small">录音只留在这个页面里，离开就没了。</p></>}
    {st === 'on' && <><p className="count">{Math.max(0, Math.ceil(LEN - t))}</p><p>{t < 15 ? '先给一个画面。' : t < 38 ? '再说背后的道理。' : '提醒一个常见的坑，收尾。'}</p>{msg && <p className="small">{msg}</p>}<div className="acts"><button className="btn" onClick={() => stop.current()}>讲完了</button></div></>}
    {st === 'done' && <>{url && <audio controls src={url} style={{ width: '100%' }} />}{ref3.map(([h, x]) => <div key={h}><h2>{h}</h2><p>{x}</p></div>)}<div className="acts"><button className="btn" onClick={good}>讲顺了</button><button className="btn ghost" onClick={() => { T('idle'); U('') }}>再讲一遍</button><a className="btn ghost" href={'#/speak/say/' + next}>换一个</a></div></>}</>
}

