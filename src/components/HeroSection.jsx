import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import './HeroSection.css'
import useIsMobile from '../hooks/useIsMobile'

import dogGolden from '../assets/hero/dog-golden.png'
import dogDalmatian from '../assets/hero/dog-dalmatian.png'
import catBlack from '../assets/hero/cat-black.png'
import heartGold from '../assets/hero/heart-gold.png'
import heartGlow from '../assets/hero/heart-glow.png'

import patTR from '../assets/hero/fig-64fa1.svg'
import patTL from '../assets/hero/fig-1b951.svg'
import patR from '../assets/hero/fig-e41f0.svg'
import dogShadowGolden from '../assets/hero/fig-66a81.svg'
import catPawA from '../assets/hero/fig-32616.svg'
import catShadow from '../assets/hero/fig-0eb85.svg'
import dogShadowDalmatian from '../assets/hero/fig-654fe.svg'
import patTopMid from '../assets/hero/fig-063c1.svg'
import heartGlowRightShadow from '../assets/hero/fig-afb27.svg'
import patBL from '../assets/hero/fig-e61cb.svg'
import heartGlowLeftShadow from '../assets/hero/fig-d7636.svg'
import patBR from '../assets/hero/fig-3d036.svg'
import patBMidA from '../assets/hero/fig-5003f.svg'
import patBMidB from '../assets/hero/fig-400ed.svg'

import mPatA from '../assets/hero/m-ce433.svg'
import mPatB from '../assets/hero/m-60655.svg'
import mPatC from '../assets/hero/m-6c0b6.svg'
import mCatPaw from '../assets/hero/m-6ef1e.svg'
import mCatShadow from '../assets/hero/m-cd4db.svg'
import mDog2Shadow from '../assets/hero/m-eeedb.svg'
import mDog1Shadow from '../assets/hero/m-f7bb5.svg'
import mPatD from '../assets/hero/m-fef33.svg'
import mPatE from '../assets/hero/m-440bb.svg'

/*
  Everything below uses Figma "HOB 4 → hero section" coordinates (px).
  The 2013×1388 "stage" is positioned exactly like in Figma and the whole
  1440×1097 canvas is scaled to the viewport width (see --hero-scale).

  box   = bounding box (left, top, w, h) of the rotated layer
  inner = unrotated layer size (iw, ih) + rotation (rot) + optional flipY
  inset = svg bleed (top right bottom left, in %) – the svg is bigger than its layer
*/
const DESIGN_W = 1440
const MOBILE_W = 430
const MIN_SCALE = 0.5
const MAX_SCALE = 1.3

