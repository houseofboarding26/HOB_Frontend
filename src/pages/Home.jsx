import Navbar from '../components/Navbar'
import HeroSection from '../components/HeroSection'
import FindHomeSection from '../components/FindHomeSection'
import StepsSection from '../components/StepsSection'
import SafetySection from '../components/SafetySection'
import WaysSection from '../components/WaysSection'
import PhotosSection from '../components/PhotosSection'
import CitiesSection from '../components/CitiesSection'
import ReviewsSection from '../components/ReviewsSection'
import HostSection from '../components/HostSection'
import FaqSection from '../components/FaqSection'
import ClosingSection from '../components/ClosingSection'
import HomeFooter from '../components/HomeFooter'
import useSmoothScroll from '../hooks/useSmoothScroll'

// Home page — every section follows the Figma "HOB 4" (desktop) / "HOB Mobile" frames.
export default function Home() {
  useSmoothScroll()

  return (
    <div className="home">
      <Navbar overlay />
      <HeroSection />
      <FindHomeSection />
      <StepsSection />
      <SafetySection />
      <WaysSection />
      <PhotosSection />
      <CitiesSection />
      <ReviewsSection />
      <HostSection />
      <FaqSection />
      <ClosingSection />
      <HomeFooter />
    </div>
  )
}
