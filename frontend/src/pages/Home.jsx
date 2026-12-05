import Hero from '../components/Hero.jsx'
import HomeSlider from '../components/HomeSlider.jsx'
import FeaturedProducts from '../components/FeaturedProducts.jsx'
import WhyShopWithUs from '../components/WhyShopWithUs.jsx'
import TrustStrip from '../components/TrustStrip.jsx'
import CTABanner from '../components/CTABanner.jsx'
import Reveal from '../components/Reveal.jsx'
import SEO from '../components/SEO.jsx'

// Landing page ("/")
export default function Home() {
  return (
    <>
      <SEO
        title="Rekdot | Laptops, Desktops & Tech Gadgets in Nigeria"
        description="Rekdot — laptops, desktops, tech gadgets and gaming gear, delivered across Nigeria."
        keywords="Rekdot, buy laptops Nigeria, gaming gadgets Lagos, desktop parts Nigeria, laptop accessories Nigeria, online tech store Nigeria"
        path="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Store',
          name: 'Rekdot',
          url: 'https://rekdot.com.ng',
          description: 'Laptops, desktops, tech gadgets and gaming gear delivered across Nigeria.',
          areaServed: 'NG',
          telephone: '+2348123590484',
        }}
      />
      <Hero />
      <HomeSlider />\n      <HomeSlider />
      <Reveal delay={100}><FeaturedProducts /></Reveal>
      <Reveal><TrustStrip /></Reveal>
      <Reveal><WhyShopWithUs /></Reveal>
      <Reveal delay={100}><CTABanner /></Reveal>
    </>
  )
}
