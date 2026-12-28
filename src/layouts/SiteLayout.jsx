import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { ArrowUpRight, Mail, MapPin, Menu, MessageCircle, Phone, X } from 'lucide-react'
import BrandLogo from '../components/BrandLogo.jsx'
import { business } from '../data/business.js'
import { useCompany } from '../hooks/useCompany.js'
import { whatsappLink } from '../services/api.js'

const links = [['home', 'Home'], ['products', 'Products'], ['services', 'Services'], ['gallery', 'Gallery'], ['about', 'About Us']]
const copyrightYear = new Date().getFullYear()

export default function SiteLayout() {
  const [open, setOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const { pathname } = useLocation()
  const company = useCompany()
  const whatsApp = whatsappLink(company.whatsapp, `Hello, I would like to enquire about ${business.focus}.`)
  const footerWhatsApp = whatsappLink('7708679501', `Hello, I would like to enquire about ${business.focus}.`)

  useEffect(() => {
    if (pathname !== '/') return undefined

    const updateActiveSection = () => {
      const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0
      const sections = links.map(([id]) => document.getElementById(id)).filter(Boolean)
      const current = sections
        .filter((section) => section.getBoundingClientRect().top <= headerHeight + 12)
        .at(-1)
      setActiveSection(current?.id ?? 'home')
    }

    updateActiveSection()
    window.addEventListener('scroll', updateActiveSection, { passive: true })
    window.addEventListener('resize', updateActiveSection)
    return () => {
      window.removeEventListener('scroll', updateActiveSection)
      window.removeEventListener('resize', updateActiveSection)
    }
  }, [pathname])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('products-scroll-snap', pathname === '/products')
    return () => root.classList.remove('products-scroll-snap')
  }, [pathname])

  return <>
    <div className="topline"><span>{business.tagline}</span><span>{business.secondaryTagline}</span></div>
    <header className="site-header">
      <Link className="brand" to="/" aria-label={`${business.name}, home`}><BrandLogo light /></Link>
      <button className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((value) => !value)}>{open ? <X /> : <Menu />}</button>
      <nav className={open ? 'main-nav nav-open' : 'main-nav'} aria-label="Main navigation">{links.map(([id, label]) => {
        const isActive = pathname === '/about' ? id === 'about' : pathname === '/' && activeSection === id
        return <Link key={id} to={`/#${id}`} className={isActive ? 'active' : undefined} aria-current={isActive ? 'location' : undefined} onClick={() => setOpen(false)}>{label}</Link>
      })}</nav>
      {whatsApp ? <a className="header-cta" href={whatsApp} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp Enquiry <ArrowUpRight size={15} /></a> : <Link className="header-cta" to="/contact">Get a Quote <ArrowUpRight size={15} /></Link>}
    </header>
    <main><Outlet /></main>
    <footer className="site-footer"><div className="footer-main">
      <div className="footer-contact">
        <Link className="brand" to="/" aria-label={`${business.name}, home`}><BrandLogo light /></Link>
        <h3>Get in Touch</h3>
        <div className="footer-contact-list">
          <div className="footer-contact-item">
            <Phone size={16} aria-hidden="true" />
            <div className="footer-contact-copy">
              <strong>Phone</strong>
              <span className="footer-contact-numbers"><a href="tel:7708679501">7708679501</a><span aria-hidden="true"></span></span>
            </div>
          </div>
          {footerWhatsApp && <div className="footer-contact-item">
            <MessageCircle size={16} aria-hidden="true" />
            <div className="footer-contact-copy">
              <strong>WhatsApp</strong>
              <a href={footerWhatsApp} target="_blank" rel="noreferrer">7708679501</a>
            </div>
          </div>}
          <div className="footer-contact-item">
            <Mail size={16} aria-hidden="true" />
            <div className="footer-contact-copy">
              <strong>Email</strong>
              <a href="mailto:wwnwealwirenetting@gmail.com">wwnwealwirenetting@gmail.com</a>
            </div>
          </div>
          <div className="footer-contact-item">
            <MapPin size={16} aria-hidden="true" />
            <div className="footer-contact-copy">
              <strong>Business location</strong>
              <span>Panaiyur, ECR</span>
            </div>
          </div>
        </div>
      </div>
      <div className="footer-explore"><h3>Explore</h3><Link to="/">Home</Link><Link to="/products">Products</Link><Link to="/services">Fencing Services</Link><Link to="/projects">Gallery</Link><Link to="/#about">About Us</Link></div>
    </div><div className="footer-bottom"><span>© {copyrightYear} {business.name}. All rights reserved.</span><span>Established {business.foundedYear} · {business.country}</span></div></footer>
    <div className="floating-contact-actions" role="group" aria-label="Quick contact options">
      <a
        className="floating-contact-action floating-contact-whatsapp"
        href="https://wa.me/917708679501"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp us at 7708679501"
      >
        <MessageCircle size={19} aria-hidden="true" />
        <span>WhatsApp us</span>
      </a>
      <a
        className="floating-contact-action floating-contact-call"
        href="tel:+917708679501"
        aria-label="Call us at 7708679501"
      >
        <Phone size={18} aria-hidden="true" />
        <span>Call us</span>
      </a>
    </div>
  </>
}