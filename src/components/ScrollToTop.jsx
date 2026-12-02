import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// React Router does not reset scroll on navigation, so a new page opens at the
// previous page's scroll position. This resets to the top whenever the path
// changes — or, for links like "/#faq" (used by the shared footer), scrolls to
// that section once the page has rendered. Renders nothing.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return undefined
    }
    const id = decodeURIComponent(hash.slice(1))
    const timer = setTimeout(() => {
      const el = document.getElementById(id)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      else window.scrollTo(0, 0)
    }, 400) // give the sections (and their GSAP pin spacers) time to lay out
    return () => clearTimeout(timer)
  }, [pathname, hash])

  return null
}
