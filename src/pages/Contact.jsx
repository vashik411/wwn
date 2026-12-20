import { useSearchParams } from 'react-router-dom'
import { Clock3, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import BrandLogo from '../components/BrandLogo.jsx'
import PageHero from '../components/PageHero.jsx'
import EnquiryForm from '../components/EnquiryForm.jsx'
import { business } from '../data/business.js'
import { useCompany } from '../hooks/useCompany.js'
import { whatsappLink } from '../services/api.js'

export default function Contact() {
  const company = useCompany()
  const [params] = useSearchParams()
  const whatsApp = whatsappLink(company.whatsapp, `Hello, I would like to enquire about ${business.focus}.`)
  return <><PageHero eyebrow="CONTACT WEAL WIRE NETTING" title="Let’s talk about your fencing requirement." copy="Send us a few details and the team can follow up about chain link fencing and current product information." /><section className="contact-section wrap section-pad"><div className="contact-info"><div className="contact-brand"><BrandLogo /></div><span className="eyebrow">GET IN TOUCH</span><h2>A real conversation starts here.</h2><p>Use the contact details configured by the company, or send an enquiry using the form.</p><div className="contact-detail-list"><div><Phone /><span><strong>Phone</strong>{company.phone ? <a href={`tel:${company.phone}`}>{company.phone}</a> : <small>Contact number not configured</small>}</span></div><div><MessageCircle /><span><strong>WhatsApp</strong>{whatsApp ? <a href={whatsApp} target="_blank" rel="noreferrer">Message WEAL WIRE NETTING</a> : <small>WhatsApp number not configured</small>}</span></div><div><Mail /><span><strong>Email</strong>{company.email ? <a href={`mailto:${company.email}`}>{company.email}</a> : <small>Email address not configured</small>}</span></div><div><MapPin /><span><strong>Business location</strong>{company.address || company.city ? <small>{[company.address, company.city].filter(Boolean).join(', ')}</small> : <small>Location not configured</small>}</span></div><div><Clock3 /><span><strong>Business hours</strong><small>{company.working_hours || 'Hours not configured'}</small></span></div></div>{company.map_embed_url && <div className="map-frame"><iframe src={company.map_embed_url} title="Company location map" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div>}</div><div className="form-panel"><div className="form-panel-head"><span className="eyebrow">ENQUIRY FORM</span><h2>How can we help?</h2><p>Your details are used only to respond to this enquiry.</p></div><EnquiryForm kind="contact" initialProductId={params.get('product')} /></div></section></>
}