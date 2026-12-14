import { googleProfile, reviews } from '@/lib/data'
import type { Lang } from '@/lib/i18n'
import { Chevron } from './bits'
import { MIN_REVIEWS } from '@/lib/google'

// which review spots ship on the live site; previews render every spot and ReviewPicker switches them
export const LIVE: string[] = ['feat', 'chip', 'top', 'card'] // Gus, Dec 14
const preview = process.env.VERCEL_ENV !== 'production'
export function Opt({ k, children }: { k: string; children: React.ReactNode }) {
  if (!preview) return LIVE.includes(k) ? <>{children}</> : null
  return <div data-rv={k} style={{ display: 'contents' }}>{children}</div>
}

const W = {
  en: { google: 'Google review', on: 'on Google', n: (c: number) => `${c} review${c === 1 ? '' : 's'}`, see: 'See it on Google', orig: '', stars: '5 out of 5 stars' },
  es: { google: 'Reseña en Google', on: 'en Google', n: (c: number) => `${c} reseña${c === 1 ? '' : 's'}`, see: 'Verla en Google', orig: 'Escrita en inglés', stars: '5 de 5 estrellas' },
}
const R = reviews.vazquez

export function Stars({ label }: { label?: string }) {
  return (
    <span className="rv-stars" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {[0, 1, 2, 3, 4].map(i => <svg key={i} viewBox="0 0 24 24"><path fill="currentColor" d="m12 2.5 2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" /></svg>)}
    </span>
  )
}

export function GoogleG() {
  return (
    <svg className="rv-g" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#4285F4" d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z" />
      <path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-6.7-5.5C29.9 36.6 27.1 37 24 37c-6 0-11.1-4-12.9-9.5l-7 5.4C7.8 40.6 15.3 46 24 46z" />
      <path fill="#FBBC05" d="M11.1 27.5c-.5-1.1-.7-2.3-.7-3.5s.2-2.4.6-3.5l-7-5.4C2.7 17.9 2 20.9 2 24s.7 6.1 2 8.9z" />
      <path fill="#EA4335" d="M24 11c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 15.3 2 7.8 7.4 4 15.1l7 5.4C12.9 15 18 11 24 11z" />
    </svg>
  )
}

/** the review's key line, small: under a project or beside a call to action */
export function ReviewMini({ lang, cls }: { lang: Lang; cls?: string }) {
  const w = W[lang]
  return (
    <figure className={'rv-mini' + (cls ? ' ' + cls : '')} lang="en">
      <div className="rv-top"><GoogleG /><Stars label={w.stars} /></div>
      <blockquote>&ldquo;{R.short}&rdquo;</blockquote>
      <figcaption lang={lang}><b>{R.name}</b> · <a href={googleProfile} target="_blank" rel="noopener noreferrer">{w.google}</a></figcaption>
    </figure>
  )
}

/** the whole review, word for word, the way Google shows it */
export function ReviewCard({ lang, reveal, cls }: { lang: Lang; reveal?: boolean; cls?: string }) {
  const w = W[lang], [a, b] = R.text.split(R.hi)
  return (
    <figure className={'rv-card' + (cls ? ' ' + cls : '')} data-reveal={reveal ? '' : undefined}>
      <div className="rv-head">
        <span className="rv-av" aria-hidden="true">{R.name[0]}</span>
        <span><b>{R.name}</b><small>{R.role[lang]}</small></span>
        <GoogleG />
      </div>
      <Stars label={w.stars} />
      <blockquote lang="en">{a}<span className="g">{R.hi}</span>{b}</blockquote>
      <figcaption className="rv-foot"><span>{w.orig}</span><a className="lnk" href={googleProfile} target="_blank" rel="noopener noreferrer">{w.see}</a></figcaption>
    </figure>
  )
}

/** the rating and count Google shows, as a hero chip; it grows on its own as reviews come in */
export function RatingChip({ lang, r }: { lang: Lang; r: { rating: number; count: number } }) {
  const w = W[lang]
  if (!preview && r.count < MIN_REVIEWS) return null
  return <a className="sch rv-chip" href={googleProfile} target="_blank" rel="noopener noreferrer"><GoogleG /><b>{r.rating.toFixed(1)}</b><Stars />{w.n(r.count)} {w.on}</a>
}

/** a slim review row for home: the rating, then one line of his in his words; much shorter than ReviewBand */
export function ReviewStrip({ lang, r }: { lang: Lang; r: { rating: number; count: number } }) {
  const w = W[lang]
  return (
    <figure className="rv-strip" data-reveal>
      <a className="rv-tally" href={googleProfile} target="_blank" rel="noopener noreferrer"><GoogleG /><b>{r.rating.toFixed(1)}</b><Stars label={w.stars} /><span>{w.n(r.count)} {w.on}</span></a>
      <blockquote lang="en">&ldquo;{R.mid}&rdquo;</blockquote>
      <figcaption><span className="rv-av" aria-hidden="true">{R.name[0]}</span><span><b>{R.name}</b><small>{R.role[lang]}</small></span></figcaption>
    </figure>
  )
}

/** a section of its own: the rating on the left, the review on the right */
export function ReviewBand({ lang, r }: { lang: Lang; r: { rating: number; count: number } }) {
  const w = W[lang]
  return (
    <div className="rv-band" data-reveal>
      <a className="rv-sum" href={googleProfile} target="_blank" rel="noopener noreferrer">
        <span className="rv-n">{r.rating.toFixed(1)}</span>
        <Stars label={w.stars} />
        <span><GoogleG />{w.n(r.count)} {w.on}<Chevron className="chv" /></span>
      </a>
      <ReviewCard lang={lang} />
    </div>
  )
}
