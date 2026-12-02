import { useLayoutEffect, useRef } from 'react'
import useIsMobile from '../hooks/useIsMobile'
import { gsap, ScrollTrigger } from '../utils/gsap'
import './StepsSection.css'

import step2 from '../assets/steps/step-2.png'
import step3 from '../assets/steps/step-3.png'
import step4 from '../assets/steps/step-4.png'
import arrowDown from '../assets/steps/arrow-down.svg'
import mMap from '../assets/steps/m-map.png'
import mPhoto2 from '../assets/steps/m-photo-2.png'
import mSticker2 from '../assets/steps/m-sticker-2.png'
import mPhoto3 from '../assets/steps/m-photo-3.png'
import mSticker3 from '../assets/steps/m-sticker-3.png'
import mPhoto4 from '../assets/steps/m-photo-4.png'
import mSticker4 from '../assets/steps/m-sticker-4.png'

const DESIGN_W = 1440
const MIN_SCALE = 0.5
const MAX_SCALE = 1.3
const PIN_H = 911 // design height of the pinned stage

const STEPS = [
  {
    title: 'Find your host.',
    body: [
      'Explore different homestays and professional boarding facilities based on your pet’s needs and preferences.',
      'Discover stays worth exploring.',
    ],
    image: mMap,
  },
  {
    title: 'Get to know your host.',
    body: [
      'Explore property details, host experience, facilities and house rules before choosing a stay.',
      'Know where your pet will stay.',
    ],
    image: step2,
  },
  {
    title: 'Prepare for their stay.',
    body: [
      'Share your pet’s medical history, vaccination and daily routine with your chosen host.',
      'Make their check-in easier.',
    ],
    image: step3,
  },
  {
    title: 'Keep in touch.',
    body: [
      'Stay updated with regular Real-time stamped photos and videos shared by your hospitality partner.',
      ' A little peace of mind, every day.',
    ],
    image: step4,
  },
]

const HEADING = 'Four steps. Zero guilt trips.'

function ScrollHint() {
  return (
    <div className="steps__hint">
      <span>scroll down</span>
      <img src={arrowDown} alt="" draggable="false" />
    </div>
  )
}

/* ── Desktop: pinned stage — text slides up, images cross-fade (GSAP) ───── */
const TEXT_TRAVEL = 160 // px the text travels up / in from below
const SCROLL_PER_STEP = 700 // design px of scrolling for one step change