const DECOR = [
  // ── patterns ────────────────────────────────────────────────────────────
  { id: 'pat-tr', plain: true, left: 1434, top: 83, w: 326.127, h: 392, inset: '-13.77% -16.56%', svg: patTR },
  { id: 'pat-tl', plain: true, left: 114.27, top: 63.29, w: 387.456, h: 303.421, inset: '-1.18% -3.49%', svg: patTL },
  { id: 'pat-r', plain: true, left: 1308, top: 750, w: 452, h: 527, inset: '-10.25% -11.95%', svg: patR },
  { id: 'pat-top', left: 735, top: 105, w: 201.919, h: 175.774, iw: 151.945, ih: 182.636, rot: -97.96, inset: '-13.77% -16.56%', svg: patTopMid },
  { id: 'pat-bl', left: 81, top: 839, w: 454.55, h: 504.485, iw: 378.565, ih: 441.38, rot: -10.8, inset: '-10.25% -11.95%', svg: patBL },
  { id: 'pat-br', left: 1087, top: 1021, w: 317.991, h: 302.615, iw: 212.941, ih: 248.274, rot: -62.92, inset: '-10.25% -11.95%', svg: patBR },
  { id: 'pat-bm-a', left: 723.01, top: 992, w: 433.389, h: 377.274, iw: 326.127, ih: 392, rot: -97.96, inset: '-13.77% -16.56%', svg: patBMidA },
  { id: 'pat-bm-b', left: 707, top: 1058.93, w: 187.084, h: 162.861, iw: 140.782, ih: 169.218, rot: -97.96, inset: '-13.77% -16.56%', svg: patBMidB },

  // ── golden dog (left) ──────────────────────────────────────────────────
  { id: 'dog1-shadow', plain: true, left: 281, top: 406.01, w: 434, h: 482, inset: '-20.75% -23.04% -20.75% -21.58%', svg: dogShadowGolden },
  { id: 'dog1', left: 0, top: 210.01, w: 734.065, h: 734.065, iw: 672.198, ih: 672.198, rot: -5.55, img: dogGolden },

  // ── black cat (top right) ──────────────────────────────────────────────
  { id: 'cat-paw', left: 1266, top: 644, w: 59.428, h: 63.771, iw: 37, ih: 52, rot: -33.19, inset: '-19.23% -27.03%', svg: catPawA },
  { id: 'cat-shadow', left: 1161.54, top: 311.11, w: 476.062, h: 429.923, iw: 402.75, ih: 337.684, rot: -14.91, inset: '-24.39% -20.45%', svg: catShadow },
  { id: 'cat', left: 1147.22, top: 128.21, w: 622.646, h: 622.646, iw: 607.685, ih: 607.685, rot: 178.57, flipY: true, img: catBlack },

  // ── dalmatian (bottom right) ───────────────────────────────────────────
  { id: 'dog2-shadow', left: 1199.22, top: 615.46, w: 638.04, h: 637.13, iw: 411, ih: 490.711, rot: 45.46, inset: '-20.38% -24.33%', svg: dogShadowDalmatian },
  { id: 'dog2', left: 1066.97, top: 396.96, w: 924.421, h: 924.421, iw: 654.184, ih: 654.184, rot: 42.72, img: dogDalmatian },

  // ── treats ─────────────────────────────────────────────────────────────
  // sharp hearts (png has transparent padding → cropped like Figma)
  { id: 'heart-cat', float: true, left: 1118.24, top: 292.76, w: 84.115, h: 79.317, iw: 70.081, ih: 46.721, rot: -36.65, crop: heartGold },
  { id: 'heart-top', left: 573, top: 110, w: 62.445, h: 69.078, iw: 57.547, ih: 38.365, rot: -59.15, crop: heartGold },
  { id: 'heart-bottom-right', float: true, left: 1207, top: 642, w: 212, h: 225.151, iw: 177.671, ih: 148.654, rot: -63.69, crop: heartGold },
  { id: 'heart-far-right', left: 1272.58, top: 199.07, w: 87.675, h: 64.62, iw: 81.036, ih: 54.024, rot: -7.88, crop: heartGold, blur: 2.25 },
  { id: 'heart-mid-bottom', float: true, left: 692, top: 1008, w: 122.864, h: 130.486, iw: 102.968, ih: 86.152, rot: -63.69, crop: heartGold },
  // blurred (depth-of-field) hearts
  { id: 'heart-small-left', left: 308, top: 320, w: 41.54, h: 33.394, iw: 36.184, ih: 24.123, rot: -16.47, img: heartGlow, blur: 5, shadow: '0 10.459px 15.688px rgba(90,50,24,0.22)' },
  { id: 'heart-lower-left', float: true, left: 248.64, top: 853.69, w: 224.192, h: 227.061, iw: 191.547, ih: 127.698, rot: 46.82, img: heartGlow, blur: 4.796, shadow: '0 10.033px 15.049px rgba(90,50,24,0.22)' },
  { id: 'heart-shadow-right', left: 1194, top: 973, w: 74.958, h: 76.946, iw: 61.208, ih: 57.962, rot: -70.66, inset: '-80% -75.76%', svg: heartGlowRightShadow },
  { id: 'heart-shadow-left', left: 289.1, top: 943.3, w: 159.833, h: 152.192, iw: 152.391, ih: 144.31, rot: 3.04, inset: '-80% -75.76%', svg: heartGlowLeftShadow },
]

