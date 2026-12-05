import { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LogOut, User, ChevronDown, X, LayoutDashboard } from 'lucide-react'
import { normalizeRole } from '../services/authService'
import Avatar from './Avatar'
import hobLogo from '../assets/header-logo.svg'
import './Navbar.css'

// One menu for desktop and mobile; every item scrolls to its section on the home page
// (from any other page it opens the home page at that section).
const NAV_LINKS = [
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Safety', href: '/#safety' },
  { label: 'Cities', href: '/#cities' },
  { label: 'For Host', href: '/#host' },
]
const DESKTOP_NAV_LINKS = NAV_LINKS
const MOBILE_NAV_LINKS = NAV_LINKS.map((l, i) => ({ ...l, num: String(i + 1).padStart(2, '0') }))

const BROWN = '#472F17'
const OFFWHITE = '#FFF6ED'
const ORANGE = '#E2923A'
const NUM_ORANGE = '#ff812c'

const DASHBOARD_BY_ROLE = {
  host: { to: '/host/dashboard', label: 'Host Dashboard' },
  admin: { to: '/admin/dashboard', label: 'Admin Dashboard' },
}

// Avatar dropdown. Customers get "View Profile" + "Logout" (as on desktop); hosts and
// admins get their dashboard + "Logout". `hover` opens it on mouse-over (desktop only).
function AccountMenu({ user, logout, hover = true }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const navigate = useNavigate()
  const role = normalizeRole(user.role)
  const dash = DASHBOARD_BY_ROLE[role]

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    document.addEventListener('touchstart', handler)
    return () => {
      document.removeEventListener('mousedown', handler)
      document.removeEventListener('touchstart', handler)
    }
  }, [])

  const handleLogout = () => {
    setOpen(false)
    logout()
    navigate('/')
  }

  const item = 'flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-left transition-colors hover:bg-[#FFF6ED]'

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={hover ? () => setOpen(true) : undefined}
      onMouseLeave={hover ? () => setOpen(false) : undefined}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-1.5 text-sm transition-colors px-2 py-1.5 rounded-lg"
        style={{ color: BROWN, fontFamily: 'var(--font-hob-body)' }}
      >
        <Avatar name={user.name} src={user.avatar} className="w-8 h-8 rounded-full text-xs shrink-0" />
        <span className="hidden sm:inline font-medium max-w-[10rem] truncate">{user.name}</span>
        <ChevronDown size={15} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 mt-1 w-52 bg-white rounded-xl shadow-lg py-1.5 z-50"
          style={{ border: `1px solid ${OFFWHITE}` }} role="menu">
          <div className="px-4 py-2 sm:hidden" style={{ borderBottom: `1px solid ${OFFWHITE}` }}>
            <p className="text-sm font-semibold truncate" style={{ color: BROWN }}>{user.name}</p>
            {user.email && <p className="text-xs text-gray-400 truncate">{user.email}</p>}
          </div>
          {dash ? (
            <Link to={dash.to} onClick={() => setOpen(false)} className={item}
              style={{ color: BROWN, fontFamily: 'var(--font-hob-body)' }} role="menuitem">
              <LayoutDashboard size={15} style={{ color: ORANGE }} />
              {dash.label}
            </Link>
          ) : (
            <Link to="/profile" onClick={() => setOpen(false)} className={item}
              style={{ color: BROWN, fontFamily: 'var(--font-hob-body)' }} role="menuitem">
              <User size={15} style={{ color: ORANGE }} />
              View Profile
            </Link>
          )}
          <button type="button" onClick={handleLogout} className={item}
            style={{ color: BROWN, fontFamily: 'var(--font-hob-body)' }} role="menuitem">
            <LogOut size={15} style={{ color: ORANGE }} />
            Logout
          </button>
        </div>
      )}
    </div>
  )
}

