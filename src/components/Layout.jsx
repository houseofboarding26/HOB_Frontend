import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'

// Inner pages: the header behaves exactly like on the home page (floating glass
// bar, hides while scrolling down, returns on scroll up). `main` leaves room for
// it; a page with a full-bleed hero can pull its background up with `layout-hero`.
export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar overlay />
      <main className="layout-main flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
