import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import useIsMobile from '../hooks/useIsMobile'
import { useAuth } from '../context/AuthContext'
import { gsap, ScrollTrigger } from '../utils/gsap'
import './HostSection.css'

import grain from '../assets/photos/grain.jpg'
import park from '../assets/host/park.jpg'
import hound from '../assets/host/hound.gif'
import check from '../assets/host/check.svg'
import phone from '../assets/host/phone.svg'

const MIN_SCALE = 0.5
const MAX_SCALE = 1.3

const POINTS = ['Zero onboarding fee', '0% commission for your first 3 months', 'Paid every 15 days']
const PHONE = '+91 74989 59039'

export default function HostSection() {
  const mobile = useIsMobile()
  const { startBecomeHost } = useAuth()
  const ref = useRef(null)
  const size = mobile ? { w: 430, h: 1394 } : { w: 1440, h: 1097 }

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const applyScale = () => {
      const s = el.clientWidth / size.w
      el.style.setProperty('--host-scale', (mobile ? s : Math.min(MAX_SCALE, Math.max(MIN_SCALE, s))).toFixed(4))
    }
    applyScale()
    const ro = new ResizeObserver(() => { applyScale(); ScrollTrigger.refresh() })
    ro.observe(el)

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: 'top 65%', once: true },
        defaults: { ease: 'power3.out' },
      })
      tl.from('.host__eyebrow, .host__line, .host__para', { y: 44, autoAlpha: 0, duration: 0.9, stagger: 0.1, clearProps: 'transform,opacity,visibility' })
        .from('.host__point', { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.08, clearProps: 'transform,opacity,visibility' }, 0.5)
        .from('.host__cta, .host__call', { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.1, clearProps: 'transform,opacity,visibility' }, 0.75)
        .from('.host__photo', { autoAlpha: 0, scale: 1.04, duration: 1.2 }, 0.2)
        .from('.host__hound', { autoAlpha: 0, y: 40, duration: 1 }, 0.7)
    }, el)
    return () => { ro.disconnect(); ctx.revert() }
  }, [mobile, size.w])

  return (
    <section
      ref={ref}
      id="host"
      className={`host${mobile ? ' host--mobile' : ''}`}
      style={{ '--host-w': size.w, '--host-h': size.h }}
      aria-labelledby="host-title"
    >
      <div className="host__canvas">
        <img className="host__grain" src={grain} alt="" draggable="false" />

        <p className="host__eyebrow">{mobile ? 'For hosts' : 'For Host'}</p>

        <h2 id="host-title" className="host__title">
          <span className="host__line">Love pets? Let’s</span>
          <span className="host__line">make it pay.</span>
        </h2>

        <p className="host__para">
          Whether you have a spare room and a big heart or run a full boarding centre, House of
          Boarding connects you with pet parents near you who need someone they can trust. You set
          your price and your rules. We bring the bookings.
        </p>

        <ul className="host__points">
          {POINTS.map((p) => (
            <li key={p} className="host__point">
              <img src={check} alt="" draggable="false" />
              <span>{p}</span>
            </li>
          ))}
        </ul>

        <Link to={startBecomeHost()} className="host__cta">Become a Host →</Link>

        <p className="host__call">
          <img src={phone} alt="" draggable="false" />
          <span>
            Prefer to talk?{' '}
            <a href={`tel:${PHONE.replace(/\s/g, '')}`}>Call our partner team: {PHONE}</a>
          </span>
        </p>

        <div className="host__photo">
          <img src={park} alt="" draggable="false" />
        </div>
        <div className="host__hound">
          <img src={hound} alt="" draggable="false" />
        </div>
      </div>
    </section>
  )
}
