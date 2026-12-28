import {
  ArrowRight,
  Check,
  ClipboardList,
  Hammer,
  Package,
  Ruler,
  UsersRound,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { serviceOfferings, serviceWorkflowSteps } from '../data/fencingServices.js'

const workflowIcons = {
  requirements: ClipboardList,
  measurement: Ruler,
  materials: Package,
  workers: UsersRound,
  installation: Hammer,
}

const offeringIcons = {
  materials: Package,
  installation: Hammer,
}

function toTitleCase(value) {
  return value.toLowerCase().replace(/\b[a-z]/g, (letter) => letter.toUpperCase())
}

export default function FencingServices({ id, pageHeading = false }) {
  const Heading = pageHeading ? 'h1' : 'h2'

  return (
    <section className="fencing-services-section section-pad" id={id}>
      <div className="wrap">
        <div className="section-heading fencing-services-heading">
          <span className="eyebrow">OUR FENCING SERVICES</span>
          <Heading>From Fencing Materials to Complete Installation.</Heading>
          <p>Whether you need quality fencing materials or a complete fencing solution, WEAL WIRE NETTING can help you with your project requirements.</p>
        </div>

        <ol className="service-workflow" aria-label="Fencing service process">
          {serviceWorkflowSteps.map((step) => {
            const Icon = workflowIcons[step.icon]

            return (
              <li className="service-workflow-step" key={step.title}>
                <article className="service-workflow-card">
                  <span className="service-workflow-icon"><Icon size={19} strokeWidth={1.8} aria-hidden="true" /></span>
                  <h3>{toTitleCase(step.title)}</h3>
                  <p>{step.description}</p>
                </article>
              </li>
            )
          })}
        </ol>

        <div className="service-offerings">
          {serviceOfferings.map((offering) => {
            const Icon = offeringIcons[offering.icon]
            const action = offering.href
              ? <Link className="button button-primary service-offering-button" to={offering.href}>{offering.action} <ArrowRight size={16} aria-hidden="true" /></Link>
              : <Link className="button button-primary service-offering-button" to={`/contact?enquiryType=${encodeURIComponent(offering.enquiryType)}`}>{offering.action} <ArrowRight size={16} aria-hidden="true" /></Link>

            return (
              <article className={`service-offering service-offering-${offering.id}`} key={offering.id}>
                <div className="service-offering-heading">
                  <span className="service-offering-icon"><Icon size={20} strokeWidth={1.8} aria-hidden="true" /></span>
                </div>
                <span className="eyebrow">{toTitleCase(offering.eyebrow)}</span>
                <h3>{offering.title}</h3>
                <p>{offering.description}</p>
                <ul>
                  {offering.items.map((item) => <li key={item}><Check size={15} aria-hidden="true" />{item}</li>)}
                </ul>
                {action}
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
