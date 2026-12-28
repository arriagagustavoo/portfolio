import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Chevron, Chips } from '@/components/bits'
import { Clip, Gallery } from '@/components/Work'
import { ReviewCard, ReviewMini } from '@/components/Reviews'
import { getDict } from '@/lib/content/site'
import { href, locales, SITE, type Lang } from '@/lib/i18n'
import { lead, projects } from '@/lib/data'
import { crumbs, JsonLd, pageMeta } from '@/lib/seo'

type P = { params: Promise<{ lang: Lang; slug: string }> }
type Section = { heading: string; body: string; points?: string[] }
type Item = { meta: { title: string; description: string }; summary: string[]; sections: Section[]; linked?: { heading: string; body: string; labels: string[] }; note?: string; includes?: { label: string; before: string; link: string; after: string }; feature?: { heading: string; body: string; link: string; label: string; alt: string }; pair?: { heading: string; body: string; link: string } }
const LINKED: Record<string, number[]> = { clientportal: [35, 36], queuesmart: [8, 9], documents: [2, 4, 6], fadeaway: [0, 1], vazquez: [5, 6], tef: [5, 6], tefeditor: [3, 4] }
// the portal leads with its best five: admin dashboard, client dashboard, proposal editor, client progress, sites
const FIRST: Record<string, number[]> = { clientportal: [0, 29, 14, 30, 24] }
const PULL: Record<string, Record<Lang, [string, string]>> = {
  tef: { en: ['Quality ', 'over quantity.'], es: ['Quality ', 'over quantity.'] }, // their slogan, English only like their site
  tefeditor: { en: ['Change it once, ', 'it changes everywhere it shows.'], es: ['Cámbialo una vez ', 'y cambia en todos lados.'] },
  vazquez: { en: ['Read it in silence, ', 'or hear it in his voice.'], es: ['Léelo en silencio ', 'o escúchalo en su voz.'] },
  clientportal: { en: ["Type a price, a date or the client's details once, and it fills in ", 'everywhere.'], es: ['Escribe un precio, una fecha o los datos del cliente una vez, y se llena en ', 'todos lados.'] },
  documents: { en: ['Fill the brackets. ', 'Skip the paperwork.'], es: ['Llena los corchetes. ', 'Olvídate del papeleo.'] },
  queuesmart: { en: ['A smarter way to ', 'wait in line.'], es: ['Una forma más inteligente de ', 'hacer fila.'] },
  fadeaway: { en: ['Drag the photos around. ', 'Prices are on every one.'], es: ['Mueve las fotos como quieras. ', 'Cada una trae su precio.'] },
}

export function generateStaticParams() { return locales.flatMap(lang => projects.map(p => ({ lang, slug: p.slug }))) }
export const dynamicParams = false

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params
  const p = projects.find(x => x.slug === slug); if (!p) return {}
  const it = (getDict(lang).legacy.caseStudy.items as Record<string, Item>)[p.key]
  return pageMeta(lang, 'work', '/work/' + slug, { title: it.meta.title.replace(/ — /g, ' | '), description: it.meta.description, image: `/og/work-${slug}${lang === 'es' ? '-es' : ''}.jpg` })
}

