import { Link } from 'react-router-dom'
import logo from '../assets/closing/footer-logo.svg'
import { useAuth } from '../context/AuthContext'
import './HomeFooter.css'

const COLUMNS = [
  {
    title: 'PET PARENTS',
    links: [
      { label: 'Find a stay', to: '/hosts' },
      { label: 'How it works', to: '/#how-it-works' },
      { label: 'Cities', to: '/#cities' },
      { label: 'FAQ', to: '/#faq' },
    ],
  },
  {
    title: 'HOSTS',
    links: [
      { label: 'Become a Host', becomeHost: true },
      { label: 'Host FAQ', to: '/#faq' },
    ],
  },
  {
    title: 'COMPANY',
    links: [{ label: 'Contact', href: 'mailto:support@houseofboarding.com' }],
  },
  {
    title: 'LEGAL',
    links: [
      { label: 'Terms', to: '/terms' },
      { label: 'Privacy', to: '/privacy' },
      { label: 'Cancellation policy', to: '/cancellation-policy' },
      { label: 'Safety & Responsibilities', to: '/safety-policy' },
    ],
  },
]

export default function HomeFooter() {
  const { startBecomeHost } = useAuth()
  return (
    <footer className="hfoot">
      <div className="hfoot__inner">
        <div className="hfoot__top">
          <div className="hfoot__brand">
            <Link to="/" aria-label="House of Boarding"><img src={logo} alt="House of Boarding" /></Link>
            <p>
              <span>Verified hosts.</span>
              <span>Confirmed stays.</span>
              <span className="hfoot__dim">Happy tails.</span>
            </p>
          </div>

          {COLUMNS.map((c) => (
            <nav key={c.title} className="hfoot__col" aria-label={c.title}>
              <h3>{c.title}</h3>
              <ul>
                {c.links.map((l) => (
                  <li key={l.label}>
                    {l.to || l.becomeHost
                      ? <Link to={l.becomeHost ? startBecomeHost() : l.to}>{l.label}</Link>
                      : <a href={l.href}>{l.label}</a>}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="hfoot__bottom">
          <span>© {new Date().getFullYear()} House of Boarding. All rights reserved.</span>
          <span>Made with love for pets in India</span>
        </div>
      </div>
    </footer>
  )
}