function StepsDesktop() {
  const ref = useRef(null)
  const pinRef = useRef(null)

  useLayoutEffect(() => {
    const root = ref.current
    const pin = pinRef.current
    if (!root || !pin) return undefined

    const scaleNow = () => Math.min(MAX_SCALE, Math.max(MIN_SCALE, root.clientWidth / DESIGN_W))
    const applyScale = () => root.style.setProperty('--steps-scale', scaleNow().toFixed(4))
    applyScale()

    const ro = new ResizeObserver(() => { applyScale(); ScrollTrigger.refresh() })
    ro.observe(root)

    const ctx = gsap.context(() => {
      const slides = gsap.utils.toArray('.steps__slide')
      const texts = slides.map((s) => s.querySelector('.steps__content'))
      const images = slides.map((s) => s.querySelector('.steps__image'))
      const last = slides.length - 1

      gsap.set(texts.slice(1), { autoAlpha: 0, y: TEXT_TRAVEL })
      gsap.set(images.slice(1), { autoAlpha: 0, scale: 1.08 })

      // Everything is linear and tied 1:1 to the scrollbar (Lenis already
      // smooths the scroll itself), so the animation follows the wheel exactly.
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: pin,
          start: () => `top ${Math.min(0, window.innerHeight - pin.offsetHeight)}px`,
          end: () => `+=${Math.round(last * SCROLL_PER_STEP * scaleNow())}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      for (let i = 0; i < last; i += 1) {
        const at = i // one timeline unit per step, spanning the whole scroll range
        tl
          // text of the current step scrolls up and fades over the first 60 %
          .to(texts[i], { y: -TEXT_TRAVEL, autoAlpha: 0, duration: 0.6 }, at)
          // text of the next step rises into place over the last 60 %
          .to(texts[i + 1], { y: 0, autoAlpha: 1, duration: 0.6 }, at + 0.4)
          // images cross-fade across the full distance, so the fade amount
          // equals how far you have scrolled
          .to(images[i], { autoAlpha: 0, scale: 0.94, duration: 1 }, at)
          .to(images[i + 1], { autoAlpha: 1, scale: 1, duration: 1 }, at)
          // number pill rolls with the scroll
          .to('.steps__digits', { y: -24 * (i + 1), duration: 1 }, at)
      }

      // heading glides in when the section arrives
      gsap.from('.steps__title', {
        y: 60,
        autoAlpha: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 75%', once: true },
      })
    }, root)

    return () => {
      ro.disconnect()
      ctx.revert()
    }
  }, [])

  return (
    <section
      ref={ref}
      id="how-it-works"
      className="steps steps--desktop"
      style={{ '--steps-stage': PIN_H }}
      aria-labelledby="steps-title"
    >
      <div ref={pinRef} className="steps__pin">
        <div className="steps__canvas">
          <h2 id="steps-title" className="steps__title">{HEADING}</h2>

          <div className="steps__number" aria-hidden="true">
            <span>0</span>
            <span className="steps__counter">
              <span className="steps__digits">
                {STEPS.map((_, i) => <span key={i}>{i + 1}</span>)}
              </span>
            </span>
          </div>

          <div className="steps__cards">
            {STEPS.map((st) => (
              <article key={st.title} className="steps__slide">
                <div className="steps__content">
                  <div className="steps__text">
                    <h3>{st.title}</h3>
                    <div className="steps__body">
                      {st.body.map((p) => <p key={p}>{p}</p>)}
                    </div>
                  </div>
                  <ScrollHint />
                </div>
                <img className="steps__image" src={st.image} alt="" draggable="false" />
              </article>
            ))}
          </div>

          <div className="steps__divider" />
        </div>
      </div>
    </section>
  )
}

/* ── Mobile: simple stack, each step fades up when it enters ─────────────── */
function MobileMedia({ index }) {
  if (index === 0) {
    return (
      <div className="msteps__media msteps__media--map">
        <img src={mMap} alt="" draggable="false" />
      </div>
    )
  }
  const media = [
    null,
    { photo: mPhoto2, sticker: mSticker2, cls: 'msteps__sticker--2' },
    { photo: mPhoto3, sticker: mSticker3, cls: 'msteps__sticker--3' },
    { photo: mPhoto4, sticker: mSticker4, cls: 'msteps__sticker--4' },
  ][index]
  return (
    <div className="msteps__media">
      <img className="msteps__photo" src={media.photo} alt="" draggable="false" />
      <img className={`msteps__sticker ${media.cls}`} src={media.sticker} alt="" draggable="false" />
    </div>
  )
}

function StepsMobile() {
  const ref = useRef(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.msteps__title', {
        y: 40, autoAlpha: 0, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: '.msteps__title', start: 'top 88%', once: true },
      })

      gsap.utils.toArray('.msteps__step').forEach((step) => {
        const textBits = step.querySelectorAll('.msteps__num, h3, .msteps__body, .steps__hint')
        const media = step.querySelector('.msteps__media')
        const tl = gsap.timeline({
          scrollTrigger: { trigger: step, start: 'top 82%', once: true },
        })
        tl.from(textBits, { y: 36, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.09 })
          .from(media, { autoAlpha: 0, scale: 1.05, duration: 0.9, ease: 'power2.out' }, 0.25)
      })
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} id="how-it-works" className="steps steps--mobile msteps" aria-labelledby="steps-title">
      <h2 id="steps-title" className="msteps__title">{HEADING}</h2>
      <div className="msteps__list">
        {STEPS.map((st, i) => (
          <article key={st.title} className="msteps__step">
            <span className="msteps__num">{String(i + 1).padStart(2, '0')}</span>
            <h3>{st.title}</h3>
            <div className="msteps__body">
              {st.body.map((p) => <p key={p}>{p}</p>)}
            </div>
            {i === 0 && <ScrollHint />} {/* mobile: the hint only belongs to the first card */}
            <MobileMedia index={i} />
          </article>
        ))}
      </div>
    </section>
  )
}

export default function StepsSection() {
  const mobile = useIsMobile()
  return mobile ? <StepsMobile /> : <StepsDesktop />
}
