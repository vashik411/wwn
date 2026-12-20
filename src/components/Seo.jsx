import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { business, pageSeo } from '../data/business.js'
import { useCompany } from '../hooks/useCompany.js'

export default function Seo() {
  const { pathname } = useLocation()
  const company = useCompany()

  useEffect(() => {
    const page = pageSeo[pathname] || pageSeo['/']
    document.title = page.title

    const setMeta = (selector, attributes, content) => {
      let element = document.querySelector(selector)
      if (!element) {
        element = document.createElement('meta')
        document.head.append(element)
      }
      Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value))
      element.content = content
    }

    setMeta('meta[name="description"]', { name: 'description' }, page.description)
    setMeta('meta[property="og:title"]', { property: 'og:title' }, page.title)
    setMeta('meta[property="og:description"]', { property: 'og:description' }, page.description)

    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.append(canonical)
    }
    canonical.href = `${window.location.origin}${pathname}`

    const organization = {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: business.name,
      url: window.location.origin,
      description: page.description,
      foundingDate: String(business.foundedYear),
      areaServed: { '@type': 'Country', name: business.country },
      knowsAbout: [business.focus, 'Fencing services', 'Wire netting'],
      ...(company.phone ? { telephone: company.phone } : {}),
      ...(company.email ? { email: company.email } : {}),
      ...(company.address || company.city ? { address: { '@type': 'PostalAddress', ...(company.address ? { streetAddress: company.address } : {}), ...(company.city ? { addressLocality: company.city } : {}), addressCountry: 'IN' } } : {}),
    }
    let script = document.querySelector('#local-business-schema')
    if (!script) {
      script = document.createElement('script')
      script.id = 'local-business-schema'
      script.type = 'application/ld+json'
      document.head.append(script)
    }
    script.textContent = JSON.stringify(organization)
  }, [company, pathname])

  return null
}