export default async function Case({ params }: P) {
  const { lang, slug } = await params
  const k = projects.findIndex(x => x.slug === slug)
  if (k < 0) notFound()
  const p = projects[k], t = getDict(lang), c = t.caseStudy
  const it = (t.legacy.caseStudy.items as Record<string, Item>)[p.key]
  const alts = (t.legacy.projects as Record<string, { alts: string[] }>)[p.key].alts
  const prev = projects[(k + projects.length - 1) % projects.length], next = projects[(k + 1) % projects.length]
  const top = FIRST[p.key] ?? []
  const order = [...top, ...p.shots.map((_, i) => i).filter(i => !top.includes(i))]
  const linked = LINKED[p.key].map(i => p.shots[i])
  const roleText = p.key === 'queuesmart' ? (lang === 'es' ? 'El lado de administración, en un equipo de cuatro' : 'The admin side, in a team of four') : (lang === 'es' ? 'Diseño y código, yo solo' : 'Design and code, solo')
  const langs = { clientportal: lang === 'es' ? 'Inglés y español' : 'English and Spanish', vazquez: lang === 'es' ? 'Español e inglés' : 'Spanish and English' }[p.key as string]
  const typeText = { clientportal: lang === 'es' ? 'Mi propio software, de uso diario' : 'My own software, used every day', documents: lang === 'es' ? 'Documentos para mi negocio' : 'Documents for my business', queuesmart: lang === 'es' ? 'Proyecto de curso, UH' : 'Coursework, UH', fadeaway: lang === 'es' ? 'Ejemplo del paquete Starter' : 'Example site, Starter package', vazquez: lang === 'es' ? 'Trabajo de cliente, sitio de autor' : 'Client work, author website', tef: lang === 'es' ? 'Trabajo de cliente, sitio de gym' : 'Client work, gym website', tefeditor: lang === 'es' ? 'Trabajo de cliente, editor a la medida' : 'Client work, custom editor' }[p.key]
  const [first, ...rest] = it.sections
  const other = projects.find(x => x.slug === p.pair)
  const clipCap = p.key === 'tef' ? (lang === 'es' ? 'Las máquinas cambian mientras bajas' : 'The machines change as you scroll') : (lang === 'es' ? 'Lo primero que ve un visitante' : 'The first thing a visitor sees')
  return (
    <>
      <div className="readbar" aria-hidden="true" />
      <JsonLd data={crumbs(lang, [[t.nav.home, '/'], [t.nav.work, '/work'], [p.title, '/work/' + slug]])} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.title, description: it.meta.description, url: SITE + href(lang, '/work/' + slug), image: SITE + p.shots[lead[p.key]].src, creator: { '@id': SITE + '/#gustavo' }, inLanguage: lang, keywords: p.skills.join(', ') }} />
      <section className="wrap sec first">
        <nav className="crumb" aria-label="Breadcrumb"><Link href={href(lang, '/work')} transitionTypes={['nav-back']}>{c.crumb}</Link><span aria-hidden="true">/</span><span aria-current="page">{p.title}</span></nav>
        <div className="cs-top">
          <div>
            <h1 className="h1">{p.title}</h1>
            <p className="cs-sum">{it.summary[0]}</p>
            <dl className="meta">
              {/* Role only where it isn't "design and code, solo" (Gus, Dec 14) */}
              {p.school && <div><dt>{c.role}</dt><dd>{roleText}</dd></div>}
              <div><dt>{c.type}</dt><dd>{typeText}</dd></div>
              {it.includes && p.pair && <div><dt>{it.includes.label}</dt><dd>{it.includes.before}<Link className="lnk" href={href(lang, '/work/' + p.pair)}>{it.includes.link}</Link>{it.includes.after}</dd></div>}
              {langs && <div><dt>{c.languages}</dt><dd>{langs}</dd></div>}
            </dl>
            <Chips names={p.skills} />
            {/* the demo is the one green button when there is one; messaging and the estimate step back to text links */}
            <div className="cs-cta">
              {p.live && <a className="btn" href={p.live} target="_blank" rel="noopener" data-ev="Live demo opened" data-ev-project={p.slug}>{p.client ? (lang === 'es' ? 'Visita el sitio' : 'Visit the site') : lang === 'es' ? 'Ve el demo en vivo' : 'Check out the live demo'}<Chevron className="chv" /></a>}
              {!p.live && !p.example && <Link className="btn" href={href(lang, '/contact')}>{c.ctaBtn}</Link>}
              {(p.example || p.client) && <Link className="btn ghost est-q" href={href(lang, '/') + '#estimate'} data-ev="Estimate link clicked" data-ev-from="case study">{t.nav.estimate}</Link>}
            </div>
            {p.key === 'vazquez' && <ReviewMini lang={lang} cls="rv-wide" />}
          </div>
          <div>
            <Gallery vt={'shot-' + p.slug} shots={order.map(i => ({ ...p.shots[i], alt: alts[i] ?? p.title }))} url={p.url} doc={p.doc} title={p.title} w={{ more: c.more, shot: c.shot, close: c.close, screens: c.screens, groups: c.groups, phone: c.phone, prev: c.prev, next: c.next, expand: c.expand, all: c.viewAll, one: c.oneByOne, desk: c.desk, phoneTab: c.phoneTab }} />
            {p.key === 'clientportal' && <p className="note">{t.legacy.caseStudy.galleryNote}</p>}
            {it.note && <p className="note">{it.note}</p>}
          </div>
        </div>
      </section>

      <section className="wrap sec" style={{ paddingTop: 0 }}>
        {p.clip && <Clip src={p.clip} poster={p.shots[lead[p.key]].src} url={p.url} label={alts[lead[p.key]]} ratio={`${p.shots[0].w} / ${p.shots[0].h}`} caption={clipCap} words={lang === 'es' ? { play: 'Reproducir', pause: 'Pausar' } : { play: 'Play', pause: 'Pause' }} />}
        {p.key === 'vazquez' && <ReviewCard lang={lang} reveal cls="rv-narrow" />}
        {it.summary[1] && <div className="chap" data-reveal><h2>{lang === 'es' ? 'En resumen' : 'The short version'}</h2><div><p>{it.summary[1]}</p></div></div>}
        {/* the other half of the job, high on the page: TEF's editor is the part Gus is proudest of */}
        {it.feature && other && (
          <>
            <div className="chap" data-reveal style={{ boxShadow: 'none', borderBottom: 0, paddingBottom: '1rem' }}><h2>{it.feature.heading}</h2><div><p>{it.feature.body}</p><p><Link className="lnk" href={href(lang, '/work/' + other.slug)}>{it.feature.link}</Link></p></div></div>
            <figure className="clip" data-reveal>
              <Link className="browser" href={href(lang, '/work/' + other.slug)} style={{ textDecoration: 'none' }}>
                <div className="chrome"><span className="lights"><i /><i /><i /></span><span className="url">{it.feature.label}</span></div>
                <Image src={other.card ?? other.shots[0].src} alt={it.feature.alt} width={2160} height={1047} sizes="(max-width: 64rem) 92vw, 64rem" style={{ display: 'block', width: '100%', height: 'auto' }} />
              </Link>
            </figure>
          </>
        )}
        <div className="chap" data-reveal><h2>{first.heading}</h2><div><p>{first.body}</p>{first.points && <ul className="chk">{first.points.map(x => <li key={x}>{x}</li>)}</ul>}</div></div>
        {it.linked && (
          <>
            <div className="chap" data-reveal style={{ boxShadow: 'none', paddingBottom: 0 }}><h2>{it.linked.heading}</h2><div><p>{it.linked.body}</p></div></div>
            <div className={'shots2'} data-reveal style={linked.length === 3 ? { gridTemplateColumns: 'repeat(3,minmax(0,1fr))' } : undefined}>
              {linked.map((s, i) => (
                <figure key={s.src} className="browser" style={{ margin: 0 }} data-reveal="wipe">
                  <div className="chrome"><span className="lights"><i /><i /><i /></span><span className="url">{it.linked!.labels[i]}</span></div>
                  <div className={'screen' + (p.doc ? ' doc' : '')} style={{ aspectRatio: p.doc ? '3 / 4' : `${s.w} / ${s.h}` }}><Image src={s.src} alt={it.linked!.labels[i]} fill sizes="(max-width: 56rem) 92vw, 42vw" style={{ objectFit: p.doc ? 'contain' : 'cover', objectPosition: 'top left' }} /></div>
                </figure>
              ))}
            </div>
            <p className="pull" data-reveal>{PULL[p.key][lang][0]}<span>{PULL[p.key][lang][1]}</span></p>
          </>
        )}
        {rest.map(s => (
          <div className="chap" key={s.heading} data-reveal><h2>{s.heading}</h2><div><p>{s.body}</p>{s.points && <ul className="chk">{s.points.map(x => <li key={x}>{x}</li>)}</ul>}</div></div>
        ))}
        {p.pair && it.pair && (
          <div className="chap" data-reveal><h2>{it.pair.heading}</h2><div><p>{it.pair.body}</p><p><Link className="lnk" href={href(lang, '/work/' + p.pair)}>{it.pair.link}</Link></p></div></div>
        )}
        {p.repo && <p className="note"><a className="lnk" href={p.repo} target="_blank" rel="noopener noreferrer">GitHub</a></p>}
        <div className="acts end" data-reveal><span className="lede" style={{ margin: 0 }}>{c.cta}</span><Link className="btn" href={href(lang, '/contact')}>{c.ctaBtn}</Link></div>
        <nav className="pn" data-reveal aria-label={c.all}>
          <Link className="pn-p" href={href(lang, '/work/' + prev.slug)} rel="prev"><span>{c.prev}</span><b>{prev.title}</b></Link>
          <Link className="pn-all" href={href(lang, '/work')} transitionTypes={['nav-back']}>{c.all}</Link>
          <Link className="pn-n" href={href(lang, '/work/' + next.slug)} rel="next"><span>{c.next}</span><b>{next.title}</b></Link>
        </nav>
      </section>
    </>
  )
}
