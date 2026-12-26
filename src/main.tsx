import './styles.css'
import { createRoot } from 'react-dom/client'
import { boot } from './app/scene.ts'
import { App } from './app/App.tsx'
const film = new URLSearchParams(location.search).get('film')
await boot(document.getElementById('stage')!, film ? { dpr: 1, preserve: true } : {})
if (film) { const { exporter } = await import('./app/export.ts'); await exporter(film) } else createRoot(document.getElementById('app')!).render(<App />)
