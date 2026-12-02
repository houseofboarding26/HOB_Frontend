import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import useIsMobile from '../hooks/useIsMobile'
import { gsap, ScrollTrigger } from '../utils/gsap'
import './ReviewsSection.css'

import grain from '../assets/safety/grain.jpg'
import hole from '../assets/reviews/hole.svg'
import stars from '../assets/reviews/stars.svg'
import ringA from '../assets/reviews/ring-a.svg'
import ringB from '../assets/reviews/ring-b.svg'
import ringC from '../assets/reviews/ring-c.svg'
import prevIcon from '../assets/reviews/prev.svg'
import nextIcon from '../assets/reviews/next.svg'
import petRabbit from '../assets/reviews/pet-rabbit.svg'
import petDog from '../assets/reviews/pet-dog.svg'
import petParrot from '../assets/reviews/pet-parrot.svg'
import petHamster from '../assets/reviews/pet-hamster.svg'
import petCat from '../assets/reviews/pet-cat.svg'
import avAnanya from '../assets/reviews/av-ananya.jpg'
import avRohan from '../assets/reviews/av-rohan.jpg'
import avKavya from '../assets/reviews/av-kavya.jpg'
import avPriya from '../assets/reviews/av-priya.jpg'
import avArjun from '../assets/reviews/av-arjun.jpg'
import avSneha from '../assets/reviews/av-sneha.jpg'

const AUTOPLAY_MS = 4500
const MIN_SCALE = 0.5
const MAX_SCALE = 1.3

const REVIEWS = [
  { n: '01', text: 'First time leaving Bruno for a week and I was a mess. Our host sent photos every few hours, walks, naps, belly rubs. By day two I actually started enjoying my trip.', name: 'Ananya, Bangalore', pet: 'Bruno · Dog', avatar: avAnanya, icon: petDog, ring: ringA },
  { n: '02', text: 'Mishti hates strangers, so I expected her hiding under the bed all week. Instead she claimed the sunniest window in the house and refused to leave. Our host was so patient.', name: 'Rohan, Bhopal', pet: 'Mishti · Cat', avatar: avRohan, icon: petCat, ring: ringB },
  { n: '03', text: 'Nobody takes hamsters, so I was nervous. Our host kept Peanut\'s cage away from noise and knew his 2 am wheel routine better than we do. He came back healthy and chubby.', name: 'Kavya, Raipur', pet: 'Peanut · Hamster', avatar: avKavya, icon: petHamster, ring: ringC },
  { n: '04', text: 'Mithu is fussy about food and hates silence. Our host played old Hindi songs for him every morning. He came back chirpier than ever, with a new word we\'re still decoding.', name: 'Priya, Indore', pet: 'Mithu · Parrot', avatar: avPriya, icon: petParrot, ring: ringC },
  { n: '05', text: 'Booked a last-minute stay the night before a work trip. The host met Coco, sorted her diet and walks, and sent videos daily. Three new friends, one long nap. Ten on ten.', name: 'Arjun, Delhi', pet: 'Coco · Dog', avatar: avArjun, icon: petDog, ring: ringC },
  { n: '06', text: 'Bun-bun is shy and gets stressed easily. Our host gave her a quiet corner, fresh greens and a strict carrot schedule. She came home calm, happy and slightly spoilt.', name: 'Sneha, Hyderabad', pet: 'Bun-bun · Rabbit', avatar: avSneha, icon: petRabbit, ring: ringA },
]

// Figma "Testimonial hanger": slot offsets from the active card, in design px
// x = distance of the card's centre from the middle; r = tilt (hangs from its string)
const SLOTS = {
  '-2': { x: -733, s: 0.82, o: 0.56, r: 1 },
  '-1': { x: -345, s: 0.843, o: 0.78, r: -2.5 },
  '0': { x: 0, s: 1, o: 1, r: 0 },
  '1': { x: 358, s: 0.843, o: 0.78, r: -2 },
  '2': { x: 697, s: 0.82, o: 0.56, r: 2.5 },
  '3': { x: 1060, s: 0.82, o: 0, r: -1.5 },
}

// Figma "State=Next 0x": while the ring advances every card arrives at its new slot
// already swinging — these are the tilts (deg) it carries at that moment, per new slot.
// Going backwards ("State=Prev") mirrors them.
const ARRIVAL_TILT = { '-2': -8, '-1': -11.5, '0': -9, '1': -11, '2': -6.5, '3': -10.5 }

const slotFor = (i, active) => {
  const n = REVIEWS.length
  const off = ((((i - active + 2) % n) + n) % n) - 2 // -2 … 3
  return { off, ...SLOTS[String(off)] }
}

