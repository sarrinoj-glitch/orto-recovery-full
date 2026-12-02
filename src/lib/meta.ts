import type { Metadata } from 'next'

// Мета-теги страниц: основной адрес (canonical), превью для мессенджеров и соцсетей,
// заголовок и описание по длине, которую показывает Яндекс (заголовок до ~70, описание 70–160 символов).
const SUFFIX = ' — Орто-Рекавери, Махачкала' // так же, как template в layout.tsx
const SHORT = ' — Орто-Рекавери'

function fitTitle(t: string): Metadata['title'] {
  if (t.length + SUFFIX.length <= 70) return t
  if (t.length + SHORT.length <= 70) return { absolute: t + SHORT }
  return { absolute: t }
}

function fitDescription(d: string): string {
  const s = d.replace(/\s+/g, ' ').trim()
  if (s.length <= 160) return s
  const cut = s.slice(0, 160)
  const dot = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '))
  if (dot >= 80) return cut.slice(0, dot + 1)
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:—-]+$/, '') + '…'
}

// path — адрес страницы от корня сайта, со слэшем на конце: '/', '/uslugi/koleno/'
export function pageMeta(path: string, title: string, description: string, opts: { absoluteTitle?: boolean } = {}): Metadata {
  const t = opts.absoluteTitle ? { absolute: title } : fitTitle(title)
  const desc = fitDescription(description)
  const ogTitle = typeof t === 'string' ? t + SUFFIX : (t as { absolute: string }).absolute
  return {
    title: t,
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      type: 'website', locale: 'ru_RU', siteName: 'Орто-Рекавери', url: path,
      title: ogTitle, description: desc,
      images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Центр восстановительной медицины «Орто-Рекавери», Махачкала' }],
    },
  }
}
