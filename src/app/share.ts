/** 分享链接指向带预览图的静态页，打开后自动跳到对应的片子 */
export const shareUrl = (ep: string) => new URL(`e/${ep}.html`, location.origin + location.pathname.replace(/[^/]*$/, '')).href
export async function share(url: string, title: string): Promise<'shared' | 'copied' | 'failed'> {
  if (matchMedia('(pointer:coarse)').matches && navigator.share) try { await navigator.share({ title, url }); return 'shared' } catch (e) { if ((e as Error).name === 'AbortError') return 'shared' }
  try { await navigator.clipboard.writeText(url); return 'copied' } catch { /* 没有剪贴板权限时，用老办法 */ }
  const t = document.createElement('textarea'); t.value = url; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok ? 'copied' : 'failed'
}
