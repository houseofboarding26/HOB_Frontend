import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import useIsMobile from '../hooks/useIsMobile'
import { gsap, ScrollTrigger } from '../utils/gsap'
import './SafetySection.css'

import check from '../assets/safety/check.png'
import shield from '../assets/safety/shield.png'
import fileBox from '../assets/safety/file-box.png'
import medal from '../assets/safety/medal.png'
import lockKey from '../assets/safety/lock-key.png'

const DESKTOP = { w: 1440, h: 1015, scrollPerUnit: 1500 }
const MOBILE = { w: 430, h: 932, scrollPerUnit: 1100 }
const MIN_SCALE = 0.4
const MAX_SCALE = 1.3

// rot = final tilt (deg). d = desktop box, m = mobile box (Figma "scattered card")
const CARDS = [
  { id: 1, title: 'Every host verified.', text: 'ID and property checks before any host goes live.', icon: { img: check }, rot: 8,
    d: { left: 95, top: 139 }, m: { left: 14, top: 112 } },
  { id: 2, title: 'A signed safety form', mTitle: 'A signed safety form.', text: 'At every check-in, protecting your pet, you and your host.', icon: { img: shield }, rot: -5,
    d: { left: 30, top: 416 }, m: { left: 14, top: 668 } },
  { id: 3, title: 'Your pet\'s needs, on file.', text: 'Medical, vaccination and behaviour details shared before a host accepts.', icon: { img: fileBox }, rot: 4,
    d: { left: 165, top: 675 }, m: { left: 144, top: 706 } },
  { id: 4, title: 'Experienced with your pet type.', text: 'Hosts only accept the pets they have solid, hands-on experience caring for.', icon: { img: medal, tilt: -7 }, rot: -6,
    d: { left: 1080, top: 100 }, m: { left: 274, top: 108 } },
  { id: 5, title: 'A real Trust & Safety team.', text: 'People, not a chatbot, for any concern.', icon: { emoji: '👥' }, rot: 6,
    d: { left: 1150, top: 406 }, m: { left: 274, top: 664 } },
  { id: 6, title: 'Your documents, protected.', text: 'Encrypted, and used only for verification.', icon: { img: lockKey }, rot: -4,
    d: { left: 1000, top: 686 }, m: { left: 144, top: 150 } },
]

// where the cards sit while they are still one pile (small offsets, tilt = their own)
const PILE = [
  { r: -9, x: -10, y: 6 },
  { r: 6, x: 8, y: -8 },
  { r: -3, x: -4, y: 10 },
  { r: 10, x: 12, y: 2 },
  { r: -6, x: 0, y: -4 },
  { r: 3, x: 6, y: 8 },
]

function Icon({ icon }) {
  if (icon.emoji) return <span className="safety__emoji">{icon.emoji}</span>
  return (
    <img
      src={icon.img}
      alt=""
      draggable="false"
      style={icon.tilt ? { transform: `rotate(${icon.tilt}deg)` } : undefined}
    />
  )
}

export default function SafetySection() {
  const mobile = useIsMobile()
  const root = useRef(null)
  const pin = useRef(null)
  const spec = mobile ? MOBILE : DESKTOP

  useLayoutEffect(() => {
    const el = root.current
    const pinEl = pin.current
    if (!el || !pinEl) return undefined

    // fit the whole design inside the viewport so nothing is cropped while pinned
    const scaleNow = () => {
      const s = Math.min(el.clientWidth / spec.w, window.innerHeight / spec.h)
      return Math.min(MAX_SCALE, Math.max(MIN_SCALE, s))
    }
    const applyScale = () => {
      el.style.setProperty('--safety-scale', scaleNow().toFixed(4))
      el.style.setProperty('--safety-vh', `${window.innerHeight}px`)
    }
    applyScale()
    const onResize = () => { applyScale(); ScrollTrigger.refresh() }
    const ro = new ResizeObserver(onResize)
    ro.observe(el)
    window.addEventListener('resize', onResize)

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray('.safety__card')
      const centre = { x: spec.w / 2, y: spec.h / 2 }
      const text = pinEl.querySelector('.safety__centre')

      // 1) everything starts as one pile in the middle, copy hidden
      cards.forEach((card, i) => {
        const c = CARDS[i]
        const box = mobile ? c.m : c.d
        const w = card.offsetWidth
        const h = card.offsetHeight
        gsap.set(card, {
          x: centre.x - (box.left + w / 2) + PILE[i].x * (mobile ? 0.6 : 1),
          y: centre.y - (box.top + h / 2) + PILE[i].y * (mobile ? 0.6 : 1),
          rotation: c.rot, // tilt never animates: the cards slide, they do not spin
          scale: 0.92,
          zIndex: CARDS.length - i,
        })
      })
      gsap.set(text, { autoAlpha: 0, y: 60, scale: 0.96 })

      // 2) scrolling deals the cards out to their places, then the copy arrives
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: pinEl,
          start: 'top top', // plays only once the section has fully scrolled into view
          end: () => `+=${Math.round(spec.scrollPerUnit * scaleNow())}`,
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      tl.to({}, { duration: 0.12 }) // let the pile sit for a beat
      cards.forEach((card, i) => {
        tl.to(card, {
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.55,
          ease: 'power3.out',
        }, 0.12 + i * 0.09)
      })
      tl.to(text, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: 'power2.out' }, 0.62)
      tl.to({}, { duration: 0.2 }) // hold the finished layout
    }, el)

    return () => {
      ro.disconnect()
      window.removeEventListener('resize', onResize)
      ctx.revert()
    }
  }, [mobile, spec])

  return (
    <section
      ref={root}
      id="safety"
      className={`safety${mobile ? ' safety--mobile' : ''}`}
      style={{ '--safety-w': spec.w, '--safety-h': spec.h }}
      aria-labelledby="safety-title"
    >
      <div ref={pin} className="safety__pin">
        <div className="safety__canvas">

          <div className="safety__centre">
            <p className="safety__kicker">THE HOUSE OF BOARDING SAFETY PROMISE</p>
            <h2 id="safety-title" className="safety__title">
              Belly rubs come standard. So does the paperwork.
            </h2>
            <p className="safety__lead">
              Love is the reason, process is the proof: every stay runs on the
              same six safeguards. No exceptions.
            </p>
            <Link to="/safety-policy" className="safety__link">How we verify hosts →</Link>
          </div>

          {CARDS.map((c) => {
            const box = mobile ? c.m : c.d
            return (
              <article
                key={c.id}
                className="safety__card"
                style={{ left: box.left, top: box.top }}
              >
                <div className="safety__icon"><Icon icon={c.icon} /></div>
                <div className="safety__copy">
                  <h3>{mobile && c.mTitle ? c.mTitle : c.title}</h3>
                  <p>{c.text}</p>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
