import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// @ts-ignore 纯 JS 模块
import { api } from './server.mjs'
export default defineConfig({
  base: './', plugins: [react(), { name: 'news', configureServer(s) { s.middlewares.use((q, r, n) => { if (!api(q, r)) n() }) } }],
  build: { target: 'es2022', chunkSizeWarningLimit: 1600, rollupOptions: { input: { main: 'index.html' } } },
})
