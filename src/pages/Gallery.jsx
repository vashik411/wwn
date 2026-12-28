import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero.jsx'
import ProjectPortfolio from '../components/ProjectPortfolio.jsx'

export default function Gallery() {
  return (
    <div className="gallery-page-view">
      <PageHero
        eyebrow="OUR PROJECT PORTFOLIO"
        title="Real projects. Reliable fencing."
        copy="Explore chain link fencing installations and boundary projects across different properties and sites."
      />
      <section className="wrap section-pad gallery-page" aria-label="Project portfolio">
        <ProjectPortfolio />
      </section>
      <section className="gallery-enquiry">
        <div className="wrap gallery-enquiry-inner">
          <div>
            <span className="eyebrow eyebrow-light">PROJECT ENQUIRIES</span>
            <h2>Planning a fencing project?</h2>
            <p>Get in touch with us to discuss your fencing requirements.</p>
          </div>
          <Link className="button button-primary" to="/contact">Get a Free Quote <ArrowUpRight size={16} /></Link>
        </div>
      </section>
    </div>
  )
}
