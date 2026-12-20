import { ArrowRight, BadgeCheck, Factory, Fence, Handshake } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero.jsx'
import { aboutSummary, business } from '../data/business.js'
import { useCompany } from '../hooks/useCompany.js'

export default function About() {
  const company = useCompany()
  return (
    <>
      <PageHero
        eyebrow={`ABOUT ${business.name}`}
        title="A fencing business focused on chain link."
        copy={`${business.experience}. WEAL WIRE NETTING was established in ${business.foundedYear} and focuses on chain link fencing solutions.`}
      />
      <section className="about-story wrap section-pad">
        <div className="about-mesh" aria-hidden="true"><div className="mesh-lines" /><span>{business.foundedYear}<small>ESTABLISHED</small></span></div>
        <div className="about-copy">
          <span className="eyebrow">OUR BUSINESS</span>
          <h2>{business.tagline}</h2>
          <p>{aboutSummary}</p>
          {company.about && <p>{company.about}</p>}
          <p>Product range, materials, finishes, specifications and availability can vary. Contact the team to confirm the details for your specific requirement.</p>
          <div className="about-points">
            <span><BadgeCheck size={17} /> Established in {business.foundedYear}</span>
            <span><Fence size={17} /> Chain link fencing focus</span>
            <span><Handshake size={17} /> Retail, wholesale and contract enquiries</span>
          </div>
          <Link className="button button-primary" to="/contact">Talk to our team <ArrowRight size={16} /></Link>
        </div>
      </section>
      <section className="values-section">
        <div className="wrap">
          <div className="section-heading">
            <span className="eyebrow">HOW WE WORK</span>
            <h2>Clear details before a fencing decision.</h2>
            <p>Product-specific information is confirmed for the actual item and requirement—not assumed from a general claim.</p>
          </div>
          <div className="values-grid">
            <article><Factory aria-hidden="true" /><span className="eyebrow">MANUFACTURING</span><h3>Established manufacturer</h3><p>Our business has focused on fencing manufacturing and supply since {business.foundedYear}.</p></article>
            <article><Fence aria-hidden="true" /><span className="eyebrow">PRIMARY FOCUS</span><h3>Chain link fencing</h3><p>Chain link fencing solutions are the main offering highlighted across the website.</p></article>
            <article><Handshake aria-hidden="true" /><span className="eyebrow">ENQUIRIES</span><h3>Trade to individual</h3><p>Retail, wholesale, dealer, contractor and installation enquiries are welcome.</p></article>
          </div>
        </div>
      </section>
      <section className="wrap about-cta">
        <p>{business.secondaryTagline}</p>
        <Link className="button button-secondary" to="/services">Explore fencing services <ArrowRight size={16} /></Link>
      </section>
    </>
  )
}
