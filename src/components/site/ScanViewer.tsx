'use client'
import { useEffect } from 'react'

// Просмотр подписанных сканов и дипломов в документах (разметка приходит из legal.ts):
// клик по странице открывает её крупно, стрелки / свайп листают, Esc закрывает
export function ScanViewer() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.('.scanset-strip a, .doc-diplomas a') as HTMLAnchorElement | null
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return
      e.preventDefault()
      const all = [...a.closest('.scanset-strip, .doc-diplomas')!.querySelectorAll('a')]
      let i = all.indexOf(a)
      const box = document.createElement('div')
      box.className = 'scan-lb'
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Просмотр документа')
      box.innerHTML = '<img alt=""><button class="lb-x" aria-label="Закрыть">×</button><button class="lb-p" aria-label="Предыдущая страница">‹</button><button class="lb-n" aria-label="Следующая страница">›</button><span class="lb-c"></span>'
      const img = box.querySelector('img')!, cnt = box.querySelector('.lb-c')!
      const prev = box.querySelector<HTMLButtonElement>('.lb-p')!, next = box.querySelector<HTMLButtonElement>('.lb-n')!, x = box.querySelector<HTMLButtonElement>('.lb-x')!
      const show = () => {
        img.src = all[i].href; img.alt = all[i].querySelector('img')?.alt ?? ''
        cnt.textContent = all.length > 1 ? `${i + 1} / ${all.length}` : ''
        prev.hidden = next.hidden = all.length < 2
      }
      const go = (d: number) => { i = (i + d + all.length) % all.length; show() }
      const key = (ev: KeyboardEvent) => { if (ev.key === 'Escape') close(); if (ev.key === 'ArrowRight') go(1); if (ev.key === 'ArrowLeft') go(-1) }
      const close = () => { box.remove(); document.removeEventListener('keydown', key); document.documentElement.style.overflow = ''; a.focus() }
      box.addEventListener('click', (ev) => { if (ev.target === box) close() })
      x.onclick = close; prev.onclick = () => go(-1); next.onclick = () => go(1)
      let x0: number | null = null
      box.addEventListener('touchstart', (ev) => { x0 = ev.touches[0].clientX }, { passive: true })
      box.addEventListener('touchend', (ev) => { if (x0 === null) return; const dx = ev.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); x0 = null })
      document.addEventListener('keydown', key)
      document.body.appendChild(box); document.documentElement.style.overflow = 'hidden'
      show(); x.focus()
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
  return null
}
