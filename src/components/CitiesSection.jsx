import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import useIsMobile from '../hooks/useIsMobile'
import { gsap, ScrollTrigger } from '../utils/gsap'
import './CitiesSection.css'

import grain from '../assets/cities/grain.jpg'
import pin from '../assets/cities/pin.svg'
import hamster from '../assets/cities/hamster.gif'
import dog from '../assets/cities/dog.gif'
import cat from '../assets/cities/cat.gif'

const MIN_SCALE = 0.5
const MAX_SCALE = 1.3

const CITIES = [
  { name: 'Nagpur', color: '#fce3d3' },
  { name: 'Bhopal', color: '#fbf0c9' },
  { name: 'Delhi', color: '#ddf1e2' },
  { name: 'Indore', color: '#dcebf7' },
  { name: 'Raipur', color: '#e8e1f5' },
  { name: 'Hyderabad', color: '#f9dde3' },
]

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const SIZE = { desktop: { w: 1440, h: 963 }, mobile: { w: 430, h: 933 } }

export default function CitiesSection() {
  const mobile = useIsMobile()
  const ref = useRef(null)
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const size = mobile ? SIZE.mobile : SIZE.desktop

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined

    const applyScale = () => {
      const s = el.clientWidth / size.w
      const v = mobile ? s : Math.min(MAX_SCALE, Math.max(MIN_SCALE, s))
      el.style.setProperty('--cities-scale', v.toFixed(4))
    }
    applyScale()
    const ro = new ResizeObserver(() => { applyScale(); ScrollTrigger.refresh() })
    ro.observe(el)

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: 'top 65%', once: true },
        defaults: { ease: 'power3.out' },
      })
      tl.from('.cities__line', { y: 60, autoAlpha: 0, duration: 1, stagger: 0.12 })
        .from('.cities__para', { y: 30, autoAlpha: 0, duration: 0.8 }, 0.35)
        .from('.cities__chip', { y: 28, scale: 0.9, autoAlpha: 0, duration: 0.7, stagger: 0.07, clearProps: 'transform,opacity,visibility' }, 0.5)
        .from('.cities__notify', { y: 40, autoAlpha: 0, duration: 0.9 }, 0.85)
        .from('.cities__critter', { autoAlpha: 0, y: 30, duration: 1, stagger: 0.15 }, 0.6)
    }, el)

    return () => {
      ro.disconnect()
      ctx.revert()
    }
  }, [mobile, size.w])

  const onSubmit = async (e) => {
    e.preventDefault()
    const value = email.trim()
    if (!EMAIL_RE.test(value)) {
      toast.error('Please enter a valid email address.')
      return
    }
    setBusy(true)
    try {
      // TODO: connect to the backend "notify me" endpoint once it exists
      // (there is no waitlist API in src/services yet).
      await new Promise((r) => setTimeout(r, 500))
      toast.success('Thanks! We’ll email you the day we arrive.')
      setEmail('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section
      ref={ref}
      id="cities"
      className={`cities${mobile ? ' cities--mobile' : ''}`}
      style={{ '--cities-w': size.w, '--cities-h': size.h }}
      aria-labelledby="cities-title"
    >
      <div className="cities__bg" aria-hidden="true">
        <img src={grain} alt="" draggable="false" />
      </div>

      <div className="cities__canvas">
        <h2 id="cities-title" className="cities__title">
          {(mobile
            ? ['Their second home', 'might be around', 'the corner.']
            : ['Their second home might be', 'around the corner.']
          ).map((line) => <span key={line} className="cities__line">{line}</span>)}
        </h2>

        <p className="cities__para">
          House of Boarding is now live in six cities. Pick yours to browse verified hosts in
          your area, see what each one offers, and book a stay just a short drive from home.
        </p>

        <div className="cities__content">
          <ul className="cities__chips">
            {CITIES.map((c) => (
              <li key={c.name}>
                <Link
                  to={`/hosts?city=${encodeURIComponent(c.name)}`}
                  className="cities__chip"
                  style={{ background: c.color }}
                >
                  <img src={pin} alt="" draggable="false" />
                  <span>{c.name}</span>
                </Link>
              </li>
            ))}
          </ul>

          <form className="cities__notify" onSubmit={onSubmit} noValidate>
            <h3>Not in your city yet?</h3>
            <p className="cities__notify-sub">Leave your email and we&apos;ll tell you the day we arrive.</p>
            <div className="cities__form">
              <input
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                autoComplete="email"
                aria-label="Email address"
              />
              <button type="submit" disabled={busy}>{busy ? 'Sending…' : 'Notify me'}</button>
            </div>
            <p className="cities__note">One email when we land. No spam, ever.</p>
          </form>
        </div>

        <img className="cities__critter cities__hamster" src={hamster} alt="" draggable="false" />
        <img className="cities__critter cities__dog" src={dog} alt="" draggable="false" />
        {!mobile && <img className="cities__critter cities__cat" src={cat} alt="" draggable="false" />}
      </div>

    </section>
  )
}
