import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import chainLinkHero from '../assets/chain-link-hero.webp'
import About from './About.jsx'
import FencingServices from '../components/FencingServices.jsx'
import ProductCatalogue from '../components/ProductCatalogue.jsx'
import ProjectPortfolio from '../components/ProjectPortfolio.jsx'
import { business, proofPoints } from '../data/business.js'

export default function Home() {
  return (
    <>
      <section className="hero-home" id="home">
        <img className="hero-photo" src={chainLinkHero} alt="" fetchPriority="high" />
        <div className="hero-shade" />
        <div className="wrap hero-content">
          <span className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> FENCING MANUFACTURER · ESTABLISHED 2011</span>
          <h1>{business.name}</h1>
          <p className="hero-focus">Quality Fencing Materials & Complete Fencing Solutions</p>
          <p className="hero-tagline">Strong Fencing. Lasting Protection.</p>
          <p className="hero-copy">Providing reliable fencing materials and installation solutions for properties.</p>
          <p className="hero-experience">15+ Years of Industry Experience</p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/contact">Get a Free Quote <ArrowRight size={16} /></Link>
            <Link className="button button-outline" to="/#products">Explore Our Products <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>

      <section className="proof-strip" aria-label="Company highlights">
        <div className="wrap proof-grid">{proofPoints.map(({ value, detail }) => <div key={value}><strong>{value}</strong><span>{detail}</span></div>)}</div>
      </section>

      <section className="product-section" id="products">
        <ProductCatalogue />
      </section>

      <FencingServices id="services" />

      <section className="gallery-section section-pad" id="gallery">
        <div className="wrap">
          <div className="section-heading gallery-section-heading">
            <span className="eyebrow">OUR PROJECT PORTFOLIO</span>
            <h2>Real projects. Reliable fencing.</h2>
            <p>Explore chain link fencing installations and boundary projects across different properties and sites.</p>
          </div>
          <ProjectPortfolio eagerCount={0} />
        </div>
      </section>

      <About />
    </>
  )
}
