import { Children, isValidElement, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import grain from '../assets/photos/grain.jpg'
import heart from '../assets/hero/heart-gold.png'
import './LegalPage.css'

// Shared shell for the static legal pages (Privacy, Terms, Cancellation, Safety).
// Brand hero on top, a sticky "On this page" index on the left and the policy
// itself on the right.  Sections are the <Section> children; the index is built from them.
export default function LegalPage({ title, subtitle, lastUpdated, children }) {
  const items = Children.toArray(children)
  const sections = items.filter((c) => isValidElement(c) && c.type === Section)
  const intro = items.filter((c) => !(isValidElement(c) && c.type === Section) && !sections.includes(c))
  const [active, setActive] = useState(sections[0]?.props.n)

  // policy pages only: the header bar turns solid white over the dark hero
  useEffect(() => {
    document.documentElement.classList.add('nav-white')
    return () => document.documentElement.classList.remove('nav-white')
  }, [])

  // highlight the section that is currently being read
  useEffect(() => {
    const els = sections.map((s) => document.getElementById(`legal-s-${s.props.n}`)).filter(Boolean)
    if (!els.length) return undefined
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (hit) setActive(Number(hit.target.dataset.n))
      },
      { rootMargin: '-25% 0px -65% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [children])

  const go = (e, n) => {
    e.preventDefault()
    document.getElementById(`legal-s-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="legal">
      {/* ── Hero ── */}
      <header className="legal__hero layout-hero">
        <img className="legal__grain" src={grain} alt="" draggable="false" />
        <img className="legal__heart legal__heart--a" src={heart} alt="" draggable="false" />
        <img className="legal__heart legal__heart--b" src={heart} alt="" draggable="false" />
        <div className="legal__hero-inner">
          <span className="legal__eyebrow">House of Boarding · Policy</span>
          <h1 className="legal__title">{title}</h1>
          {subtitle && <p className="legal__subtitle">{subtitle}</p>}
          {lastUpdated && <span className="legal__updated">Last updated: {lastUpdated}</span>}
        </div>
      </header>

      {/* ── Body ── */}
      <div className="legal__body">
        <aside className="legal__toc" aria-label="On this page">
          <p className="legal__toc-title">On this page</p>
          <ol>
            {sections.map((s) => (
              <li key={s.props.n}>
                <a
                  href={`#legal-s-${s.props.n}`}
                  className={active === s.props.n ? 'is-active' : ''}
                  onClick={(e) => go(e, s.props.n)}
                >
                  <span>{s.props.n}</span>
                  {s.props.title}
                </a>
              </li>
            ))}
          </ol>
        </aside>

        <article className="legal__content">
          {intro.length > 0 && <div className="legal__intro">{intro}</div>}
          {sections}

          <div className="legal__help">
            <div>
              <strong>Questions about this policy?</strong>
              <span>Write to us and a real person will reply.</span>
            </div>
            <a href="mailto:support@houseofboarding.com">support@houseofboarding.com</a>
          </div>
        </article>
      </div>

      <div className="legal__back">
        <Link to="/">← Back to home</Link>
      </div>
    </div>
  )
}

// A numbered section with a heading and body text.
export function Section({ n, title, children }) {
  return (
    <section id={`legal-s-${n}`} data-n={n} className="legal__section">
      <h2>
        {n != null && <span className="legal__num">{n}</span>}
        {title}
      </h2>
      <div className="legal__text">{children}</div>
    </section>
  )
}
