import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { ArrowUpRight, Menu, MessageCircle, X } from 'lucide-react'
import BrandLogo from '../components/BrandLogo.jsx'
import { business } from '../data/business.js'
import { useCompany } from '../hooks/useCompany.js'
import { whatsappLink } from '../services/api.js'

const links = [['/', 'Home'], ['/about', 'About Us'], ['/products', 'Products'], ['/services', 'Services'], ['/projects', 'Gallery'], ['/contact', 'Contact Us']]
const copyrightYear = new Date().getFullYear()

export default function SiteLayout() {
  const [open, setOpen] = useState(false)
  const company = useCompany()
  const whatsApp = whatsappLink(company.whatsapp, `Hello, I would like to enquire about ${business.focus}.`)
  return <>
    <div className="topline"><span>{business.tagline}</span><span>{business.secondaryTagline}</span></div>
    <header className="site-header">
      <Link className="brand" to="/" aria-label={`${business.name}, home`}><BrandLogo light /></Link>
      <button className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((value) => !value)}>{open ? <X /> : <Menu />}</button>
      <nav className={open ? 'main-nav nav-open' : 'main-nav'} aria-label="Main navigation">{links.map(([path, label]) => <NavLink key={path} to={path} end={path === '/'} onClick={() => setOpen(false)}>{label}</NavLink>)}</nav>
      {whatsApp ? <a className="header-cta" href={whatsApp} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp Enquiry <ArrowUpRight size={15} /></a> : <Link className="header-cta" to="/contact">Get a Quote <ArrowUpRight size={15} /></Link>}
    </header>
    <main><Outlet /></main>
    <footer className="site-footer"><div className="footer-main">
      <div className="footer-about"><Link className="brand" to="/" aria-label={`${business.name}, home`}><BrandLogo light /></Link><p>{business.tagline} {business.experience}. Chain link fencing is our primary business focus.</p></div>
      <div><h3>Explore</h3><Link to="/about">About us</Link><Link to="/products">Products</Link><Link to="/services">Fencing services</Link><Link to="/projects">Gallery</Link><Link to="/wholesale">Wholesale enquiries</Link><Link to="/retail">Retail enquiries</Link></div>
      <div><h3>Get in touch</h3>{company.phone && <a href={`tel:${company.phone}`}>{company.phone}</a>}{company.email && <a href={`mailto:${company.email}`}>{company.email}</a>}{(company.address || company.city) && <span>{[company.address, company.city].filter(Boolean).join(', ')}</span>}{whatsApp && <a href={whatsApp} target="_blank" rel="noreferrer">WhatsApp us <ArrowUpRight size={14} /></a>}{!company.phone && !company.email && !company.whatsapp && <Link to="/contact">Send an enquiry</Link>}</div>
    </div><div className="footer-bottom"><span>© {copyrightYear} {business.name}. All rights reserved.</span><span>Established {business.foundedYear} · {business.country}</span></div></footer>
  </>
}