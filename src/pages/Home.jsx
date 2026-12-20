import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight, BadgeCheck, Building2, Fence, Factory, MessageCircle, Ruler, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import chainLinkHero from '../assets/chain-link-hero.webp'
import SectionHeading from '../components/SectionHeading.jsx'
import { aboutSummary, applications, business, featuredOffering, proofPoints, services, trustFactors } from '../data/business.js'
import { useCompany } from '../hooks/useCompany.js'
import { api, whatsappLink } from '../services/api.js'

const serviceIcons = [Fence, Factory, Building2, Ruler]

export default function Home() {
  const [products, setProducts] = useState([])
  const [gallery, setGallery] = useState([])
  const [catalogueError, setCatalogueError] = useState('')
  const [galleryError, setGalleryError] = useState('')
  const company = useCompany()
  const whatsApp = whatsappLink(company.whatsapp, `Hello, I would like to enquire about ${business.focus}.`)

  useEffect(() => {
    let active = true
    api('/api/products')
      .then((items) => { if (active) setProducts(items) })
      .catch(() => { if (active) setCatalogueError('The live product catalogue is temporarily unavailable. Contact us for current product details.') })
    api('/api/gallery')
      .then((items) => { if (active) setGallery(items.slice(0, 3)) })
      .catch(() => { if (active) setGalleryError('Verified company photographs are temporarily unavailable.') })
    return () => { active = false }
  }, [])

  const enquiryAction = whatsApp
    ? <a className="button button-primary" href={whatsApp} target="_blank" rel="noreferrer"><MessageCircle size={17} /> WhatsApp Enquiry <ArrowUpRight size={16} /></a>
    : <Link className="button button-primary" to="/contact">Get a Free Quote <ArrowRight size={16} /></Link>

  return (
    <>
      <section className="hero-home">
        <img className="hero-photo" src={chainLinkHero} alt="" fetchPriority="high" />
        <div className="hero-shade" />
        <div className="wrap hero-content">
          <span className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> FENCING SPECIALISTS · ESTABLISHED {business.foundedYear}</span>
          <h1>{business.name}</h1>
          <p className="hero-focus">{business.focus}</p>
          <p className="hero-tagline">{business.tagline}</p>
          <p className="hero-copy">{business.experience}. Fencing enquiries for residential, agricultural, commercial and industrial applications.</p>
          <div className="hero-actions">
            {enquiryAction}
            <Link className="button button-outline" to="/services">Explore Fencing <ArrowRight size={16} /></Link>
          </div>
          <div className="hero-image-note">Illustrative chain-link fencing photograph</div>
        </div>
        <div className="hero-side-label"><span>01</span><i /> BUILT STRONG. BUILT TO LAST.</div>
      </section>

      <section className="proof-strip" aria-label="Company highlights">
        <div className="wrap proof-grid">{proofPoints.map(({ value, detail }) => <div key={value}><strong>{value}</strong><span>{detail}</span></div>)}</div>
      </section>

      <section className="feature-section section-pad">
        <div className="wrap feature-layout">
          <div className="feature-copy">
            <span className="eyebrow">OUR PRIMARY OFFERING</span>
            <h2>{featuredOffering.title}, made central.</h2>
            <p>{featuredOffering.description}</p>
            <Link className="text-action" to="/products">Ask about chain link options <ArrowRight size={17} /></Link>
          </div>
          <div className="mesh-panel" aria-label="Decorative chain-link mesh pattern">
            <div className="mesh-lines" aria-hidden="true" />
            <div className="mesh-caption"><Fence size={21} /><span>CHAIN LINK FENCING<br /><small>APPLICATION-LED ENQUIRIES</small></span></div>
          </div>
        </div>
      </section>

      <section className="why-section section-pad">
        <div className="wrap">
          <SectionHeading eyebrow="WHY WEAL WIRE NETTING" title="Straight answers for boundary projects." copy="We keep the conversation focused on your site, the intended use and confirmed product information." light />
          <div className="why-list">
            {trustFactors.map(({ title, description }, index) => {
              const Icon = [BadgeCheck, Fence, Building2, ShieldCheck][index]
              return <article key={title}><Icon size={25} aria-hidden="true" /><div><h3>{title}</h3><p>{description}</p></div></article>
            })}
          </div>
        </div>
      </section>

      <section className="product-section section-pad">
        <div className="wrap">
          <SectionHeading eyebrow="FENCING PRODUCTS" title="Start with the fencing you need." copy="The catalogue shows products and specifications entered by the company. Ask us to confirm current availability before ordering." />
          <div className="product-grid">
            <article className="product-card product-card-featured">
              <div className="product-card-top"><span className="product-index">01</span><Fence size={30} aria-hidden="true" /><span className="product-kicker">PRIMARY SOLUTION</span></div>
              <div className="product-card-copy"><h3>{featuredOffering.title}</h3><p>{featuredOffering.description}</p><Link to="/products">Enquire about chain link <ArrowUpRight size={15} /></Link></div>
            </article>
            {products.slice(0, 2).map((product, index) => (
              <article className="product-card" key={product.id}>
                <div className={`product-card-top product-card-top-${index + 2}`}>
                  <span className="product-index">{String(index + 2).padStart(2, '0')}</span>
                  {product.image_url ? <img src={product.image_url} alt={product.name} loading="lazy" /> : <Fence size={30} aria-hidden="true" />}
                  <span className="product-kicker">{product.category?.name || 'COMPANY LISTING'}</span>
                </div>
                <div className="product-card-copy"><h3>{product.name}</h3><p>{product.description || 'Contact us for current specifications and availability.'}</p><Link to={`/contact?product=${product.id}`}>Ask about this product <ArrowUpRight size={15} /></Link></div>
              </article>
            ))}
          </div>
          {catalogueError && <p className="inline-notice" role="status">{catalogueError}</p>}
          <div className="center-link"><Link className="button button-secondary" to="/products">View Product Catalogue <ArrowRight size={16} /></Link></div>
        </div>
      </section>

      <section className="services-section section-pad">
        <div className="wrap">
          <div className="section-heading section-heading-row">
            <div><span className="eyebrow">FENCING SERVICES</span><h2>One focus. Different site needs.</h2></div>
            <Link className="text-action" to="/services">All services <ArrowRight size={16} /></Link>
          </div>
          <div className="home-service-grid">
            {services.slice(0, 4).map(({ title, description }, index) => {
              const Icon = serviceIcons[index]
              return <article key={title}><Icon size={23} aria-hidden="true" /><span className="service-card-number">{String(index + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{description}</p></article>
            })}
          </div>
        </div>
      </section>

      <section className="application-section">
        <div className="wrap application-layout">
          <div className="section-heading">
            <span className="eyebrow eyebrow-light">FENCING APPLICATIONS</span>
            <h2>What are you securing?</h2>
            <p>Let us know the site type and location so we can talk through your requirements.</p>
          </div>
          <ul className="application-list">{applications.map((application) => <li key={application}><Fence size={17} aria-hidden="true" />{application}</li>)}</ul>
        </div>
      </section>

      <section className="about-home section-pad">
        <div className="wrap about-home-inner">
          <div className="about-home-mark" role="img" aria-label={business.experience}><span>{business.experienceYears}</span><i>YEARS OF EXPERIENCE</i><small>ESTABLISHED {business.foundedYear}</small></div>
          <div><span className="eyebrow">ABOUT {business.name}</span><h2>Fencing experience since {business.foundedYear}.</h2><p>{aboutSummary}</p><Link className="text-action" to="/about">More about WEAL <ArrowRight size={16} /></Link></div>
        </div>
      </section>

      <section className="gallery-section section-pad">
        <div className="wrap">
          <div className="section-heading section-heading-row">
            <div><span className="eyebrow">PROJECT GALLERY</span><h2>Company photographs, not placeholders.</h2><p>Only photographs uploaded and verified by the company are shown here.</p></div>
            {gallery.length > 0 && <Link className="text-action" to="/projects">View gallery <ArrowRight size={16} /></Link>}
          </div>
          {gallery.length > 0 ? (
            <div className="gallery-grid home-gallery-grid">{gallery.map((item) => <figure key={item.id}><img src={item.image_url} alt={item.alt_text || item.title} loading="lazy" /><figcaption>{item.title}<small>Company image</small></figcaption></figure>)}</div>
          ) : (
            <div className="gallery-empty"><Fence size={26} aria-hidden="true" /><div><strong>{galleryError ? 'Gallery temporarily unavailable' : 'Verified project photographs are not added yet'}</strong><p>{galleryError || 'Contact us for product information. Company project images can be published after they are supplied and confirmed.'}</p></div><Link className="text-action" to="/contact">Make an enquiry <ArrowRight size={16} /></Link></div>
          )}
        </div>
      </section>

      <section className="home-contact">
        <div className="wrap home-contact-inner">
          <div><span className="eyebrow eyebrow-light">WEAL WIRE NETTING</span><h2>Let’s talk fencing.</h2><p>{business.tagline} Tell us about your site and the chain link fencing you need.</p></div>
          {enquiryAction}
        </div>
      </section>
    </>
  )
}
