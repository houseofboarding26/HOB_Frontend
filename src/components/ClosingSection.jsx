import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import useIsMobile from '../hooks/useIsMobile'
import { gsap, ScrollTrigger } from '../utils/gsap'
import './ClosingSection.css'

import ph1 from '../assets/closing/ph-1.jpg'
import ph2 from '../assets/closing/ph-2.jpg'
import ph3 from '../assets/closing/ph-3.jpg'
import ph4 from '../assets/closing/ph-4.jpg'
import ph5 from '../assets/closing/ph-5.jpg'
import paw from '../assets/closing/paw.svg'
import dot from '../assets/closing/dot.svg'

const MIN_SCALE = 0.5
const MAX_SCALE = 1 // Figma size: the 1440 design is never enlarged

// Figma "Snapshot strip": outer box (left/top/w/h) + tilt. photo = how the 196px photo is cropped.
const DESKTOP_ITEMS = [
  { kind: 'photo', img: ph1, cap: 'First sleepover', left: 84.46, top: 24, w: 254.334, h: 361.134, rot: 6, crop: { l: '0.03%', t: '-0.15%', w: '99.95%', h: '114.31%' } },
  { kind: 'photo', img: ph2, cap: 'Peanut\'s drop-off day', left: 300, top: 4.83, w: 248.796, h: 357.88, rot: -5 },
  { kind: 'note', left: 455.34, top: -20, w: 374.438, h: 432.308, rot: 2 },
  { kind: 'photo', img: ph5, cap: 'Reunion hugs', left: 806.28, top: 24, w: 243.181, h: 354.518, rot: 4 },
  { kind: 'photo', img: ph4, cap: 'New best friend', left: 1010, top: -2.81, w: 259.796, h: 364.277, rot: -7, crop: { l: '-43.48%', t: '0', w: '149.93%', h: '100%' } },
  { kind: 'photo', img: ph3, cap: 'Home stay, day one', left: 1152.21, top: 24, w: 237.493, h: 351.048, rot: 3 },
]

const MOBILE_ITEMS = [
  { kind: 'photo', img: ph5, cap: 'Reunion hugs', left: 6, top: 37.18, w: 164.205, h: 236.201, rot: 5, scale: 0.66 },
  { kind: 'photo', img: ph4, cap: 'New best friend', left: 259.24, top: 49.84, w: 164.205, h: 236.201, rot: -5, scale: 0.66, crop: { l: '-43.48%', t: '0', w: '149.93%', h: '100%' } },
  { kind: 'note', left: 70.03, top: 17.4, w: 247.129, h: 285.323, rot: 2, scale: 0.66 },
]

function Photo({ item }) {
  const crop = item.crop || { l: '0', t: '0', w: '100%', h: '100%' }
  return (
    <div className="closing__polaroid">
      <div className="closing__photo">
        <img src={item.img} alt="" draggable="false" style={{ left: crop.l, top: crop.t, width: crop.w, height: crop.h }} />
      </div>
      <span className="closing__caption">{item.cap}</span>
    </div>
  )
}

function Note() {
  return (
    <div className="closing__noteWrap">
      <div className="closing__note">
        <div className="closing__dots">
          {Array.from({ length: 11 }).map((_, i) => (
            <img key={i} src={dot} alt="" draggable="false" style={{ left: 23 + i * 21.5 }} />
          ))}
        </div>
        <p>
          House of Boarding<br />
          +91 74989 59039<br />
          support@houseofboarding.com<br />
          <br />
          Nagpur · Bhopal · Delhi<br />
          Indore · Raipur · Hyderabad
        </p>
      </div>
      <div className="closing__stickerBox">
        <div className="closing__sticker">
          <img src={paw} alt="" draggable="false" />
          <span>say woof!</span>
        </div>
      </div>
    </div>
  )
}

export default function ClosingSection() {
  const mobile = useIsMobile()
  const ref = useRef(null)
  const size = mobile ? { w: 430, h: 474 } : { w: 1440, h: 660 } // desktop: +40px air between the button and the polaroids
  const items = mobile ? MOBILE_ITEMS : DESKTOP_ITEMS

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const applyScale = () => {
      const s = el.clientWidth / size.w
      el.style.setProperty('--closing-scale', (mobile ? s : Math.min(MAX_SCALE, Math.max(MIN_SCALE, s))).toFixed(4))
    }
    applyScale()
    const ro = new ResizeObserver(() => { applyScale(); ScrollTrigger.refresh() })
    ro.observe(el)

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: 'top 70%', once: true },
        defaults: { ease: 'power3.out' },
      })
      tl.from('.closing__line, .closing__cta', { y: 50, autoAlpha: 0, duration: 1, stagger: 0.12, clearProps: 'transform,opacity,visibility' })
        .from('.closing__item', { y: mobile ? 120 : 170, duration: 1.1, stagger: 0.09, clearProps: 'transform' }, 0.3)
    }, el)
    return () => { ro.disconnect(); ctx.revert() }
  }, [mobile, size.w])

  return (
    <section
      ref={ref}
      className={`closing${mobile ? ' closing--mobile' : ''}`}
      style={{ '--closing-w': size.w, '--closing-h': size.h }}
      aria-labelledby="closing-title"
    >
      <div className="closing__canvas">
        <h2 id="closing-title" className="closing__title">
          <span className="closing__line">Go enjoy your trip.</span>
          <span className="closing__line">They’ve got plans of their own.</span>
        </h2>

        <Link to="/hosts" className="closing__cta">Find a stay</Link>

        <div className="closing__strip">
          {items.map((it, i) => (
            <div
              key={i}
              className="closing__item"
              style={{ left: it.left, top: it.top, width: it.w, height: it.h }}
            >
              <div
                className={`closing__tilt closing__tilt--${it.kind}`}
                style={{ transform: `rotate(${it.rot}deg)${it.scale ? ` scale(${it.scale})` : ''}` }}
              >
                {it.kind === 'note' ? <Note /> : <Photo item={it} />}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
