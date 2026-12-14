import type { Metadata } from 'next'
import { Mark } from '@/components/bits'
import { WorkSwipe } from '@/components/WorkSwipe'
import { ColePeek } from '@/components/Cole'
import { Icon } from '@/components/bits'
import { EmailLink } from '@/components/Forms'
import { RatingChip } from '@/components/Reviews'
import { googleRating } from '@/lib/google'
import { getDict } from '@/lib/content/site'
import Link from 'next/link'
import { contact, lead, projects } from '@/lib/data'
import { href, type Lang } from '@/lib/i18n'
import { pageMeta } from '@/lib/seo'

type P = { params: Promise<{ lang: Lang }> }
// the page the business card, keychain and Wallet pass open: a short contact page, kept out of search results
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return { ...pageMeta(lang, 'card', '/card'), robots: { index: false, follow: true } } }

export default async function Card({ params }: P) {
  const { lang } = await params
  const t = getDict(lang), c = t.contactCard, es = lang === 'es', r = await googleRating()
  // the four projects in the swipe, each with a few words on what it is
  const what = es
    ? ['Sitio de barbería (ejemplo)', 'Sitio de autor, mi primer cliente', 'Propuestas, facturas y avances', 'Los documentos que envío a clientes']
    : ['Barbershop website (example)', 'Author website, my first client', 'Proposals, invoices and progress', 'The documents I send clients']
  const work = ['fadeaway', 'vazquez', 'client-portal', 'bracketed'].map((slug, k) => {
    const p = projects.find(x => x.slug === slug)!
    return { title: p.title, what: what[k], src: p.card ?? p.shots[lead[p.key]].src, href: href(lang, '/work/' + slug) }
  })
  const services = es ? ['Sitios web', 'Software', 'Diseño', 'SEO'] : ['Websites', 'Software', 'Design', 'SEO']
  return (
    <section className="wrap sec first cardp">
      {/* the opening, pure CSS so it covers the page from the first paint */}
      <div className="intro" aria-hidden="true">
        <i /><i />
        <div className="intro-id"><Mark className="intro-lock" /><span>arriagagustav<b>oo</b></span></div>
      </div>
      <div className="cardp-top">
        <div className="cardp-say">
          <p className="eb">{c.eyebrow}</p>
          <h1 className="cl-h gl">{t.close.title}</h1>
          <Link className="cardp-svc" href={href(lang, '/services')}>
            {(['web', 'code', 'palette', 'search'] as const).map((i, k) => <span key={i}><Icon name={i} />{services[k]}</span>)}
          </Link>
          <p className="cardp-uh"><img src="/images/uh-logo.svg" alt="University of Houston" />{c.degree}</p>
        </div>
        <img className="cardp-ph" src="/images/gus-arriaga.webp" alt="Gustavo Arriaga" width={112} height={140} />
      </div>
      <WorkSwipe items={work} all={t.hero.seeWork} allHref={href(lang, '/work')} prev={t.caseStudy.prev} next={t.caseStudy.next} />
      <div className="cardp-cta">
        <a className="btn" href="/gustavo-arriaga.vcf" download="Gustavo Arriaga.vcf" data-ev="Contact clicked" data-ev-way="vcard">{c.save}</a>
        <a className="btn ghost est-q" href={href(lang, '/') + '?start#estimate'}>{t.nav.estimate}</a>
      </div>
      <div className="cardp-rv"><RatingChip lang={lang} r={r} /></div>
      <div className="pk cardp-pk">
        <ColePeek center eager />
        <div className="cardp-ic">
          <a href={'tel:' + contact.tel} aria-label={t.socials.phone} data-ev="Contact clicked" data-ev-way="phone"><Icon name="phone" /></a>
          <EmailLink copied={t.toast.copied}><Icon name="mail" /><span className="vh">{t.socials.email}</span></EmailLink>
          {(['instagram', 'facebook', 'linkedin'] as const).map(k => <a key={k} href={contact[k].url} target="_blank" rel="noopener noreferrer" aria-label={t.socials[k]} data-ev="Contact clicked" data-ev-way={k}><Icon name={k} /></a>)}
        </div>
      </div>
      <p className="cardp-handle">@{contact.facebook.handle}</p>
    </section>
  )
}
