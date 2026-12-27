import { lazy, Suspense, useEffect, useState } from 'react'
import { useRoute, useStore, crowd, set, due } from './store.ts'
import { wake, tick } from './sound.ts'
import { Home } from './Home.tsx'
import { Regimes } from './Regimes.tsx'
import { Web } from './Web.tsx'
import { World } from './World.tsx'
import { Film } from './Film.tsx'
import { Play } from './Play.tsx'
import { Speak } from './Speak.tsx'
import { Credits } from './Credits.tsx'
import { episode } from '../content/episodes.ts'
import { concept } from '../content/concepts.ts'
export const Fig = ({ n = 1, c }: { n?: number; c?: string }) => <svg className="fig" viewBox={`0 0 ${n * 9} 16`} aria-hidden="true" style={{ color: c }}>{Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${i * 9} 0)`} fill="currentColor"><circle cx="4" cy="2.600" r="2.300" /><path d="M1.200 5.600h5.600v5h-1.200v5.200h-3.200v-5.200h-1.200z" /></g>)}</svg>
const NAV: [string, string][] = [['regimes', '政体'], ['web', '概念'], ['world', '世界'], ['film', '放映厅'], ['play', '演练'], ['speak', '开口']]
export function App() {
  const r = useRoute(), s = useStore(), at = r[0] ?? '', V = ({ '': Home, regimes: Regimes, web: Web, world: World, film: Film, play: Play, speak: Speak, credits: Credits } as Record<string, () => React.ReactNode>)[at] ?? Home
  const n = crowd(s), later = due(s).length
  useEffect(() => { const f = () => wake(); addEventListener('pointerdown', f); addEventListener('keydown', f); return () => { removeEventListener('pointerdown', f); removeEventListener('keydown', f) } }, [])
  useEffect(() => { document.documentElement.dataset.view = at || 'home'; const t = at === 'film' && r[1] ? episode(r[1])?.title : at === 'web' && r[1] ? concept(r[1])?.zh : ''; document.title = (t || (NAV.find(x => x[0] === at)?.[1] ?? '一万个人的政治学')) + '｜众' }, [at, r[1]])
  const bare = at === 'film' && !!r[1]
  return <>
    <header className={'top' + (bare ? ' bare' : '')}>
      <a className="logo" href="#/" aria-label="回到开头">众</a>
      <nav aria-label="主导航">{NAV.map(([id, t]) => <a key={id} href={'#/' + id} aria-current={at === id ? 'page' : undefined} onClick={tick}>{t}</a>)}</nav>
      <div className="me">
        <a href="#/speak" title="点亮一个概念，就有一百个人转过身来听你讲"><Fig c="var(--hot)" /><b>{n.toLocaleString()}</b><span>人在听你讲{later ? `，${later} 个该复习了` : ''}</span></a>
        <button onClick={() => set({ sound: !s.sound })} aria-pressed={s.sound} aria-label="声音">{s.sound ? '有声' : '静音'}</button>
      </div>
    </header>
    <V />
  </>
}