// Figma "HOB Mobile → Hero – mobile" (430 × 850)
const MOBILE_DECOR = [
  { id: 'pat-a', plain: true, left: 250, top: 60, w: 179.37, h: 215.6, inset: '-13.77% -16.56%', svg: mPatA },
  { id: 'pat-b', plain: true, left: -60, top: 300, w: 193.728, h: 151.71, inset: '-1.18% -3.49%', svg: mPatB },
  { id: 'pat-c', plain: true, left: 234, top: 630, w: 226, h: 263.5, inset: '-10.25% -11.95%', svg: mPatC },

  { id: 'cat-paw', left: 236.12, top: 260.67, w: 24.228, h: 23.945, iw: 14.17, ih: 19.914, rot: -47, inset: '-19.23% -27.03%', svg: mCatPaw },
  { id: 'cat-shadow', left: 174.46, top: 113.67, w: 197.405, h: 187.525, iw: 154.239, ih: 129.321, rot: -28.72, inset: '-24.39% -20.45%', svg: mCatShadow },
  { id: 'cat', left: 141.78, top: 45.78, w: 285.711, h: 285.711, iw: 232.722, ih: 232.722, rot: 164.76, flipY: true, img: catBlack },

  { id: 'dog2-shadow', left: 238.47, top: 228.59, w: 247.955, h: 251.971, iw: 161.79, ih: 193.168, rot: 39.81, inset: '-20.38% -24.33%', svg: mDog2Shadow },
  { id: 'dog2', left: 183.48, top: 144.48, w: 360.696, h: 360.696, iw: 257.519, ih: 257.519, rot: 37.06, img: dogDalmatian },

  { id: 'dog1-shadow', left: -9.23, top: 192.14, w: 216.18, h: 234.47, iw: 190.967, ih: 212.087, rot: 7.24, inset: '-20.75% -23.04% -20.75% -21.58%', svg: mDog1Shadow },
  { id: 'dog1', left: -106.62, top: 119.38, w: 304.38, h: 304.38, iw: 295.777, ih: 295.777, rot: 1.69, img: dogGolden },

  { id: 'heart-cat', float: true, left: 361, top: 351, w: 58.881, h: 55.522, iw: 49.057, ih: 32.705, rot: -36.65, crop: heartGold },
  { id: 'heart-blur', left: 224, top: 300, w: 76.5, h: 51, iw: 76.5, ih: 51, rot: 0, img: heartGlow, blur: 1.793 },
  { id: 'heart-top', left: 107.72, top: 128, w: 69.588, h: 76.98, iw: 64.13, ih: 42.753, rot: -59.15, crop: heartGold },
  { id: 'pat-d', left: -18, top: 767, w: 87.854, h: 97.505, iw: 73.168, ih: 85.308, rot: -10.8, inset: '-10.25% -11.95%', svg: mPatD },
  { id: 'pat-e', left: 177, top: 781, w: 87.854, h: 97.505, iw: 73.168, ih: 85.308, rot: -10.8, inset: '-10.25% -11.95%', svg: mPatE },
  { id: 'heart-ll', float: true, left: 15, top: 713, w: 92.276, h: 98, iw: 77.334, ih: 64.704, rot: -63.69, crop: heartGold },
  { id: 'heart-lr', float: true, left: 365, top: 482, w: 100.045, h: 101.372, iw: 77.334, ih: 64.704, rot: -63.69, crop: heartGold },
]

