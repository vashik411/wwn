import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useCompany } from '../hooks/useCompany.js'
import { whatsappLink } from '../services/api.js'

const links = [['/products', 'Products'], ['/wholesale', 'Wholesale'], ['/retail', 'Retail'], ['/about', 'About'], ['/projects', 'Projects'], ['/contact', 'Contact']]
const copyrightYear = new Date().getFullYear()

export default function SiteLayout() {
  const [open, setOpen] = useState(false)
  const company = useCompany()
  const whatsApp = whatsappLink(company.whatsapp, 'Hello, I would like to enquire about your fencing products.')
  return <>
    <div className="topline"><span>Manufacturing fencing solutions since 2011</span><span>Wholesale &amp; retail enquiries welcome</span></div>
    <header className="site-header">
      <Link className="brand" to="/" aria-label={`${company.legal_name}, home`}><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><span className="brand-name">{company.legal_name}<small>FENCING MANUFACTURER · INDIA</small></span></Link>
      <button className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((value) => !value)}>{open ? <X /> : <Menu />}</button>
      <nav className={open ? 'main-nav nav-open' : 'main-nav'} aria-label="Main navigation">{links.map(([path, label]) => <NavLink key={path} to={path} onClick={() => setOpen(false)}>{label}</NavLink>)}</nav>
      <Link className="header-cta" to="/contact">Get a quote <ArrowUpRight size={15} /></Link>
    </header>
    <main><Outlet /></main>
    <footer className="site-footer"><div className="footer-main">
      <div className="footer-about"><Link className="brand brand-inverted" to="/"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><span className="brand-name">{company.legal_name}<small>FENCING MANUFACTURER · INDIA</small></span></Link><p>Fencing made for the long run. Manufacturing and supplying fencing products since 2011.</p></div>
      <div><h3>Explore</h3><Link to="/products">Product catalogue</Link><Link to="/wholesale">Wholesale &amp; dealers</Link><Link to="/retail">Retail enquiries</Link><Link to="/about">About us</Link></div>
      <div><h3>Get in touch</h3>{company.phone ? <a href={`tel:${company.phone}`}>{company.phone}</a> : <span className="placeholder">Phone number to be added</span>}{company.email ? <a href={`mailto:${company.email}`}>{company.email}</a> : <span className="placeholder">Email address to be added</span>}{company.address && <span>{company.address}{company.city ? `, ${company.city}` : ''}</span>}{whatsApp && <a href={whatsApp} target="_blank" rel="noreferrer">WhatsApp us <ArrowUpRight size={14} /></a>}</div>
    </div><div className="footer-bottom"><span>© {copyrightYear} {company.legal_name}. All rights reserved.</span><span>Established 2011 · India</span></div></footer>
  </>
}