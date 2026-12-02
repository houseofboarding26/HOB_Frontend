import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useIsMobile from '../hooks/useIsMobile'
import './FindHomeSection.css'

import pets from '../assets/search/pets.png'
import petShadows from '../assets/search/pet-shadows.svg'
import glowA from '../assets/search/glow-a.svg'
import glowB from '../assets/search/glow-b.svg'
import mPetShadows from '../assets/search/m-pet-shadows.svg'
import mGlowA from '../assets/search/m-glow-a.svg'
import mGlowB from '../assets/search/m-glow-b.svg'
import mPattern from '../assets/search/m-pattern.svg'

const DESKTOP_W = 1440
const MOBILE_W = 430
const MIN_SCALE = 0.5
const MAX_SCALE = 1.3

const PET_TYPES = [
  { id: 'dogs', label: 'Dogs' },
  { id: 'cats', label: 'Cats' },
  { id: 'birds', label: 'Birds' },
  { id: 'small', label: 'Small pets' },
]
const STAY_TYPES = [
  { id: 'homestay', label: 'Home stay' },
  { id: 'professional', label: 'Professional boarding' },
]

// Soft light blobs inside the card (Figma: rotated ellipse svgs that bleed out of their layer)
const GLOWS = {
  desktop: [
    { src: glowA, left: -68.28, top: 57.97, size: 599.434, inner: 587.424, rot: -178.82 },
    { src: glowB, left: 9.02, top: 16.75, size: 445.469, inner: 442.259, rot: 179.58 },
  ],
  mobile: [
    { src: mGlowA, left: -57.39, top: 48.72, size: 503.834, inner: 493.74, rot: -178.82 },
    { src: mGlowB, left: 7.58, top: 14.08, size: 374.424, inner: 371.727, rot: 179.58 },
  ],
}

function Chevron() {
  return (
    <svg className="find__chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 9l7 7 7-7" stroke="#180e04" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function TextField({ id, label, placeholder, value, onChange }) {
  return (
    <div className="find__field">
      <label className="find__label" htmlFor={id}>{label}</label>
      <div className="find__select find__select--text">
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete="off"
          className={value ? 'is-filled' : ''}
        />
      </div>
    </div>
  )
}

function Field({ id, label, placeholder, value, onChange, options }) {
  return (
    <div className="find__field">
      <label className="find__label" htmlFor={id}>{label}</label>
      <div className="find__select">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={value ? 'is-filled' : ''}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>{o.label}</option>
          ))}
        </select>
        <Chevron />
      </div>
    </div>
  )
}

export default function FindHomeSection() {
  const ref = useRef(null)
  const navigate = useNavigate()
  const mobile = useIsMobile()
  const [location, setLocation] = useState('')
  const [pet, setPet] = useState('')
  const [stay, setStay] = useState('')

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const update = () => {
      const w = el.clientWidth
      const s = mobile
        ? w / MOBILE_W
        : Math.min(MAX_SCALE, Math.max(MIN_SCALE, w / DESKTOP_W))
      el.style.setProperty('--find-scale', s.toFixed(4))
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [mobile])

  const onSubmit = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (location.trim()) params.set('city', location.trim())
    if (pet) params.set('pet', pet)
    if (stay) params.set('stay', stay)
    const qs = params.toString()
    navigate(qs ? `/hosts?${qs}` : '/hosts')
  }

  const glows = mobile ? GLOWS.mobile : GLOWS.desktop

  return (
    <section
      ref={ref}
      className={`find${mobile ? ' find--mobile' : ''}`}
      aria-labelledby="find-title"
    >
      <div className="find__canvas">
        {mobile && (
          <>
            <img className="find__pattern find__pattern--a" src={mPattern} alt="" draggable="false" />
            <img className="find__pattern find__pattern--b" src={mPattern} alt="" draggable="false" />
          </>
        )}

        <h2 id="find-title" className="find__title">
          {(mobile
            ? ['You pick where and', 'when. We’ll find', 'them a second home.']
            : ['You pick where and', 'when. We’ll find them', 'a second home.']
          ).map((line) => <span key={line}>{line}</span>)}
        </h2>

        <div className="find__pets" aria-hidden="true">
          <img className="find__shadows" src={mobile ? mPetShadows : petShadows} alt="" draggable="false" />
          <img className="find__pets-img" src={pets} alt="" draggable="false" />
        </div>

        <form className="find__card" onSubmit={onSubmit}>
          <span className="find__dot find__dot--tl" />
          <span className="find__dot find__dot--tr" />
          <span className="find__dot find__dot--bl" />
          <span className="find__dot find__dot--br" />

          {glows.map((g) => (
            <div
              key={g.src}
              className="find__glow"
              style={{ left: g.left, top: g.top, width: g.size, height: g.size }}
              aria-hidden="true"
            >
              <div className="find__glow-rot" style={{ width: g.inner, height: g.inner, transform: `rotate(${g.rot}deg)` }}>
                <span className="find__glow-bleed">
                  <img src={g.src} alt="" draggable="false" />
                </span>
              </div>
            </div>
          ))}
          <span className="find__fade" />

          <div className="find__form">
            <TextField id="find-location" label="Location" placeholder="Type your location"
              value={location} onChange={setLocation} />
            <Field id="find-pet" label="Pet type" placeholder="Select pet type"
              value={pet} onChange={setPet} options={PET_TYPES} />
            <Field id="find-stay" label="Stay type" placeholder="Select stay type"
              value={stay} onChange={setStay} options={STAY_TYPES} />
            <button type="submit" className="find__submit">Find home !</button>
          </div>
        </form>
      </div>
    </section>
  )
}
