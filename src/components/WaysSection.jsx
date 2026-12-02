import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import useIsMobile from '../hooks/useIsMobile'
import { gsap, ScrollTrigger } from '../utils/gsap'
import './WaysSection.css'

import bg1 from '../assets/ways/bg-1.jpg'
import bg2 from '../assets/ways/bg-2.jpg'
import bg3 from '../assets/ways/bg-3.jpg'
import bgMobile from '../assets/ways/bg-2.jpg'
import arrow from '../assets/ways/arrow.svg'
import arrowOrange from '../assets/ways/arrow-orange.svg'
import iconDog from '../assets/ways/icon-dog.svg'
import iconCat from '../assets/ways/icon-cat.svg'
import iconFeather from '../assets/ways/icon-feather.svg'
import iconPaw from '../assets/ways/icon-paw.svg'

const DESIGN_W = 1440
const MIN_SCALE = 0.5
const MAX_SCALE = 1.3

// listing page filters come from the same URL params as the search form
const WAYS = [
  {
    id: 'home',
    title: 'Home stays',
    desc: 'Everyday home life with an experienced pet parent, no cages, no kennels.',
    tags: ['Cuddly pets', 'Short trips'],
    link: 'See home stays',
    to: '/hosts?stay=homestay',
    bg: bg1,
    accent: false,
  },
  {
    id: 'centres',
    title: 'Boarding centres',
    desc: 'A full-time pet facility where care is the only job. Trained staff, daily routines and playmates keep them busy, which makes it ideal for longer stays.',
    tags: ['Long stays', 'Routine lovers'],
    link: 'See boarding centres',
    to: '/hosts?stay=professional',
    bg: bg2,
    accent: false,
  },
  {
    id: 'lastminute',
    title: 'Last-minute stays',
    desc: 'Plans changed suddenly or a sitter cancelled? Find a trusted host who can welcome your pet at short notice, so you’re never stuck without a safe place for them.',
    tags: ['Available today'],
    link: 'Find a host now',
    to: '/hosts',
    bg: bg3,
    accent: true,
  },
]

const ICONS = [iconDog, iconCat, iconFeather, iconPaw]

function Footer({ mobile }) {
  return (
    <>
      {!mobile && <div className="ways__divider" />}
      <div className="ways__footer">
        <div className="ways__every">
          <p>Every paw, purr and feather welcome</p>
          <div className="ways__icons">
            {ICONS.map((src) => <img key={src} src={src} alt="" draggable="false" />)}
          </div>
        </div>
        <Link to="/hosts" className="ways__cta">Find their second home</Link>
      </div>
    </>
  )
}

function Backgrounds({ active }) {
  return (
    <>
      {WAYS.map((w, i) => (
        <div
          key={w.id}
          className={`ways__bg ways__bg--${i + 1}${active === i ? ' is-on' : ''}`}
          aria-hidden="true"
        >
          <img src={w.bg} alt="" draggable="false" />
        </div>
      ))}
      <div className="ways__scrim" />
    </>
  )
}