export default function Navbar({ overlay = false, solid = false }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  // already on the home page: glide to the section right away (also on a repeat click)
  const goToSection = (e, href) => {
    const id = href.split('#')[1]
    if (pathname !== '/' || !id) return
    const el = document.getElementById(id)
    if (!el) return
    e.preventDefault()
    setMobileOpen(false)
    // wait one frame so the mobile menu's scroll-lock is released first
    requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  const [hidden, setHidden] = useState(false)

  const ROLE_DASHBOARD = { host: '/host/dashboard', admin: '/admin/dashboard' }

  const handleLogout = () => { logout(); navigate('/'); setMobileOpen(false) }

  // Floating (overlay) bar: slides away on scroll down, comes back on scroll up
  useEffect(() => {
    if (!overlay || solid) return undefined // inner pages keep the header visible
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (y < 80) setHidden(false)
      else if (y > last + 4) setHidden(true)
      else if (y < last - 4) setHidden(false)
      last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [overlay, solid])

  // lets sticky bars on inner pages sit just under the header while it is visible
  // (CSS var --nav-offset) and move to the very top when the header slides away
  useEffect(() => {
    if (!overlay) return undefined
    const root = document.documentElement
    root.classList.toggle('nav-visible', !(hidden && !mobileOpen))
    return () => root.classList.remove('nav-visible')
  }, [overlay, hidden, mobileOpen])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  return (
    <>
      {/* ── Full-screen mobile menu panel (behind the bar) ── */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-[49] flex flex-col"
          style={{ backgroundColor: OFFWHITE }}
        >
          {/* Top spacer — matches bar height + top-4 offset */}
          <div className="shrink-0" style={{ height: 80 }} />

          {/* Links */}
          <nav className="flex-1 overflow-y-auto px-5 pt-10">
            {MOBILE_NAV_LINKS.map((link, i) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={(e) => { setMobileOpen(false); goToSection(e, link.href) }}
                className="flex items-center gap-4 py-4 w-full transition-opacity hover:opacity-60"
                style={{
                  borderBottom: i < MOBILE_NAV_LINKS.length - 1
                    ? '1px solid rgba(71,47,23,0.12)' : 'none',
                  fontFamily: 'var(--font-hob-body)',
                }}
              >
                <span className="shrink-0 text-[14px] font-medium w-[22px]"
                  style={{ color: NUM_ORANGE, letterSpacing: '0.56px' }}>
                  {link.num}
                </span>
                <span className="flex-1 text-[28px] font-semibold leading-9"
                  style={{ color: BROWN, letterSpacing: '-0.42px' }}>
                  {link.label}
                </span>
                <span className="shrink-0 text-[22px]"
                  style={{ color: 'rgba(71,47,23,0.4)', fontFamily: 'var(--font-hob-body)' }}>
                  →
                </span>
              </Link>
            ))}
          </nav>

          {/* Bottom CTAs */}
          <div className="px-5 pb-10 flex flex-col gap-4 items-center">
            <Link
              to="/hosts"
              onClick={() => setMobileOpen(false)}
              className="w-full flex items-center justify-center h-12 rounded-xl text-base font-medium transition-opacity hover:opacity-85"
              style={{
                backgroundColor: BROWN,
                color: OFFWHITE,
                fontFamily: 'var(--font-hob-body)',
                boxShadow: '0px 6px 7px rgba(71,47,23,0.16)',
              }}
            >
              Find a stay
            </Link>
            {user ? (
              <div className="flex flex-col items-center gap-1">
                <p className="text-sm font-medium" style={{ color: 'rgba(71,47,23,0.6)', fontFamily: 'var(--font-hob-body)' }}>
                  Signed in as {user.name}
                </p>
                <Link
                  to={DASHBOARD_BY_ROLE[normalizeRole(user.role)]?.to || '/profile'}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 h-11 text-base font-medium transition-opacity hover:opacity-60"
                  style={{ color: BROWN, fontFamily: 'var(--font-hob-body)' }}
                >
                  {DASHBOARD_BY_ROLE[normalizeRole(user.role)]?.label || 'View Profile'} <span>→</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 h-11 text-base font-medium transition-opacity hover:opacity-60"
                  style={{ color: BROWN, fontFamily: 'var(--font-hob-body)' }}
                >
                  <LogOut size={16} style={{ color: ORANGE }} /> Log out
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 h-12 text-base font-medium transition-opacity hover:opacity-60"
                style={{ color: BROWN, fontFamily: 'var(--font-hob-body)' }}
              >
                Log in <span>→</span>
              </Link>
            )}
            <p className="text-xs font-medium uppercase tracking-[0.96px] mt-1"
              style={{ color: 'rgba(71,47,23,0.55)', fontFamily: 'var(--font-hob-body)' }}>
              Pet boarding, across India
            </p>
          </div>
        </div>
      )}

      {/* ── Sticky nav bar ── */}
      <header className={`hob-nav${overlay ? ' hob-nav--overlay' : ''}${solid ? ' hob-nav--solid' : ''}${hidden && !mobileOpen ? ' hob-nav--hidden' : ''}`}>

        {/* Desktop bar — Figma "navg bar" */}
        <nav className="hob-nav__bar">
          <Link to="/" className="hob-nav__logo">
            <img src={hobLogo} alt="House of Boarding" />
          </Link>

          <div className="hob-nav__links">
            {DESKTOP_NAV_LINKS.map((link) => (
              <Link key={link.label} to={link.href} className="hob-nav__link" onClick={(e) => goToSection(e, link.href)}>
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hob-nav__actions">
            {user ? (
              normalizeRole(user.role) === 'customer' ? (
                <>
                  <AccountMenu user={user} logout={logout} />
                  <Link to="/hosts" className="hob-nav__cta">Find a stay</Link>
                </>
              ) : (
                <>
                  <Link to={ROLE_DASHBOARD[normalizeRole(user.role)] || '/'}
                    className="flex items-center gap-2 text-sm transition-opacity hover:opacity-80"
                    style={{ color: BROWN, fontFamily: 'var(--font-hob-body)' }}>
                    <Avatar name={user.name} src={user.avatar} className="w-8 h-8 rounded-full text-xs shrink-0" />
                    <span className="font-medium">{user.name}</span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium capitalize"
                      style={{ backgroundColor: OFFWHITE, color: ORANGE }}>{user.role}</span>
                  </Link>
                  <button onClick={handleLogout}
                    className="flex items-center gap-1.5 text-sm px-3 py-2 rounded-lg border transition-colors"
                    style={{ borderColor: ORANGE, color: BROWN, fontFamily: 'var(--font-hob-body)' }}>
                    <LogOut size={14} /> Sign out
                  </button>
                </>
              )
            ) : (
              <>
                <Link to="/login" className="hob-nav__link">Log In</Link>
                <Link to="/hosts" className="hob-nav__cta">Find a stay</Link>
              </>
            )}
          </div>
        </nav>

        {/* Mobile bar */}
        <div
          className="hob-nav__mobile md:hidden max-w-6xl mx-auto flex items-center gap-2 h-[60px] pl-4 pr-2 rounded-[20px] transition-all"
          style={mobileOpen ? {
            background: 'transparent',
          } : {
            background: 'rgba(255,255,255,0.85)',
            border: '1.4px solid rgba(255,255,255,0.9)',
            boxShadow: '0px 2px 20px 0px rgba(0,0,0,0.10)',
            backdropFilter: 'blur(12px)',
          }}
        >
          {/* Logo */}
          <Link to="/" className="shrink-0">
            <img className="hob-logo" src={hobLogo} alt="House of Boarding" />
          </Link>

          <div className="flex-1" />

          {/* Logged in → avatar + account dropdown (profile / dashboard, logout);
              guest → "Find a stay". Hidden while the full-screen menu is open. */}
          {!mobileOpen && (user ? (
            <AccountMenu user={user} logout={logout} hover={false} />
          ) : (
            <Link
              to="/hosts"
              className="inline-flex items-center justify-center font-medium rounded-[8px] transition-opacity hover:opacity-85"
              style={{
                background: 'linear-gradient(101.97deg, #3A2713 1.74%, #352310 52.51%, #2F1F0E 98%)',
                border: '0.656px solid #392612',
                boxShadow: '0px 5.248px 15.744px 0.656px rgba(72,48,24,0.2), 0px 1.312px 3.936px 0px rgba(42,26,12,0.1)',
                color: '#f7f7f7',
                fontFamily: 'var(--font-hob-body)',
                fontSize: 14,
                height: 36,
                width: 131,
              }}
            >
              Find a stay
            </Link>
          ))}

          {/* Hamburger / X */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="shrink-0 flex items-center justify-center rounded-[22px] transition-colors"
            style={{
              width: 44, height: 44,
              backgroundColor: mobileOpen ? 'rgba(71,47,23,0.07)' : 'rgba(255,255,255,0.55)',
              color: BROWN,
            }}
          >
            {mobileOpen ? (
              <X size={20} />
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="17" height="11" viewBox="0 0 17 11" fill="none" aria-hidden="true">
                <path d="M0.825195 0.825195H15.4919M0.825195 5.40853H15.4919M0.825195 9.99186H9.99186" stroke={BROWN} strokeWidth="1.65" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </header>
    </>
  )
}