// Figma stacking order (back → front): patterns · heading copy · pets · treats · CTA.
// On mobile the cat sits behind the copy and only the dogs overlap it.
const BACK = new Set(['pat-tr', 'pat-tl', 'pat-r', 'pat-a', 'pat-b', 'pat-c', 'cat-paw', 'cat-shadow', 'cat', 'heart-cat-m', 'heart-blur'])
const PETS = new Set(['dog1-shadow', 'dog1', 'dog2-shadow', 'dog2', 'cat-paw-d', 'cat-shadow-d', 'cat-d'])
const layerOf = (d, mobile) => {
  if (mobile) {
    if (BACK.has(d.id) || d.id === 'heart-cat') return 'back'
    return PETS.has(d.id) ? 'pets' : 'front'
  }
  if (['pat-tr', 'pat-tl', 'pat-r'].includes(d.id)) return 'back'
  if (['dog1-shadow', 'dog1', 'cat-paw', 'cat-shadow', 'cat', 'dog2-shadow', 'dog2'].includes(d.id)) return 'pets'
  return 'front'
}

function Decor({ d }) {
  const outer = { left: d.left, top: d.top, width: d.w, height: d.h }

  // un-rotated svg / image layer
  if (d.plain) {
    return (
      <div className="hero__layer" style={outer} aria-hidden="true">
        <span className="hero__bleed" style={{ inset: d.inset }}>
          <img src={d.svg} alt="" draggable="false" />
        </span>
      </div>
    )
  }

  const rotate = `rotate(${d.rot}deg)${d.flipY ? ' scaleY(-1)' : ''}`
  const innerStyle = { width: d.iw, height: d.ih, transform: rotate }
  if (d.blur) innerStyle.filter = `blur(${d.blur}px)`
  if (d.shadow) innerStyle.boxShadow = d.shadow

  let content
  if (d.svg) {
    content = (
      <span className="hero__bleed" style={{ inset: d.inset }}>
        <img src={d.svg} alt="" draggable="false" />
      </span>
    )
  } else if (d.crop) {
    content = (
      <span className="hero__crop">
        <img src={d.crop} alt="" draggable="false" />
      </span>
    )
  } else {
    content = <img className="hero__cover" src={d.img} alt="" draggable="false" />
  }

  return (
    <div
      className={`hero__layer hero__layer--rotated${d.float ? ' hero__float' : ''}`}
      style={outer}
      aria-hidden="true"
    >
      <div className="hero__rot" style={innerStyle}>{content}</div>
    </div>
  )
}

const HEADLINE = ['They’ll miss you!', 'Just not as much as', 'you’d think']

export default function HeroSection() {
  const ref = useRef(null)
  const mobile = useIsMobile()

  // Scale the design canvas (1440 desktop / 430 mobile) to the available width.
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const update = () => {
      const w = el.clientWidth
      const base = mobile ? MOBILE_W : DESIGN_W
      const s = mobile ? w / base : Math.min(MAX_SCALE, Math.max(MIN_SCALE, w / base))
      el.style.setProperty('--hero-scale', s.toFixed(4))
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [mobile])

  let wordIndex = 0

  return (
    <section
      ref={ref}
      className={`hero${mobile ? ' hero--mobile' : ''}`}
      aria-labelledby="hero-title"
    >
      <div className="hero__canvas">
        {['back', 'pets', 'front'].map((layer) => (
          <div key={layer} className={`hero__stage hero__stage--${layer}`}>
            {(mobile ? MOBILE_DECOR : DECOR)
              .filter((d) => layerOf(d, mobile) === layer)
              .map((d) => <Decor key={d.id} d={d} />)}
          </div>
        ))}

        <div className="hero__content">
          <p className="hero__eyebrow">PET BOARDING, ACROSS INDIA</p>

          <h1 id="hero-title" className="hero__title">
            {HEADLINE.map((line) => (
              <span className="hero__line" key={line}>
                {line.split(' ').map((word, w) => {
                  const i = wordIndex++
                  return (
                    <span key={i}>
                      {w > 0 ? ' ' : ''}
                      <span className="hero__word" style={{ '--i': i }}>{word}</span>
                    </span>
                  )
                })}
              </span>
            ))}
          </h1>

          <p className="hero__sub">
            Belly rubs for the dog, sunny windows for the cat, good chats for
            the parrot. A second home for every pet.
          </p>

          <Link to="/hosts" className="hero__cta">Find their second home</Link>
        </div>
      </div>
    </section>
  )
}
