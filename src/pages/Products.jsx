import { useEffect, useState } from 'react'
import { ArrowUpRight, Fence } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero.jsx'
import { business, featuredOffering } from '../data/business.js'
import { api, whatsappLink } from '../services/api.js'
import { useCompany } from '../hooks/useCompany.js'

export default function Products() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const company = useCompany()

  useEffect(() => {
    let active = true
    Promise.all([api('/api/products'), api('/api/categories')])
      .then(([items, groups]) => {
        if (!active) return
        setProducts(items)
        setCategories(groups)
      })
      .catch(() => { if (active) setError('The live catalogue is unavailable. Contact us for current product details and availability.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const whatsApp = whatsappLink(company.whatsapp, `Hello, I would like to enquire about ${featuredOffering.title}.`)
  const listedCategories = categories
    .map((category) => ({ ...category, products: products.filter((product) => product.category_id === category.id) }))
    .filter((category) => category.products.length > 0)

  return (
    <>
      <PageHero
        eyebrow="PRODUCTS"
        title={business.focus}
        copy="Chain link fencing is our primary offering. Contact us to confirm available options, product specifications and current availability."
      />
      <section className="wrap section-pad catalogue-page">
        <article className="catalogue-feature">
          <div className="catalogue-feature-art" aria-hidden="true"><div className="mesh-lines" /><Fence size={42} /></div>
          <div className="catalogue-feature-copy">
            <span className="eyebrow">PRIMARY FENCING SOLUTION</span>
            <h2>{featuredOffering.title}</h2>
            <p>{featuredOffering.description}</p>
            <div className="hero-actions">
              <Link className="button button-primary" to="/contact">Enquire about chain link <ArrowUpRight size={16} /></Link>
              {whatsApp && <a className="button button-outline-dark" href={whatsApp} target="_blank" rel="noreferrer">WhatsApp us <ArrowUpRight size={16} /></a>}
            </div>
          </div>
        </article>

        <div className="section-heading catalogue-heading-main">
          <span className="eyebrow">CURRENT LISTINGS</span>
          <h2>Company-confirmed products</h2>
          <p>Only products entered by the company are shown below. Specifications and prices are not assumed.</p>
        </div>

        {error && <p className="inline-notice" role="status">{error}</p>}
        {listedCategories.map((category) => (
          <section className="catalogue-group" key={category.id} aria-labelledby={`category-${category.id}`}>
            <div className="catalogue-heading"><h3 id={`category-${category.id}`}>{category.name}</h3><span>{category.products.length} {category.products.length === 1 ? 'listing' : 'listings'}</span></div>
            <div className="product-grid">
              {category.products.map((product) => {
                const productWhatsapp = whatsappLink(company.whatsapp, `Hello, I would like to enquire about ${product.name}.`)
                return (
                  <article className="product-card" key={product.id}>
                    <div className="product-card-top">
                      {product.image_url ? <img src={product.image_url} alt={product.name} loading="lazy" /> : <Fence size={34} aria-hidden="true" />}
                      <span className="product-kicker">{category.name}</span>
                    </div>
                    <div className="product-card-copy">
                      <h3>{product.name}</h3>
                      <p>{product.description || 'Contact us for current product details and availability.'}</p>
                      {product.material && <p className="product-meta"><strong>Material</strong>{product.material}</p>}
                      {product.sizes?.length > 0 && <p className="product-meta"><strong>Available sizes</strong>{product.sizes.join(', ')}</p>}
                      {product.specifications && Object.keys(product.specifications).length > 0 && <p className="product-meta"><strong>Specifications</strong>{Object.entries(product.specifications).map(([key, value]) => `${key}: ${value}`).join(' · ')}</p>}
                      <div className="product-actions"><Link to={`/contact?product=${product.id}`}>Enquire <ArrowUpRight size={15} /></Link>{productWhatsapp && <a href={productWhatsapp} target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight size={15} /></a>}</div>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        ))}
        {!loading && !error && !listedCategories.length && (
          <div className="catalogue-empty"><Fence size={25} aria-hidden="true" /><div><h3>No detailed product listings yet</h3><p>Contact us about {featuredOffering.title.toLowerCase()} and the team will confirm current specifications and availability.</p></div><Link className="button button-secondary" to="/contact">Make an enquiry <ArrowUpRight size={15} /></Link></div>
        )}
        {loading && <p className="catalogue-empty" role="status">Loading company product listings…</p>}
      </section>
    </>
  )
}
