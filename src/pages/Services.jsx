import { ArrowRight, Building2, CloudSun, Fence, Factory, Gauge, HardHat, Home, Layers, Ruler, ShieldCheck, Tractor, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero.jsx'
import { applications, services, specificationChecks } from '../data/business.js'

const serviceIcons = [Fence, Factory, Home, Tractor, Building2, Ruler, Truck, HardHat]
const specificationIcons = [ShieldCheck, Gauge, Layers, CloudSun, HardHat, Ruler]

export default function Services() {
  return (
    <>
      <PageHero
        eyebrow="FENCING SERVICES"
        title="Fencing solutions, centred on chain link."
        copy="Tell us what you are fencing, where the site is and what you need. We will confirm current options and product details with you."
      />
      <section className="wrap section-pad">
        <div className="section-heading">
          <span className="eyebrow">HOW WE CAN HELP</span>
          <h2>One fencing focus. Multiple applications.</h2>
          <p>Chain link fencing is our primary business focus. We also welcome enquiries for the following applications and services.</p>
        </div>
        <div className="service-cards">
          {services.map(({ title, description }, index) => {
            const Icon = serviceIcons[index]
            return (
              <article className={`service-card${index === 0 ? ' service-card-featured' : ''}`} key={title}>
                <span className="service-card-number">{String(index + 1).padStart(2, '0')}</span>
                <Icon size={25} strokeWidth={1.7} aria-hidden="true" />
                <h2>{title}</h2>
                <p>{description}</p>
                {index === 0 && <Link className="text-action" to="/products">Explore chain link fencing <ArrowRight size={16} /></Link>}
              </article>
            )
          })}
        </div>
      </section>
      <section className="application-section">
        <div className="wrap application-layout">
          <div className="section-heading">
            <span className="eyebrow eyebrow-light">APPLICATIONS</span>
            <h2>What are you securing?</h2>
            <p>Share the site type and location so the team can discuss suitable options and current specifications.</p>
          </div>
          <ul className="application-list">
            {applications.map((application) => <li key={application}><Fence size={17} aria-hidden="true" />{application}</li>)}
          </ul>
        </div>
      </section>
      <section className="specification-section section-pad">
        <div className="wrap">
          <div className="section-heading">
            <span className="eyebrow">PRODUCT DETAILS TO CONFIRM</span>
            <h2>Choose by the needs of your site.</h2>
            <p>GSM, coating, rust resistance, weather performance and durability depend on the specific product. Ask the team to confirm product details before ordering.</p>
          </div>
          <div className="specification-grid">
            {specificationChecks.map(({ title, description }, index) => {
              const Icon = specificationIcons[index]
              return <article key={title}><Icon size={22} aria-hidden="true" /><div><h3>{title}</h3><p>{description}</p></div></article>
            })}
          </div>
        </div>
      </section>
      <section className="wrap cta-panel">
        <div>
          <span className="eyebrow">WHOLESALE, RETAIL & CONTRACT ENQUIRIES</span>
          <h2>Start with your fencing requirement.</h2>
          <p>Contact us for current product details, quantities and availability.</p>
        </div>
        <div className="cta-panel-actions">
          <Link className="button button-primary" to="/contact">Request a quote <ArrowRight size={16} /></Link>
          <Link className="text-action" to="/wholesale">Wholesale enquiries</Link>
        </div>
      </section>
    </>
  )
}
