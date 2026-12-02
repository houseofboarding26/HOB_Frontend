import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import useIsMobile from '../hooks/useIsMobile'
import { gsap, ScrollTrigger } from '../utils/gsap'
import './PhotosSection.css'

import grain from '../assets/photos/grain.jpg'
import p1 from '../assets/photos/p1.jpg'
import p2 from '../assets/photos/p2.jpg'
import p3 from '../assets/photos/p3.jpg'
import p4 from '../assets/photos/p4.jpg'
import p5 from '../assets/photos/p5.jpg'
import p6 from '../assets/photos/p6.jpg'
import p7 from '../assets/photos/p7.jpg'

const MIN_SCALE = 0.5
const MAX_SCALE = 1.3

const COPY =
  'The Host must provide the Pet Parent with 3 to 4 real-time photos/ videos updates for each day of the boarding period, showing the pet’s activities. Each photos/ videos must be stamped with the actual time and location at which it was taken, and photos/ videos captured earlier or saved from a previous day are not permitted. This requirement applies throughout the pet’s stay at the Host’s facility.'

// Figma "Polaroid stack": outer box (left/top/w/h) + unrotated card size + tilt.
// Order = stacking order, polaroid 7 ends up on top.
const STACK = {
  desktop: {
    canvas: { w: 1440, h: 1097 },
    stack: { left: 730, top: 93, w: 629, h: 911 },
    card: { w: 470, h: 537 },
    layers: [
      { img: p1, left: 36.72, top: 173.91, w: 523.557, h: 583.187, rot: 6 },
      { img: p2, left: 75.34, top: 159.26, w: 506.314, h: 568.477, rot: -4 },
      { img: p3, left: 59.77, top: 181.07, w: 497.46, h: 560.862, rot: 3 },
      { img: p4, left: 68.53, top: 152.36, w: 531.941, h: 590.276, rot: -7 },
      { img: p5, left: 24.42, top: 168.91, w: 540.162, h: 597.185, rot: 8 },
      { img: p6, left: 66.99, top: 161.54, w: 515.014, h: 575.92, rot: -5 },
      { img: p7, left: 70.27, top: 178.96, w: 488.455, h: 553.076, rot: 2 },
    ],
  },
  mobile: {
    canvas: { w: 430, h: 1070 },
    // flow layout on mobile: the stack is a normal block under the button, so the
    // layer tops are measured from the stack's own top (Figma tops − 96.1)
    stack: { left: 16, top: 600.84, w: 398, h: 436.9 },
    card: { w: 297.676, h: 340.11 },
    layers: [
      { img: p1, left: 23.26, top: 13.64, w: 331.596, h: 369.363, rot: 6 },
      { img: p2, left: 47.72, top: 4.37, w: 320.676, h: 360.047, rot: -4 },
      { img: p3, left: 37.86, top: 18.18, w: 315.068, h: 355.223, rot: 3 },
      { img: p4, left: 43.4, top: 0, w: 336.906, h: 373.853, rot: -7 },
      { img: p5, left: 15.47, top: 10.48, w: 342.113, h: 378.229, rot: 8 },
      { img: p6, left: 42.43, top: 5.81, w: 326.186, h: 364.76, rot: -5 },
      { img: p7, left: 44.51, top: 16.85, w: 309.364, h: 350.292, rot: 2 },
    ],
  },
}

// Figma timeline (18 s loop): polaroids 2–7 drop in one after another, 2.5 s apart,
// each sliding 28 px down into place while fading in over 0.4 s.
const STEP = 1.5
const LOOP = 18

export default function PhotosSection() {
  const mobile = useIsMobile()
  const ref = useRef(null)
  const spec = mobile ? STACK.mobile : STACK.desktop

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined

    const applyScale = () => {
      const s = el.clientWidth / spec.canvas.w
      const v = mobile ? s : Math.min(MAX_SCALE, Math.max(MIN_SCALE, s))
      el.style.setProperty('--photos-scale', v.toFixed(4))
    }
    applyScale()
    const ro = new ResizeObserver(() => { applyScale(); ScrollTrigger.refresh() })
    ro.observe(el)

    const ctx = gsap.context(() => {
      const layers = gsap.utils.toArray('.photos__layer')
      const dropping = layers.slice(1)

      // copy rises in when the section arrives
      gsap.from('.photos__line, .photos__copy, .photos__cta', {
        y: 44,
        autoAlpha: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.09,
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: el, start: 'top 70%', once: true },
      })

      // the photos: loops while the section is on screen
      const tl = gsap.timeline({ repeat: -1, paused: true })
      tl.set(dropping, { autoAlpha: 0, y: -28 }, 0)
      dropping.forEach((layer, i) => {
        tl.to(layer, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power4.out' }, STEP * (i + 1))
      })
      tl.to(dropping, { autoAlpha: 0, duration: 0.5, ease: 'power1.inOut' }, LOOP - 0.8)
      tl.to({}, { duration: 0.3 }, LOOP - 0.3)

      let first = true
      ScrollTrigger.create({
        trigger: el,
        start: 'top 60%',
        end: 'bottom 15%',
        onToggle: (self) => {
          if (self.isActive) {
            // first time: skip the idle gap so the first photo lands almost at once
            if (first) { tl.time(STEP - 1.1); first = false }
            tl.play()
          } else {
            tl.pause()
          }
        },
      })
    }, el)

    return () => {
      ro.disconnect()
      ctx.revert()
    }
  }, [mobile, spec])

  const { canvas, stack, card, layers } = spec

  return (
    <section
      ref={ref}
      className={`photos${mobile ? ' photos--mobile' : ''}`}
      style={{ '--photos-w': canvas.w, '--photos-h': canvas.h }}
      aria-labelledby="photos-title"
    >
      <div className="photos__canvas">
        <img className="photos__grain" src={grain} alt="" draggable="false" />

        <h2 id="photos-title" className="photos__title">
          <span className="photos__line photos__line--1">Yes, you’ll get</span>
          <span className="photos__line photos__line--2">photos.</span>
          <span className="photos__line photos__line--3">Probably</span>
          <span className="photos__line photos__line--4">too many.</span>
        </h2>

        <p className="photos__copy">{COPY}</p>
        <Link to="/hosts" className="photos__cta">Find their second home</Link>

        <div
          className="photos__stack"
          style={mobile ? undefined : { left: stack.left, top: stack.top, width: stack.w, height: stack.h }}
          aria-hidden="true"
        >
          {layers.map((l, i) => (
            <div
              key={i}
              className="photos__layer"
              style={{ left: l.left, top: l.top, width: l.w, height: l.h }}
            >
              <div
                className="photos__card"
                style={{ width: card.w, height: card.h, transform: `rotate(${l.rot}deg)` }}
              >
                <img src={l.img} alt="" draggable="false" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
