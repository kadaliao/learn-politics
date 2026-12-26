import { useEffect, useMemo, useRef, useState } from 'react'
import { stage, show } from "./scene.ts"
import { useRoute, useStore, set, get } from './store.ts'
import { tick, yes, no, note } from './sound.ts'
import { FORMS, glyphPts } from '../content/forms.ts'
import { Form, ACT, N, hex } from '../stage/form.ts'
import { REGIMES, regime } from '../content/regimes.ts'
import { concept } from '../content/concepts.ts'
import { ballotForm, districtForm, judge, tally, PRESET, CELL, isRed, type Rule } from '../content/ballot.ts'
import { CASES, CLAUSES, CRISIS, CRISIS_END, CRISIS_REG, VEIL } from '../content/play.ts'
import { COUNTRIES, ROW, rowAt, who, share, worldForm } from '../content/world.ts'
const GAMES: [string, string, string, string][] = [['ballot', '选票实验室', '一张票都不改，只改数法，看赢家怎么换人。再亲手划一次选区。', 'ballot'], ['constitution', '立宪工坊', '替这一万人写一部宪法。六条写完，看看你造出来的是什么。', 'constitution-kit'], ['crisis', '危机七日', '大水漫城，你有七天。同一个念头，换个制度就走不通。', 'crisis'], ['veil', '无知之幕', '先定规矩，再抽签决定你出生在哪里。', 'veil'], ['detective', '政体侦探', '十四张没写国名的便条，猜猜是哪一种站法。', 'detective']]
const finish = (k: string, v: number) => set({ done: { ...get().done, [k]: Math.max(get().done[k] ?? 0, v) }, start: get().start || Date.now() })
export function Play() { const r = useRoute(), G = ({ ballot: Ballot, constitution: Constitution, crisis: Crisis, veil: Veil, detective: Detective } as Record<string, () => React.ReactNode>)[r[1]]; return G ? <G /> : <Index /> }
function Index() {
  const s = useStore(); useEffect(() => { show('zhong', { cam: { x: 0, z: 0, dist: 470, az: 0, el: 1.2 } }) }, [])
  return <main className="page"><h1>演练</h1><p className="lead">看懂和做过是两回事。这五样东西都拿那一万个人当场试。</p><div className="games">{GAMES.map(([id, t, d, a]) => <a key={id} href={'#/play/' + id} onClick={tick}><img src={`art/${a}.webp`} alt="" /><b>{t}</b><span>{d}</span>{s.done[id] !== undefined && <em>{id === 'detective' ? `最高 ${s.done[id]} 分` : '做过了'}</em>}</a>)}</div></main>
}
const Back = () => <a className="x" href="#/play">全部演练</a>
const Go = ({ id }: { id: string }) => concept(id) ? <a className="txt" href={'#/web/' + id}>{concept(id)!.zh}</a> : null
// ---------- 选票实验室 ----------
function Ballot() {
  const r = useRoute(), cut = r[2] === 'districts'
  return <main><section className="side"><Back /><div className="tabs2"><a href="#/play/ballot" aria-current={!cut ? 'page' : undefined}>换数法</a><a href="#/play/ballot/districts" aria-current={cut ? 'page' : undefined}>划选区</a></div>{cut ? <Cut /> : <Count />}</section></main>
}
const RULES: [Rule, string, string][] = [['raw', '先不数', ''], ['plural', '谁最多谁赢', 'plurality'], ['runoff', '必须过半', 'two-round'], ['seats', '按比例分席位', 'proportional']]
function Count() {
  const [v, V] = useState([4000, 3500, 2500]), [rule, R] = useState<Rule>('raw'), [split, P] = useState(.8), t = useRef(0), first = useRef(true)
  useEffect(() => { clearTimeout(t.current); t.current = window.setTimeout(() => { show(ballotForm(v, rule, split), { shift: 'right', dur: 2.6 }); first.current = false }, first.current ? 0 : 260); return () => clearTimeout(t.current) }, [v, rule, split])
  const slide = (i: number, x: number) => { const o = [0, 1, 2].filter(k => k !== i), rest = 10000 - x, a = v[o[0]] + v[o[1]], n = [...v]; n[i] = x; n[o[0]] = a ? Math.round(rest * v[o[0]] / a / 100) * 100 : Math.round(rest / 200) * 100; n[o[1]] = rest - n[o[0]]; V(n) }, T = rule !== 'raw' ? tally(v, rule, split) : null
  const wins = (['plural', 'runoff', 'seats'] as Rule[]).map(k => tally(v, k, split))
  useEffect(() => { if (rule !== 'raw') finish('ballot', 1) }, [rule])
  return <><h1>同一堆票</h1><p className="lead">先定三个党各有多少人，再换数法。人不变，票不变，赢家会变。</p>
    <div className="sl">{(['红', '蓝', '黄'] as const).map((z, i) => <label key={z}><b style={{ color: ['var(--red)', '#123f7c', '#a87400'][i] }}>{z}</b><input type="range" min={0} max={10000} step={100} value={v[i]} onChange={e => slide(i, +e.target.value)} style={{ accentColor: ['#d3301f', '#123f7c', '#d99a10'][i] }} /><span>{v[i].toLocaleString()}</span></label>)}
      <label><b>黄的第二选择</b><input type="range" min={0} max={100} step={5} value={split * 100} onChange={e => P(+e.target.value / 100)} style={{ accentColor: '#17181c' }} /><span>{Math.round(split * 100)}% 投蓝</span></label></div>
    <div className="seg" role="group" aria-label="数法">{RULES.map(([k, z]) => <button key={k} aria-pressed={rule === k} onClick={() => { R(k); note(RULES.findIndex(x => x[0] === k) * 2) }}>{z}</button>)}</div>
    {T ? <><p className="res">{T.say}</p><p>{T.note}</p><p className="small">这条规则叫<Go id={RULES.find(x => x[0] === rule)![2]} />。</p></> : <p>挑一种数法。</p>}
    <blockquote>{new Set(wins.map(w => w.win)).size === 3 ? '现在这堆票，三种数法给出三种结果。民意没有变，变的是问法。' : new Set(wins.map(w => w.win)).size === 1 ? '现在三种数法结果一样。试着把领先者压到四成上下，看看什么时候开始不一样。' : '三种数法里已经有人不同意了。再拖一拖，能让三种结果全都不一样。'}</blockquote></>
}
function Cut() {
  const ref = useRef({ d: [...PRESET.fair[1]] }), [, U] = useState(0), [br, B] = useState(0), F = useRef<Form | null>(null), brush = useRef(0), [pk, K] = useState<string | null>('fair'), J = judge(ref.current.d), all = J.every(x => x.ok), red = J.filter(x => x.red > x.blue).length, blue = J.filter(x => x.blue > x.red).length
  brush.current = br
  const mark = () => { const f = F.current!; f.labels = judge(ref.current.d).map((x, i) => ({ id: 'd' + i, text: !x.n ? '' : x.red === x.blue ? '平局' : x.red > x.blue ? `红胜 ${x.red}:${x.blue}` : `蓝胜 ${x.blue}:${x.red}`, x: x.x, z: x.z, y: 3, kind: 'small' as const })).filter(l => l.text); if (stage.form === f) { stage.refreshLabels(); stage.redrawDecal() } }
  const apply = (k: string) => { ref.current.d = [...PRESET[k][1]]; K(k); mark(); U(x => x + 1); tick() }
  useEffect(() => { F.current = districtForm(ref.current); mark(); show(F.current, { shift: 'right' }); stage.onPick = (_, x, z) => { const c = Math.round(x / CELL + 4.5), r = Math.round(z / CELL + 2); if (c < 0 || c > 9 || r < 0 || r > 4) return; ref.current.d[r * 10 + c] = brush.current; K(null); mark(); U(v => v + 1); tick() }; return () => { stage.onPick = undefined } }, [])
  useEffect(() => { if (all && !pk) { finish('ballot', 1); yes() } }, [all, pk])
  return <><h1>划选区</h1><p className="lead">五十个街区，每区两百人。红占四成，蓝占六成。分成五个选区，每区十个街区，要连成一片。</p>
    <div className="seg">{Object.entries(PRESET).map(([k, p]) => <button key={k} aria-pressed={pk === k} onClick={() => apply(k)}>{p[0]}</button>)}</div>
    <p className="res">红 {red} 席，蓝 {blue} 席{all ? '' : '（还没划完）'}</p><p>{pk ? PRESET[pk][2] : all ? red > 2 ? '你用四成的票拿下了多数席位。画线的人先选了选民，选民才去投票。' : red === 2 ? '席位和选票比例一致。这是一种选择，不会自动发生。' : '红的票几乎全浪费了。' : J.map((x, i) => x.n !== 10 ? `第 ${i + 1} 区有 ${x.n} 个街区` : x.whole ? '' : `第 ${i + 1} 区断成了两块`).filter(Boolean).slice(0, 3).join('，') + '。'}</p>
    <h2>自己来划</h2><p>选一支笔，点广场上的街区，或者点下面的小图。</p><div className="seg pens">{[0, 1, 2, 3, 4].map(i => <button key={i} aria-pressed={br === i} onClick={() => B(i)}>第 {i + 1} 区 <span>{J[i].n}/10</span></button>)}</div>
    <div className="mini">{ref.current.d.map((d, i) => <button key={i} aria-label={`第 ${i + 1} 个街区，属于第 ${d + 1} 区`} style={{ background: isRed(i) ? 'var(--red)' : '#123f7c' }} onClick={() => { ref.current.d[i] = br; K(null); mark(); U(x => x + 1) }}>{d + 1}</button>)}</div>
    <p className="small">这种手艺叫<Go id="gerrymandering" />。1812 年麻省州长格里签了一张形状像蝾螈的选区图，名字就这么来的。</p></>
}
// ---------- 立宪工坊 ----------
function Constitution() {
  const [a, A] = useState<number[]>([]), i = a.length, end = i >= CLAUSES.length
  const rank = useMemo(() => { const s: Record<string, number> = {}; a.forEach((o, q) => { for (const [k, v] of Object.entries(CLAUSES[q].opts[o].v)) s[k] = (s[k] ?? 0) + v }); return Object.entries(s).filter(([k]) => regime(k)?.kind === '政体').sort((x, y) => y[1] - x[1]) }, [a]), top = rank[0] ? regime(rank[0][0])! : null, two = rank[1] ? regime(rank[1][0]) : null
  useEffect(() => { show(top ? top.id : 'nature', { shift: 'right', dur: 3, labels: end, links: end }) }, [top?.id ?? '', end])
  useEffect(() => { if (end) { finish('constitution', 1); yes() } }, [end])
  const clash = end && a[1] === 0 && a[0] === 1 ? '你把最高权力给了一个民选的人，又让议会随时可以赶走他。两张选票会打架，这正是半总统制和总统制吵了几十年的地方。' : end && a[5] === 3 ? '前五条写得再好，军队自己拿主意，这部宪法就只在它同意的时候有效。' : end && a[3] === 0 && a[1] === 3 ? '人人可以参选，可没写怎么让当选的人走。第一次选举，也许就是最后一次。' : ''
  const like = top ? COUNTRIES.filter(c => c.reg === top.id).sort((x, y) => y.pop - x.pop).slice(0, 4) : []
  return <main><section className="side"><Back />{!end ? <><h1>第 {i + 1} 条</h1><p className="lead">{CLAUSES[i].q}</p><p className="small">{CLAUSES[i].hint}</p><div className="opts">{CLAUSES[i].opts.map((o, k) => <button key={k} onClick={() => { A([...a, k]); note(i + k) }}><b>{o.t}</b><span>{o.w}</span></button>)}</div>{!!i && <><h2>已经写下的</h2><ol className="law">{a.map((o, q) => <li key={q}><button onClick={() => A(a.slice(0, q))}>{CLAUSES[q].opts[o].t}<span>改</span></button></li>)}</ol></>}{top && <p className="small">写到这里，人群最像{top.zh}。</p>}</>
    : <><h1>{top!.zh}</h1><p className="lead">你写的六条合在一起，最接近它。{two && rank[1][1] >= rank[0][1] - 2 ? `也有几分像${two.zh}。` : ''}</p>{clash && <blockquote>{clash}</blockquote>}<h2>它会死在哪里</h2><p>{top!.weak}</p><h2>你会不会想住进去</h2><p>{top!.you}</p>{!!like.length && <><h2>已经有人这样站了</h2><p>{like.map((c, k) => <span key={c.iso}>{k ? '、' : ''}<a className="txt" href={'#/world/' + c.iso}>{c.zh}</a></span>)}。</p></>}
      <h2>你的六条</h2><ol className="law">{a.map((o, q) => <li key={q}><button onClick={() => A(a.slice(0, q))}>{CLAUSES[q].opts[o].t}<span>从这条改起</span></button></li>)}</ol><div className="acts"><button className="btn" onClick={() => A([])}>推倒重写</button><a className="btn ghost" href={'#/regimes/' + top!.id}>细看{top!.zh}</a><a className="btn ghost" href="#/play/veil">抽签看看你会是谁</a></div></>}</section></main>
}
// ---------- 危机七日 ----------
const clamp = (v: number) => Math.max(0, Math.min(100, v)), START = { trust: 55, order: 55, power: 60 }
const run = (reg: string, picks: number[]) => picks.reduce((s, p, d) => { const m = CRISIS[d].moves[p].r[reg]; return { trust: clamp(s.trust + m[1] * 1.3), order: clamp(s.order + m[2] * 1.3), power: clamp(s.power + m[3] * 1.3) } }, START)
const Meter = ({ t, v }: { t: string; v: number }) => <div className="meter"><span>{t}</span><div role="img" aria-label={`${t} ${Math.round(v)}`}>{Array.from({ length: 10 }, (_, i) => <i key={i} className={v >= i * 10 + 5 ? 'on' : ''} />)}</div></div>
function Crisis() {
  const r = useRoute(), reg = CRISIS_REG.find(x => x[0] === r[2]), [p, P] = useState<number[]>([]), [show1, S] = useState<number | null>(null), day = CRISIS[p.length], v = reg ? run(reg[0], show1 === null ? p : [...p, show1]) : START, end = reg && !day
  useEffect(() => { P([]); S(null); show(reg ? reg[0] : 'nature', { shift: 'right', dur: 3.4, links: false }) }, [r[2]])
  useEffect(() => { if (!reg || (!p.length && show1 === null)) return; const f = stage.form!; if (stage.now - stage.t0 < stage.dur) return; const an = v.trust < 60 ? (60 - v.trust) / 60 : 0, ch = v.trust > 68 ? (v.trust - 68) / 60 : 0; stage.recolor(i => { if (f.groups[f.group[i]] !== 'people') return; const h = Math.abs(Math.sin(i * 91.7) * 43758.5) % 1; return { act: h < an ? ACT.argue : h < ch ? ACT.cheer : ACT.stand, col: h < an * .8 ? hex('red') : undefined } }) }, [show1, p.length])
  useEffect(() => { if (end) { finish('crisis', 1); yes() } }, [!!end])
  if (!reg) return <main><section className="side"><Back /><h1>危机七日</h1><p className="lead">同一场大水，同样的三个念头。先挑一把椅子坐下。</p><div className="opts">{CRISIS_REG.map(([id, z, d]) => <a key={id} href={'#/play/crisis/' + id} onClick={tick}><b>{z}</b><span>{d}</span></a>)}</div><p className="small">这是一个虚构的国家。每一步的结果按政治学里常见的发现写成，不预言任何真实的国家。</p></section></main>
  const m = show1 !== null ? day!.moves[show1] : null, out = m?.r[reg[0]]
  return <main><section className="side"><Back /><div className="meters"><Meter t="民心" v={v.trust} /><Meter t="秩序" v={v.order} /><Meter t="你的位子" v={v.power} /></div>
    {day ? <><h1>第 {day.day} 天</h1><p className="lead">{day.title}。{day.what}</p>
      {!m ? <div className="opts">{day.moves.map((x, i) => <button key={i} onClick={() => { S(i); x.r[reg[0]][4] ? no() : note(i * 2 + p.length) }}><b>{x.t}</b></button>)}</div>
        : <><p className="res">{out![4] ? '这条路走不通。' : m.t + '。'}</p><p>{out![0]}</p><p className="small">背后的概念：<Go id={m.c} /></p><div className="acts"><button className="btn" onClick={() => { P([...p, show1!]); S(null); tick() }}>{p.length === CRISIS.length - 1 ? '看结局' : '到下一天'}</button><button className="btn ghost" onClick={() => S(null)}>换个念头</button></div></>}
      <h2>你坐的椅子</h2><p>{reg[2]}</p></>
      : <><h1>七天过去了</h1><p className="lead">{v.power < 35 ? '水退了，你也被换下来了。' : v.trust < 35 ? '你还在位子上，可没有人信你了。' : v.trust > 70 ? '你守住了城，也守住了人心。' : '你撑过来了，留下一些要慢慢还的账。'}</p><p>{CRISIS_END[reg[0]]}</p><h2>同样五个选择，换一把椅子</h2><table className="cmp"><thead><tr><th /><th>民心</th><th>秩序</th><th>位子</th><th>走不通的</th></tr></thead><tbody>{CRISIS_REG.map(([id, z]) => { const e = run(id, p), s = p.filter((x, d) => CRISIS[d].moves[x].r[id][4]).length; return <tr key={id} className={id === reg[0] ? 'me' : ''}><th><a href={'#/play/crisis/' + id}>{z}</a></th><td>{Math.round(e.trust)}</td><td>{Math.round(e.order)}</td><td>{Math.round(e.power)}</td><td>{s ? s + ' 步' : '没有'}</td></tr> })}</tbody></table><div className="acts"><button className="btn" onClick={() => { P([]); S(null) }}>重来一次</button><a className="btn ghost" href="#/play/crisis">换一把椅子</a></div></>}
  </section></main>
}
// ---------- 无知之幕 ----------
function Veil() {
  const [a, A] = useState<number[]>([]), [me, M] = useState<number | null>(null), [log, L] = useState<number[]>([]), F = useRef<Form | null>(null), sh = share(2025), c = me !== null ? COUNTRIES[who[me]] : null, R = c ? ROW.find(x => x.id === rowAt(c, 2025))! : null, g = c?.reg ? regime(c.reg) : null
  useEffect(() => { F.current = worldForm(); show(F.current, { shift: 'right', dur: 4 }); return () => { stage.youLabel = false } }, [])
  const draw = () => { const i = (Math.random() * N) | 0; stage.setYou(i); stage.youLabel = true; const p = stage.personAt(i); stage.look({ x: 0, z: -2, dist: 330, el: 1.14 }); setTimeout(() => { stage.look({ x: p.x, z: p.z, y: 1, dist: 34, el: .5, az: .3 }); stage.ripple(p.x, p.z) }, 700); M(i); L(l => [...l, i]); yes(); finish('veil', 1) }
  const q = VEIL[a.length], auth = log.filter(i => rowAt(COUNTRIES[who[i]], 2025) < 2).length
  return <main><section className="side"><Back /><h1>无知之幕</h1>
    {q ? <><p className="lead">你马上要出生了，不知道会生在哪里、是男是女、有钱没钱。趁现在还不知道，先定三条规矩。</p><h2>{q.q}</h2><div className="opts">{q.opts.map(([t, w], i) => <button key={t} onClick={() => { A([...a, i]); note(a.length * 2 + i) }}><b>{t}</b><span>{w}</span></button>)}</div><p className="small">这个思想实验来自<Go id="rawls" />。他认为，人在不知道自己是谁的时候定下的规矩，才算公平。</p></>
      : !c ? <><p className="lead">规矩写好了。现在从真实世界的一万个人里抽一个，那就是你。</p><p>抽中封闭威权国家的可能是 {Math.round(sh[0] * 100)}%，选举式威权 {Math.round(sh[1] * 100)}%，选举民主 {Math.round(sh[2] * 100)}%，自由民主 {Math.round(sh[3] * 100)}%。</p><div className="acts"><button className="btn" onClick={draw}>抽签</button></div></>
        : <><p className="lead">你出生在<b className="big">{c.zh}</b></p><p>每一万个新的人生里，有 {c.n.toLocaleString()} 个会落在这里。{c.form && `那里的制度形式是${c.form}，`}V-Dem 归为{R!.zh}：{R!.say}。</p>{g && <><h2>在那里你能做什么</h2><p>{g.you}</p></>}<h2>你刚才定的规矩</h2><ul className="chg">{a.map((x, i) => <li key={i}>{VEIL[i].opts[x][0]}</li>)}</ul><p>{rowAt(c, 2025) < 2 ? '这三条在那里不由你定。你可以想一想，哪一条你最想带过去。' : '这三条在那里可以争，可以投票，也可能投输。'}</p><div className="acts"><button className="btn" onClick={draw}>再投一次胎</button><a className="btn ghost" href={'#/world/' + c.iso}>细看{c.zh}</a><button className="btn ghost" onClick={() => { A([]); M(null); L([]) }}>重定规矩</button></div>{log.length > 1 && <p className="small">抽了 {log.length} 次，{auth} 次落在威权国家：{log.slice(-8).map(i => COUNTRIES[who[i]].zh).join('、')}。</p>}</>}
  </section></main>
}
// ---------- 政体侦探 ----------
FORMS.ask = () => { const f = new Form('ask', '#2a2430', { dist: 385, el: 1.12, z: 4 }); f.add('q', glyphPts('？', N, 120, 160), { col: ['bone', '#d8cfbd', '#f6f0e2'] }); return f }
function Detective() {
  const [ord] = useState(() => CASES.map((_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, 7)), [k, K] = useState(0), [n, Nn] = useState(1), [bad, B] = useState<string[]>([]), [ok, O] = useState(false), [pts, P] = useState(0), C = CASES[ord[k]], end = k >= ord.length, lose = bad.length >= 3
  const opts = useMemo(() => { if (!C) return []; const o = REGIMES.filter(r => r.id !== C.a && r.id !== 'unitary').map(r => [Math.random(), r] as const).sort((a, b) => a[0] - b[0]).slice(0, 5).map(x => x[1]); return [...o, regime(C.a)!].map(r => [Math.random(), r] as const).sort((a, b) => a[0] - b[0]).map(x => x[1]) }, [k])
  useEffect(() => { show(!end && (ok || lose) ? C.a : 'ask', { shift: 'right', dur: 3 }) }, [k, ok, lose, end])
  useEffect(() => { if (end) finish('detective', pts) }, [end])
  const guess = (id: string) => { if (id === C.a) { O(true); P(pts + Math.max(5, 25 - (n - 1) * 5 - bad.length * 5)); yes() } else { B([...bad, id]); Nn(Math.min(C.clues.length, n + 1)); no() } }
  return <main><section className="side"><Back />{end ? <><h1>{pts} 分</h1><p className="lead">{pts >= 140 ? '看两句话就能认出一种制度，这已经是本事了。' : pts >= 90 ? '大多数伪装骗不过你了。' : '线索都给全了才认出来，也算认出来。再来一轮会快很多。'}</p><p>满分 175。线索用得越少，分越高。最高纪录 {Math.max(pts, get().done.detective ?? 0)} 分。</p><div className="acts"><button className="btn" onClick={() => location.reload()}>再来七张</button><a className="btn ghost" href="#/regimes">回去看十五种站法</a></div></>
    : <><p className="small">第 {k + 1} 张，共 {ord.length} 张。现在 {pts} 分。</p><h1>{C.name}</h1><ol className="clue">{C.clues.slice(0, ok || lose ? 4 : n).map(x => <li key={x}>{x}</li>)}</ol>
      {ok || lose ? <><p className="res">{ok ? `对，是${regime(C.a)!.zh}。` : `是${regime(C.a)!.zh}。`}</p><p>{C.why}</p><div className="acts"><button className="btn" onClick={() => { K(k + 1); Nn(1); B([]); O(false); tick() }}>{k + 1 < ord.length ? '下一张' : '看得分'}</button><a className="btn ghost" href={'#/regimes/' + C.a}>细看{regime(C.a)!.zh}</a></div></>
        : <><div className="opts two-c">{opts.map(r => <button key={r.id} disabled={bad.includes(r.id)} onClick={() => guess(r.id)}><b>{r.zh}</b></button>)}</div>{n < C.clues.length && <button className="txt" onClick={() => { Nn(n + 1); tick() }}>再给一条线索（少得五分）</button>}</>}</>}</section></main>
}

