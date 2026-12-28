import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import SiteLayout from './layouts/SiteLayout.jsx'
import Home from './pages/Home.jsx'
import Products from './pages/Products.jsx'
import Services from './pages/Services.jsx'
import Service from './pages/Service.jsx'
import Gallery from './pages/Gallery.jsx'
import Contact from './pages/Contact.jsx'
import Admin from './pages/Admin.jsx'
import Seo from './components/Seo.jsx'
import Analytics from './components/Analytics.jsx'

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  useEffect(() => {
    if (!hash) return
    const targetId = decodeURIComponent(hash.slice(1))
    window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start',
      })
    })
  }, [hash, pathname])
  return null
}

function AboutRedirect() {
  const { search, hash } = useLocation()
  const isEnquiryLink = Boolean(search) || hash === '#contact'
  const destination = isEnquiryLink
    ? { pathname: '/contact', search, hash: hash === '#contact' ? hash : '' }
    : { pathname: '/', hash: '#about' }
  return <Navigate to={destination} replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Seo />
      <Analytics />
      <Routes>
        <Route path="/admin" element={<Admin />} />
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/services" element={<Services />} />
          <Route path="/wholesale" element={<Service kind="wholesale" />} />
          <Route path="/retail" element={<Service kind="retail" />} />
          <Route path="/about" element={<AboutRedirect />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/projects" element={<Gallery />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
