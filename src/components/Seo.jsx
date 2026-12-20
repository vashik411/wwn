import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useCompany } from '../hooks/useCompany.js'
import { api } from '../services/api.js'

const pageDetails = {
  '/': ['RCC Fencing Poles & Wire Products | Indian Manufacturer', 'Manufacturer and supplier of RCC concrete fencing poles and fencing wire products for agricultural, residential, commercial and industrial requirements across India.'],
  '/products': ['Fencing Products | RCC Poles, Barbed Wire & More', 'Browse current fencing product listings. Contact the manufacturer for verified sizes, specifications, materials and availability.'],
  '/wholesale': ['Wholesale Fencing Materials & Dealer Enquiries', 'Wholesale, dealer, distributor, contractor and bulk enquiries for fencing products across India.'],
  '/retail': ['Retail Fencing Product Enquiries', 'Request current product information for individual fencing requirements.'],
  '/about': ['About the Fencing Manufacturer | Established 2011', 'Learn about an Indian fencing manufacturer established in 2011, serving wholesale and retail requirements.'],
  '/projects': ['Fencing Gallery & Projects', 'Illustrative fencing and landscape imagery. Verified company project images can be managed by the company team.'],
  '/contact': ['Contact the Fencing Manufacturer', 'Contact the company team about fencing products, wholesale requirements and retail enquiries.'],
}

export default function Seo() {
  const { pathname } = useLocation()
  const company = useCompany()
  const [products, setProducts] = useState([])
  useEffect(() => { api('/api/products').then(setProducts).catch(() => {}) }, [pathname])
  useEffect(() => {
    const [title, description] = pageDetails[pathname] || pageDetails['/']
    document.title = title
    let meta = document.querySelector('meta[name="description"]')
    if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.append(meta) }
    meta.content = description
    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical) }
    canonical.href = `${window.location.origin}${pathname}`
    const structuredData = {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: company.legal_name,
      url: window.location.origin,
      description,
      foundingDate: '2011',
      areaServed: { '@type': 'Country', name: 'India' },
      ...(company.phone ? { telephone: company.phone } : {}),
      ...(company.email ? { email: company.email } : {}),
      ...(company.address || company.city ? { address: { '@type': 'PostalAddress', ...(company.address ? { streetAddress: company.address } : {}), ...(company.city ? { addressLocality: company.city } : {}), addressCountry: 'IN' } } : {}),
    }
    let script = document.querySelector('#local-business-schema')
    if (!script) { script = document.createElement('script'); script.id = 'local-business-schema'; script.type = 'application/ld+json'; document.head.append(script) }
    const graph = [structuredData, ...products.map((product) => ({
      '@type': 'Product',
      name: product.name,
      description: product.description || undefined,
      category: product.category?.name,
      image: product.image_url ? new URL(product.image_url, window.location.origin).href : undefined,
    }))]
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
  }, [company, pathname, products])
  return null
}