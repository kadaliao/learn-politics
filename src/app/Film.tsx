import { useEffect, useRef, useState } from 'react'
import { EPISODES, episode, type Choice, type Episode, type Seg } from '../content/episodes.ts'
import { concept } from '../content/concepts.ts'
import { stage, show, shift } from './scene.ts'
import { Reel, Overlay, clockText, type ST } from './reel.ts'
import { get, set, go, useRoute, useStore, light } from './store.ts'
import { Card, Quiz } from './Card.tsx'
import { tick, yes } from './sound.ts'
import { share, shareUrl } from './share.ts'
export function Film() { const r = useRoute(); return r[1] && episode(r[1]) ? <Player key={r[1]} ep={episode(r[1])} at={r[2]} beat={+(r[3] ?? 0)} /> : <Hall /> }
const D: Record<string, number> = {}
function Hall() {
  const s = useStore(), [, R] = useState(0)
  useEffect(() => { show('zhong', { shift: 'none', cam: { x: 0, z: 0, dist: 470, az: 0, el: 1.2 } }); Promise.all(EPISODES.map(e => fetch(`voice/${e.id}.json`).then(r => r.json()).then((t: Record<string, ST>) => { D[e.id] = Object.values(t).reduce((a, b) => a + b.d, 0) }).catch(() => {}))).then(() => R(1)) }, [])
  const row = (L: Episode[]) => <div className="reels">{L.map(e => { const seen = s.films[e.id]?.length ?? 0; return <a key={e.id} href={'#/film/' + e.id} onClick={tick}><img src={`art/cover-${e.id}.webp`} alt="" loading="lazy" /><b>{e.title}</b><span>{e.sub}</span><em>{D[e.id] ? `全部支线 ${clockText(D[e.id])}` : ''}{seen ? `，看过 ${seen} / ${e.segs.length} 段` : ''}</em></a> })}</div>
  const dl = (tail: string) => EPISODES.map((e, i) => <span key={e.id}>{i ? '、' : ''}<a href={`https://github.com/kadaliao/learn-politics/releases/download/films/zhong-${e.id}${tail}.mp4`} target="_blank" rel="noreferrer">第 {e.no} 集</a></span>)
  return <main className="page hall"><h1>放映厅</h1><p className="lead">十四部可以插手的短片。片子会停下来问你怎么选，选哪边，后面就演哪边。暂停时可以拖动画面，换个角度看这一万人。</p>
    <h2>先看懂规矩</h2>{row(EPISODES.slice(0, 6))}
    <h2>选了就有后果</h2><p className="hall-n">这八集会记住你前面选了什么，结局不止一种。</p>{row(EPISODES.slice(6))}
    <h2>带走</h2><p>竖版短片，每条半分钟到一分钟，停在要你选的地方，适合发到朋友圈、视频号这些地方：{dl('-v')}。</p><p>整集的普通视频，每集约 100 MB，可以离线看：{dl('')}。</p></main>
}
const outs = (s: Seg) => s.pick?.outs ?? s.choice?.opts.flatMap(o => o.to ?? []) ?? []
type Mode = 'load' | 'ready' | 'play' | 'pause' | 'ask' | 'end'
function Player({ ep, at, beat }: { ep: Episode; at?: string; beat: number }) {
  const s = useStore(), [mode, M] = useState<Mode>('load'), [seg, G] = useState(ep.segs[0].id), [k, K] = useState(0), [idle, I] = useState(false), [ask, A] = useState<Choice | null>(null), [open, O] = useState<string | null>(null), [err, E] = useState('')
  const host = useRef<HTMLDivElement>(null), R = useRef<{ reel: Reel; a: HTMLAudioElement; bg: HTMLAudioElement; t: number; mode: Mode; hub: string | null; visited: Set<string> } | null>(null), bar = useRef<HTMLDivElement>(null), tm = useRef(0)
  const mo = (m: Mode) => { if (R.current) R.current.mode = m; M(m) }
  const watched = (id: string) => { const f = get().films, l = f[ep.id] ?? []; if (!l.includes(id)) set({ films: { ...f, [ep.id]: [...l, id] }, start: get().start || Date.now() }) }
  const cine = () => { stage.mode = 'cine'; stage.interactive = false; stage.drift = 0; stage.offset = { x: 0, y: 0 }; stage.offsetGoal = { x: 0, y: 0 } }
  const fade = (v: number) => { const x = R.current; if (!x) return; clearInterval(tm.current); if (v > 0 && get().sound) x.bg.play().catch(() => {}); tm.current = window.setInterval(() => { const d = v - x.bg.volume; x.bg.volume = Math.max(0, Math.min(1, x.bg.volume + d * .12)); if (Math.abs(d) < .01) { clearInterval(tm.current); if (!v) x.bg.pause() } }, 40) }
  const play = async () => { const x = R.current!; x.a.playbackRate = get().rate; try { await x.a.play(); if (stage.mode === 'live') x.reel.resumeFrom(stage.cam); cine(); mo('play'); O(null); fade(.38) } catch (e) { if ((e as Error).name === 'NotAllowedError') mo('ready'); else { E('这一段声音没有加载成功，刷新页面再试。') } } }
  const pause = () => { const x = R.current!; x.a.pause(); stage.mode = 'live'; stage.look({ ...stage.cam }); stage.interactive = true; mo('pause'); fade(0) }
  // 放着这一段，先把后面可能走到的几段配音取回来，选完就能接上，不用等网络
  const clips = useRef<Record<string, string>>({}), ahead = (id: string) => { const g = ep.segs.find(x => x.id === id)!, hub = R.current?.hub; for (const n of [...outs(g), g.next, hub && ep.segs.find(x => x.id === hub)?.next]) if (n && !(n in clips.current)) { clips.current[n] = ''; fetch(`voice/${ep.id}-${n}.m4a`).then(q => q.ok ? q.blob() : Promise.reject()).then(b => { clips.current[n] = URL.createObjectURL(b) }).catch(() => { delete clips.current[n] }) } }
  useEffect(() => () => { for (const u of Object.values(clips.current)) if (u) URL.revokeObjectURL(u) }, [])
  const start = async (id: string, t = 0, auto = true, fresh = false) => {
    const x = R.current!; G(id); A(null); O(null); x.reel.enter(id, fresh ? null : x.reel.cur); x.a.src = clips.current[id] || `voice/${ep.id}-${id}.m4a`; x.t = t; x.a.addEventListener('canplaythrough', () => { if (R.current === x && x.reel.cur?.seg.id === id) ahead(id) }, { once: true }); x.reel.ui.warm(x.reel.cur!)
    if (t) await new Promise<void>(r => { x.a.addEventListener('loadedmetadata', () => { x.a.currentTime = t; r() }, { once: true }); x.a.addEventListener('error', () => r(), { once: true }) })
    if (auto) await play()
  }
  const done = () => { const x = R.current!, c = x.reel.cur!.seg; x.visited.add(c.id); watched(c.id)
    if (c.choice) { x.hub = c.choice.hub ? c.id : null; A(c.choice); mo('ask'); return } if (x.hub && !c.next) { A(x.reel.seg(x.hub).choice!); mo('ask'); return } if (c.pick) { start(c.pick.by(x.reel.flags)); return } if (c.next) { start(c.next); return } mo('end'); fade(0); yes() }
  const jump = (id: string, t = 0) => { const x = R.current!, hub = ep.segs.find(y => y.choice?.hub && y.choice.opts.some(o => o.to === id)); x.hub = hub?.id ?? null; x.reel.rewind(id); start(id, t, true, true) }
  useEffect(() => {
    let dead = false; const ui = new Overlay(host.current!), a = new Audio(), bg = new Audio(`music/${ep.id}.m4a`); bg.loop = true; bg.volume = 0; ui.onCard = id => { pause(); O(id) }
    fetch(`voice/${ep.id}.json`).then(r => r.json()).then(async (tl: Record<string, ST>) => {
      if (dead) return; const reel = new Reel(ep.id, tl, ui), x = R.current = { reel, a, bg, t: 0, mode: "load" as Mode, hub: null as string | null, visited: new Set<string>() }; ui.subs = get().subs
      const id = at && tl[at] ? at : ep.segs[0].id, t0 = at && tl[at] ? tl[at].beats[Math.min(beat, tl[at].beats.length - 1)]?.t ?? 0 : 0, hub = ep.segs.find(y => y.choice?.hub && y.choice.opts.some(o => o.to === id)); x.hub = hub?.id ?? null
      stage.onFrame = dt => { if (stage.mode !== 'cine') { if (x.mode === 'pause') return; return } stage.clock += dt
        if (x.mode === 'play') { const r = a.playbackRate; x.t += dt * r; if (Math.abs(x.t - a.currentTime) > .14) x.t = a.currentTime; if (a.ended || x.t >= tl[reel.cur!.seg.id].d - .02) { x.t = tl[reel.cur!.seg.id].d; done() } } else if (x.mode === 'ask' || x.mode === 'end') x.t += dt
        reel.apply(x.t, dt); if (bar.current) bar.current.style.setProperty('--p', String(Math.min(1, x.t / tl[reel.cur!.seg.id].d))) }
      reel.rewind(id); cine(); await start(id, t0, true, true); K(1)
    }).catch(() => E('影片的时间表没有加载成功，刷新页面再试。'))
    return () => { dead = true; clearInterval(tm.current); a.pause(); a.removeAttribute('src'); bg.pause(); ui.el.remove(); stage.onFrame = undefined; stage.mode = 'live'; stage.interactive = true; stage.auto = true; stage.form = stage.form; stage.look({ ...stage.cam }); stage.now = Math.max(stage.now, 0) }
  }, [])
  useEffect(() => { let t = 0; const w = () => { I(false); clearTimeout(t); t = window.setTimeout(() => I(true), 2600) }; w(); addEventListener('pointermove', w); addEventListener('keydown', w); return () => { clearTimeout(t); removeEventListener('pointermove', w); removeEventListener('keydown', w) } }, [])
  useEffect(() => { const f = (e: KeyboardEvent) => { const x = R.current; if (!x || (e.target as HTMLElement).closest('input,select')) return; if (e.key === ' ') { e.preventDefault(); x.mode === 'play' ? pause() : x.mode === 'pause' || x.mode === 'ready' ? play() : 0 } if (e.key === 'Escape') go('film'); if (['ArrowLeft', 'ArrowRight'].includes(e.key) && x.mode === 'play') { x.a.currentTime = x.t = Math.max(0, x.t + (e.key === 'ArrowLeft' ? -5 : 5)) } if (/^[1-9]$/.test(e.key) && x.mode === 'ask') document.querySelectorAll<HTMLButtonElement>('.ask-o button')[+e.key - 1]?.click() }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) }, [])
  useEffect(() => { if (R.current) { R.current.reel.ui.subs = s.subs; R.current.a.playbackRate = s.rate; R.current.a.muted = !s.sound; if (!s.sound) R.current.bg.pause(); else if (R.current.mode === 'play') fade(.38) } }, [s.subs, s.rate, s.sound, k])
  useEffect(() => { shift(open ? 'right' : 'none') }, [open])
  const pick = (o: Choice['opts'][number], i: number) => { tick(); if (o.href) { location.hash = o.href; return } if (ask?.right !== undefined && i === ask.right) yes(); if (ask) R.current!.reel.choose(ask, i); start(o.to!) }
  // 片子的结构图：主线从左到右，岔路上下叠放
  const cols: string[][] = []; for (const g of ep.segs) { const from = ep.segs.find(x => outs(x).length > 1 && outs(x).includes(g.id)); if (from && cols.at(-1)?.some(id => outs(from).includes(id))) cols.at(-1)!.push(g.id); else cols.push([g.id]) }
  const tl = R.current?.reel.tl, V = R.current?.visited ?? new Set<string>(), nx = EPISODES[ep.no], T = (id: string) => { const g = ep.segs.find(x => x.id === id)!; return g.title ?? ep.segs.flatMap(x => x.choice?.opts ?? []).find(o => o.to === id)?.t ?? '' }
  return <main className={`film m-${mode}` + (idle && mode === 'play' ? ' idle' : '')}>
    <div ref={host} className="reel-host" onClick={() => mode === 'play' ? pause() : 0} />
    <div className="film-top"><a className="x" href="#/film">回放映厅</a><b>{ep.title}</b><Share ep={ep} cls="x" /></div>
    {err && <p className="film-err">{err}</p>}
    {mode === 'ready' && <button className="film-go" onClick={() => { play() }}><img src={`art/cover-${ep.id}.webp`} alt="" /><b>{ep.title}</b><span>点一下开始放映</span></button>}
    {mode === 'pause' && !open && <button className="film-hint" onClick={play}>停住了。拖动画面可以换个角度看，点这里继续。</button>}
    {mode === 'ask' && ask && <div className="ask"><h2>{ask.ask}</h2><div className="ask-o">{ask.opts.map((o, i) => <button key={i} className={o.to && V.has(o.to) ? 'was' : ''} onClick={() => pick(o, i)}><b>{o.t}</b>{o.to && V.has(o.to) && <span>看过了</span>}</button>)}{ask.hub && (() => { const h = ep.segs.find(x => x.choice === ask)!; return ask.opts.some(o => V.has(o.to!)) && <button className="on" onClick={() => { R.current!.hub = null; start(h.next!) }}><b>{ask.opts.every(o => V.has(o.to!)) ? '接着往下看' : '够了，往下看'}</b></button> })()}</div></div>}
    {mode === 'end' && <End ep={ep} next={nx} again={() => jump(ep.segs[0].id)} />}
    {open && concept(open) && <section className="side"><button className="x" onClick={() => play()}>收起，接着放</button><Card c={concept(open)!} /></section>}
    <div className="deck" ref={bar}><button className="pp" aria-label={mode === 'play' ? '暂停' : '播放'} onClick={() => mode === 'play' ? pause() : mode === 'pause' || mode === 'ready' ? play() : 0}><svg viewBox="0 0 24 24" fill="currentColor">{mode === 'play' ? <path d="M5 4h5v16H5zM14 4h5v16h-5z" /> : <path d="M6 3l15 9-15 9z" />}</svg></button>
      <div className="map">{cols.map((c, i) => <div key={i} className="mc" style={{ flex: tl ? Math.max(9, ...c.map(x => tl[x].d)) : 1 }}>{c.map(id => <button key={id} className={(id === seg ? 'cur' : '') + (V.has(id) ? ' was' : '')} onClick={e => { const b = e.currentTarget.getBoundingClientRect(); jump(id, id === seg && tl ? (e.clientX - b.left) / b.width * tl[id].d : 0) }}><i /><span>{T(id)}</span></button>)}</div>)}</div>
      <button onClick={() => set({ rate: s.rate === 1 ? 1.25 : s.rate === 1.25 ? 1.5 : 1 })} aria-label="播放速度">{s.rate}×</button><button aria-pressed={s.subs} onClick={() => set({ subs: !s.subs })}>{s.subs ? '字幕开' : '字幕关'}</button><button onClick={() => set({ sound: !s.sound })}>{s.sound ? '有声' : '静音'}</button></div>
  </main>
}
/** 复制或唤起系统分享，按完在原地说结果 */
function Share({ ep, cls }: { ep: Episode; cls: string }) { const [m, M] = useState(''); return <button className={cls} onClick={async () => { const r = await share(shareUrl(ep.id), `${ep.title}｜众`); M(r === 'copied' ? '链接已复制' : r === 'failed' ? '没有复制成功，请从地址栏复制' : ''); setTimeout(() => M(''), 2600) }}>{m || '分享这一集'}</button> }
function End({ ep, next, again }: { ep: Episode; next?: Episode; again: () => void }) {
  const [i, I] = useState(-1), [ok, K] = useState(0), L = ep.lit, c = i >= 0 && i < L.length ? concept(L[i]) : null, Z = ep.segs.flatMap(s => s.pick?.outs ?? []), seen = Z.filter(z => get().films[ep.id]?.includes(z)).length
  return <div className="end"><h1>{i >= L.length ? `点亮了 ${ok} 个概念` : ep.title}</h1>
    {i < 0 && <><p className="lead">刚才讲到了{L.map(x => `“${concept(x)!.zh}”`).join('、')}。答对一题，就有一百个人转过身来听你讲。</p>{Z.length > 0 && <p>{seen < Z.length ? `这一集有${'零一两三四'[Z.length]}种结局，你看过${'零一两三四'[seen]}种。换个选法，后面演的就不一样。` : `${'零一两三四'[Z.length]}种结局，你都看过了。`}</p>}<div className="acts"><button className="btn" onClick={() => { I(0); tick() }}>考我 {L.length} 题</button><button className="btn ghost" onClick={again}>再看一遍</button><Share ep={ep} cls="btn ghost" />{next && <a className="btn ghost" href={'#/film/' + next.id}>下一集：{next.title}</a>}</div></>}
    {c && <Quiz key={c.id} c={c} done={r => { light(c.id, r); if (r) { K(ok + 1) } I(i + 1) }} />}
    {i >= L.length && <><p className="lead">{ok === L.length ? '全对。' : '没答对的，明天会再来找你。'}现在有 {(Object.keys(get().lit).length * 100).toLocaleString()} 个人在听你讲。</p><div className="acts">{next ? <a className="btn" href={'#/film/' + next.id}>下一集：{next.title}</a> : <a className="btn" href="#/play">去演练</a>}<a className="btn ghost" href="#/speak">练习讲给别人听</a><a className="btn ghost" href={'#/web/' + L[0]}>在概念网里看它们</a></div></>}
  </div>
}
