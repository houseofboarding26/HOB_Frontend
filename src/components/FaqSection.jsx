import { useLayoutEffect, useRef, useState } from 'react'
import useIsMobile from '../hooks/useIsMobile'
import { gsap } from '../utils/gsap'
import './FaqSection.css'

import grain from '../assets/cities/grain.jpg'
import bird from '../assets/faq/bird.gif'
import arrow from '../assets/ways/arrow.svg'

const FAQS = [
  { q: 'Which pets can stay?', a: 'House of Boarding offers boarding options for dogs, cats, legally permitted pet birds and small companion animals such as rabbits, hamsters and guinea pigs. Each Hospitality Partner decides which pets they can accommodate, so please check their listing before booking. Native Indian wild birds and protected wildlife species are not accepted.' },
  { q: 'How do you verify Hospitality Partners?', a: 'Every Hospitality Partner goes through an onboarding and verification process before being listed on House of Boarding. We review their details, boarding setup and the information they provide about their experience and facilities. This helps pet parents make informed decisions when choosing a suitable stay.' },
  { q: 'What should I expect at check-in?', a: 'At check-in, you’ll meet your Hospitality Partner at their boarding location and go through a short On-Site Care & Safety Agreement together. The partner will verify your details, record your emergency contact and review your pet’s health and vaccination information. You’ll also provide consent for emergency veterinary care, if required.\n\nPlease carry your pet’s vaccination certificate, tick and flea treatment records, regular food, prescribed medication (if any) and booking ID.' },
  { q: 'What information does my Hospitality Partner know about my pet?', a: 'Your Hospitality Partner receives the information you share during booking and check-in, including your pet’s name, age, breed, size, health and vaccination details, medical requirements, dietary preferences and behaviour. This helps them understand your pet better and prepare for a comfortable stay.' },
  { q: 'When do I pay?', a: 'All booking payments are made securely online through House of Boarding. You’ll see the applicable charges before completing your payment. Your booking confirmation will be shared through the platform once the booking process is complete.' },
  { q: 'What if I need to cancel my booking?', a: 'You can cancel your booking according to the cancellation policy applicable to your reservation. If you’ve selected additional Cancellation Protection, you may be eligible for a full refund under its specified conditions. Please review the applicable terms before confirming your booking.' },
  { q: 'Can I book last minute?', a: 'Yes! You can explore last-minute stays with Hospitality Partners who offer Emergency or hourly boarding. This option will be available only on eligible listings and is subject to availability and confirmation.\n\nPlease note that Emergency Bookings are non-refundable once confirmed. However, if your Hospitality Partner cancels the booking, you’ll receive a full refund.' },
  { q: 'What if something goes wrong during my pet’s stay?', a: 'Your pet’s well-being is important to us. If you have any concerns during the stay, please contact your Hospitality Partner and our support team immediately.\n\nIf your pet requires medical attention, the Hospitality Partner is expected to inform you promptly and arrange appropriate veterinary assistance in accordance with the emergency consent provided at check-in. House of Boarding will help coordinate communication and support between both parties.\n\nAs a marketplace, House of Boarding connects Pet Parents with independent Hospitality Partners. The Hospitality Partner is responsible for your pet’s day-to-day care during the stay.' },
  { q: 'Will I receive updates about my pet during the stay?', a: 'Absolutely! We understand how important it is to know how your pet is doing while you’re away. You can request at least three timestamped video updates each day from your Hospitality Partner, with each video being at least 30 seconds long. This helps you stay connected with your pet and follow their activities during the stay.' },
  { q: 'What happens if my Hospitality Partner cancels my booking?', a: 'We understand that a cancellation can disrupt your plans. If a Hospitality Partner cancels a confirmed booking, you’ll receive a full refund of the booking amount. You can also explore other available boarding options on House of Boarding.' },
]

const MOBILE_VISIBLE = 5

export default function FaqSection() {
  const mobile = useIsMobile()
  const ref = useRef(null)
  const [open, setOpen] = useState(-1)
  const [all, setAll] = useState(false)
  const list = mobile && !all ? FAQS.slice(0, MOBILE_VISIBLE) : FAQS

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.faq__line, .faq__item', {
        y: 36, autoAlpha: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06,
        clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: ref.current, start: 'top 70%', once: true },
      })
      gsap.from('.faq__bird', {
        y: -40, autoAlpha: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: ref.current, start: 'top 70%', once: true },
      })
    }, ref)
    return () => ctx.revert()
  }, [mobile])

  return (
    <section ref={ref} id="faq" className={`faq${mobile ? ' faq--mobile' : ''}`} aria-labelledby="faq-title">
      <img className="faq__grain" src={grain} alt="" draggable="false" />
      {!mobile && <img className="faq__bird" src={bird} alt="" draggable="false" />}

      <div className="faq__inner">
        <h2 id="faq-title" className="faq__title">
          {(mobile
            ? ['Good Questions from', 'very careful pet', 'parents']
            : ['Good Questions from very', 'careful pet parents!']
          ).map((l) => <span key={l} className="faq__line">{l}</span>)}
        </h2>

        <div className="faq__list">
          {list.map((f, i) => {
            const isOpen = open === i
            return (
              <div key={f.q} className={`faq__item${isOpen ? ' is-open' : ''}`}>
                <button
                  type="button"
                  className="faq__head"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                >
                  <span className="faq__q">{f.q}</span>
                  <span className="faq__icon" aria-hidden="true"><i /><i /></span>
                </button>
                <div className="faq__body">
                  <div className="faq__answer"><p>{f.a}</p></div>
                </div>
              </div>
            )
          })}
        </div>

        {mobile && (
          <button type="button" className="faq__more" onClick={() => setAll((v) => !v)}>
            <span>{all ? 'Show fewer questions' : 'View more questions'}</span>
            <img src={arrow} alt="" draggable="false" style={all ? { transform: 'rotate(-90deg)' } : { transform: 'rotate(90deg)' }} />
          </button>
        )}
      </div>
    </section>
  )
}