export default function ReviewsSection() {
  const mobile = useIsMobile()
  const ref = useRef(null)
  const prevActive = useRef(0)
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [inView, setInView] = useState(false)
  const swings = useRef([])
  const size = mobile ? { w: 430, h: 773 } : { w: 1440, h: 1082 }

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const applyScale = () => {
      const s = el.clientWidth / size.w
      el.style.setProperty('--rev-scale', (mobile ? s : Math.min(MAX_SCALE, Math.max(MIN_SCALE, s))).toFixed(4))
    }
    applyScale()
    const ro = new ResizeObserver(() => { applyScale(); ScrollTrigger.refresh() })
    ro.observe(el)

    const ctx = gsap.context(() => {
      gsap.from('.rev__line, .rev__bar > *', {
        y: 50, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.1,
        scrollTrigger: { trigger: el, start: 'top 70%', once: true },
      })
    }, el)
    return () => { ro.disconnect(); ctx.revert() }
  }, [mobile, size.w])

  // glide the hangers to their slots whenever the active review changes
  useLayoutEffect(() => {
    const cards = ref.current?.querySelectorAll('.rev__hanger')
    if (!cards) return
    const first = prevActive.current === active && !ref.current.dataset.ready
    cards.forEach((card, i) => {
      const t = slotFor(i, active)
      const was = slotFor(i, prevActive.current)
      const vars = { x: t.x, scale: t.s, rotation: t.r, opacity: t.o }
      if (first) {
        gsap.set(card, { ...vars, transformOrigin: '50% 0', zIndex: 10 - Math.abs(t.off) })
      } else if (Math.abs(t.off - was.off) > 3) {
        // wrapping round the ring: jump while it is off-screen
        gsap.set(card, { ...vars, transformOrigin: '50% 0', zIndex: 10 - Math.abs(t.off) })
      } else {
        const n = REVIEWS.length
        const dir = ((active - prevActive.current + n) % n) <= n / 2 ? 1 : -1
        gsap.set(card, { zIndex: 10 - Math.abs(t.off) })
        gsap.killTweensOf(card)
        // slide + fade + shrink into the new slot…
        gsap.to(card, { x: t.x, scale: t.s, opacity: t.o, duration: 0.8, ease: 'power3.out' })
        // …while swinging: first to the "Next" tilt, then a damped swing back to rest
        gsap.timeline()
          .to(card, { rotation: ARRIVAL_TILT[String(t.off)] * dir, duration: 0.5, ease: 'power2.out' })
          .to(card, { rotation: t.r, duration: 1.9, ease: 'elastic.out(1, 0.38)' })
      }
    })
    ref.current.dataset.ready = '1'
    prevActive.current = active
  }, [active, mobile])

  // the active card hangs from its string: it swings a little, settling into a gentle sway
  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return undefined
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    swings.current.forEach((t) => t.kill())
    swings.current = []
    root.querySelectorAll('.rev__hanger').forEach((hanger, i) => {
      const swing = hanger.querySelector('.rev__swing')
      if (slotFor(i, active).off !== 0 || reduce) {
        gsap.to(swing, { rotation: 0, duration: 0.6, ease: 'power2.out', overwrite: 'auto' })
        return
      }
      const tl = gsap.timeline({ delay: 2.2 })
      tl.to(swing, { rotation: 1.4, duration: 1.4, ease: 'sine.inOut' })
        .to(swing, { rotation: -1.4, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1 })
      swings.current.push(tl)
    })
    return () => { swings.current.forEach((t) => t.kill()); swings.current = [] }
  }, [active, mobile])

  // loop: advance on its own while the section is on screen and not hovered
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (paused || !inView) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const id = setInterval(() => setActive((a) => (a + 1) % REVIEWS.length), AUTOPLAY_MS)
    return () => clearInterval(id)
  }, [paused, inView, active])

  const go = useCallback((d) => setActive((a) => (a + d + REVIEWS.length) % REVIEWS.length), [])

  const onKey = (e) => {
    if (e.key === 'ArrowLeft') go(-1)
    if (e.key === 'ArrowRight') go(1)
  }

  return (
    <section
      ref={ref}
      id="reviews"
      className={`rev${mobile ? ' rev--mobile' : ''}`}
      style={{ '--rev-w': size.w, '--rev-h': size.h }}
      aria-labelledby="rev-title"
      onKeyDown={onKey}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="rev__canvas">
        <img className="rev__grain" src={grain} alt="" draggable="false" />

        <h2 id="rev-title" className="rev__title">
          {(mobile
            ? ['Five stars from humans. Wagging approval from the rest.']
            : ['Five stars from humans. Wagging', 'approval from the rest.']
          ).map((l) => <span key={l} className="rev__line">{l}</span>)}
        </h2>

        <div className="rev__group">
          <div className="rev__bar">
            <span className="rev__label">In their words</span>
            <span className="rev__label rev__count">{REVIEWS[active].n} / 0{REVIEWS.length}</span>
          </div>
          <div className="rev__wire" />

          <div className="rev__track">
            {REVIEWS.map((r, i) => (
              <article
                key={r.n}
                className="rev__hanger"
                aria-hidden={slotFor(i, active).off !== 0}
                onClick={() => { const o = slotFor(i, active).off; if (o === -1 || o === 1) go(o) }}
              >
                <div className="rev__swing">
                <span className="rev__string" />
                <img className="rev__ring" src={r.ring} alt="" draggable="false" />
                <div className="rev__card">
                  <img className="rev__pet" src={r.icon} alt="" draggable="false" />
                  <img className="rev__hole" src={hole} alt="" draggable="false" />
                  <div className="rev__top">
                    <span>{r.n}</span>
                    <img src={stars} alt="5 stars" draggable="false" />
                  </div>
                  <p className="rev__quote">{r.text}</p>
                  <div className="rev__spacer" />
                  <div className="rev__divider" />
                  <div className="rev__who">
                    <img src={r.avatar} alt="" draggable="false" />
                    <div>
                      <strong>{r.name}</strong>
                      <span>{r.pet}</span>
                    </div>
                  </div>
                </div>
                </div>
              </article>
            ))}
          </div>

          <div className="rev__nav">
            <button type="button" onClick={() => go(-1)} aria-label="Previous review">
              <img src={prevIcon} alt="" draggable="false" />
            </button>
            <div className="rev__progress">
              <span style={{ width: `${((active + 1) / REVIEWS.length) * 100}%` }} />
            </div>
            <button type="button" onClick={() => go(1)} aria-label="Next review">
              <img src={nextIcon} alt="" draggable="false" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
