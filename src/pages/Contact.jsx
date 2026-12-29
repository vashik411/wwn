import { useSearchParams } from 'react-router-dom'
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import BrandLogo from '../components/BrandLogo.jsx'
import PageHero from '../components/PageHero.jsx'
import EnquiryForm from '../components/EnquiryForm.jsx'
import { business } from '../data/business.js'
import { useCompany } from '../hooks/useCompany.js'

export default function Contact() {
  return (
    <div className="contact-page">
      <PageHero
        eyebrow="CONTACT WEAL WIRE NETTING"
        title="Let's talk about your fencing requirements."
        copy="Send us a few details and our team will follow up about chain link fencing and current product information."
      />
      <ContactSection />
    </div>
  )
}

export function ContactSection() {
  const [params] = useSearchParams()
  const company = useCompany()
  const productName = params.get('productName') || ''
  const meshSize = params.get('meshSize') || ''
  return (
    <section id="contact" className="contact-section wrap section-pad">
      <div className="contact-info">
        <div className="contact-brand"><BrandLogo /></div>
        <span className="eyebrow">GET IN TOUCH</span>
        <h2>A real conversation starts here.</h2>
        <p>Contact our team directly or send your fencing requirements through the enquiry form.</p>
        <div className="contact-detail-list">
          <div>
            <Phone aria-hidden="true" />
            <span>
              <strong>Phone</strong>
              <a href="tel:+917708679501">7708679501</a>
            </span>
          </div>
          <div>
            <MessageCircle aria-hidden="true" />
            <span>
              <strong>WhatsApp</strong>
              <a href="https://wa.me/917708679501" target="_blank" rel="noopener noreferrer">7708679501</a>
            </span>
          </div>
          <div>
            <Mail aria-hidden="true" />
            <span>
              <strong>Email</strong>
              <a href="mailto:wwnwealwirenetting@gmail.com">wwnwealwirenetting@gmail.com</a>
            </span>
          </div>
          <div>
            <MapPin aria-hidden="true" />
            <span>
              <strong>Business location</strong>
              <a href={company.map_embed_url || business.mapUrl} target="_blank" rel="noopener noreferrer">{company.address || business.address}</a>
            </span>
          </div>
        </div>
      </div>

      <div className="form-panel">
        <div className="form-panel-head">
          <span className="eyebrow">ENQUIRY FORM</span>
          <h2>How can we help?</h2>
          <p>Your details are used only to respond to this enquiry.</p>
        </div>
        <EnquiryForm
          key={JSON.stringify([params.get('product'), productName, meshSize])}
          kind="contact"
          initialProductId={params.get('product')}
          initialProductName={productName}
          initialMeshSize={meshSize}
        />
      </div>
    </section>
  )
}