/* ── Desktop: hovering a card expands it and swaps the background ──────────── */
function WaysDesktop() {
  const ref = useRef(null)
  const [active, setActive] = useState(0)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const applyScale = () => {
      const s = Math.min(MAX_SCALE, Math.max(MIN_SCALE, el.clientWidth / DESIGN_W))
      el.style.setProperty('--ways-scale', s.toFixed(4))
    }
    applyScale()
    const ro = new ResizeObserver(() => { applyScale(); ScrollTrigger.refresh() })
    ro.observe(el)

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: 'top 65%', once: true },
        defaults: { ease: 'power3.out' },
      })
      tl.from('.ways__header > *', { y: 40, autoAlpha: 0, duration: 0.9, stagger: 0.12 })
        .from('.wcard', { y: 70, autoAlpha: 0, duration: 0.9, stagger: 0.14, clearProps: 'transform,opacity,visibility' }, 0.25)
        .from('.ways__divider, .ways__footer', { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.1 }, 0.6)
    }, el)

    return () => {
      ro.disconnect()
      ctx.revert()
    }
  }, [])

  return (
    <section ref={ref} id="ways" className="ways" aria-labelledby="ways-title">
      <Backgrounds active={active} />

      <div className="ways__canvas">
        <div className="ways__content">
          <div className="ways__header">
            <p className="ways__eyebrow">Ways to stay</p>
            <h2 id="ways-title" className="ways__title">
              <span>Three ways to stay.</span>
              <span>One happy pet.</span>
            </h2>
            <p className="ways__sub">Pick the kind of care that suits your pet best.</p>
          </div>

          <div className="ways__cards" onMouseLeave={() => setActive(0)}>
            {WAYS.map((w, i) => (
              <Link
                key={w.id}
                to={w.to}
                className={`wcard${active === i ? ' is-open' : ''}${w.accent ? ' wcard--accent' : ''}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
              >
                <span className="wcard__centre">{w.title}</span>

                <span className="wcard__mask wcard__mask--title">
                  <span className="wcard__title">{w.title}</span>
                </span>
                <span className="wcard__mask wcard__mask--desc">
                  <span className="wcard__desc">{w.desc}</span>
                </span>
                <span className="wcard__mask wcard__mask--tags">
                  <span className="wcard__tags">
                    {w.tags.map((t) => <span key={t} className="wcard__tag">{t}</span>)}
                  </span>
                </span>
                <span className="wcard__line" />
                <span className="wcard__mask wcard__mask--link">
                  <span className="wcard__link">{w.link}</span>
                </span>
                <span className="wcard__mask wcard__mask--arrow">
                  <img className="wcard__arrow" src={w.accent ? arrowOrange : arrow} alt="" draggable="false" />
                </span>
              </Link>
            ))}
          </div>

          <Footer />
        </div>
      </div>
    </section>
  )
}

/* ── Mobile: Figma accordion — tap a card to open it ───────────────────────── */
function PlusIcon() {
  return (
    <svg viewBox="0 0 14 14" width="14" height="14" fill="none" aria-hidden="true">
      <path d="M7 1v12M1 7h12" stroke="#fff6ed" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function WaysMobile() {
  const ref = useRef(null)
  const [active, setActive] = useState(0)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.ways__header > *, .mways__card, .ways__footer, .ways__divider', {
        y: 36,
        autoAlpha: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.1,
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: ref.current, start: 'top 70%', once: true },
      })
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} id="ways" className="ways ways--mobile" aria-labelledby="ways-title">
      <div className="ways__bg ways__bg--mobile is-on" aria-hidden="true">
        <img src={bgMobile} alt="" draggable="false" />
      </div>
      <div className="ways__scrim" />

      <div className="ways__content">
        <div className="ways__header">
          <p className="ways__eyebrow">Ways to stay</p>
          <h2 id="ways-title" className="ways__title">
            <span>Three ways to stay.</span>
            <span>One happy pet.</span>
          </h2>
          <p className="ways__sub">Pick the kind of care that suits your pet best.</p>
        </div>

        <div className="mways">
          {WAYS.map((w, i) => {
            const open = active === i
            return (
              <div
                key={w.id}
                className={`mways__card${open ? ' is-open' : ''}${w.accent ? ' wcard--accent' : ''}`}
              >
                <button
                  type="button"
                  className="mways__head"
                  aria-expanded={open}
                  onClick={() => setActive(i)}
                >
                  <span className="mways__title">{w.title}</span>
                  <span className="mways__plus"><PlusIcon /></span>
                </button>
                <div className="mways__body">
                  <div className="mways__inner">
                    <p className="mways__desc">{w.desc}</p>
                    <div className="mways__tags">
                      {w.tags.map((t) => <span key={t} className="wcard__tag">{t}</span>)}
                    </div>
                    <div className="mways__line" />
                    <Link to={w.to} className="mways__link">
                      <span>{w.link}</span>
                      <img src={w.accent ? arrowOrange : arrow} alt="" draggable="false" />
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <Footer mobile />
      </div>
    </section>
  )
}

export default function WaysSection() {
  const mobile = useIsMobile()
  return mobile ? <WaysMobile /> : <WaysDesktop />
}
