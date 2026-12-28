import { ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import chainLinkHero from '../assets/chain-link-hero.webp'
import About from './About.jsx'
import FencingServices from '../components/FencingServices.jsx'
import ProductCatalogue from '../components/ProductCatalogue.jsx'
import ProjectPortfolio from '../components/ProjectPortfolio.jsx'
import { business, proofPoints } from '../data/business.js'
import { useCompany } from '../hooks/useCompany.js'
import { whatsappLink } from '../services/api.js'

export default function Home() {
  const company = useCompany()
  const whatsApp = whatsappLink(company.whatsapp, `Hello, I would like to enquire about ${business.focus}.`)

  return (
    <>
      <section className="hero-home" id="home">
        <img className="hero-photo" src={chainLinkHero} alt="" fetchPriority="high" />
        <div className="hero-shade" />
        <div className="wrap hero-content">
          <span className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> FENCING SPECIALISTS · ESTABLISHED {business.foundedYear}</span>
          <h1>{business.name}</h1>
          <p className="hero-focus">Premium {business.focus}</p>
          <p className="hero-tagline">{business.tagline}</p>
          <p className="hero-copy">Providing durable and reliable fencing solutions for properties.</p>
          <p className="hero-experience">{business.experience}</p>
          <div className="hero-actions">
            <Link className="button button-primary" to="/contact">Get a Free Quote <ArrowRight size={16} /></Link>
            <Link className="button button-outline" to="/services">Explore Fencing <ArrowRight size={16} /></Link>
            {whatsApp && <a className="hero-whatsapp" href={whatsApp} target="_blank" rel="noreferrer"><MessageCircle size={17} /> WhatsApp Enquiry <ArrowUpRight size={16} /></a>}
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
