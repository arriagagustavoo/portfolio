'use client'
// /card: the work you can swipe through
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

type Item = { title: string; what: string; src: string; href: string }

export function WorkSwipe({ items, all, allHref, prev, next }: { items: Item[]; all: string; allHref: string; prev: string; next: string }) {
  const track = useRef<HTMLDivElement>(null)
  const [n, setN] = useState(0)
  const step = () => (track.current!.children[0] as HTMLElement).offsetWidth + 12
  const go = (d: number) => track.current!.scrollBy({ left: d * step(), behavior: 'smooth' })
  return (
    <div className="wsw">
      <div ref={track} className="wsw-track" onScroll={e => setN(Math.max(0, Math.min(items.length - 1, Math.round(e.currentTarget.scrollLeft / step()))))}>
        {items.map(p => (
          <Link key={p.title} className="wsw-slide" href={p.href}>
            <span className="wsw-bar"><i /><i /><i /></span>
            <img src={p.src} alt="" />
            <span className="wsw-cap"><b>{p.title}</b><span>{p.what}</span></span>
          </Link>
        ))}
      </div>
      <div className="wsw-ctl">
        <Link href={allHref}>{all}</Link>
        <button type="button" aria-label={prev} disabled={n === 0} onClick={() => go(-1)}>‹</button>
        <span>{n + 1} / {items.length}</span>
        <button type="button" aria-label={next} disabled={n === items.length - 1} onClick={() => go(1)}>›</button>
      </div>
    </div>
  )
}
