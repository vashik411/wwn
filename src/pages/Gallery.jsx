import { useEffect, useState } from 'react'
import { ArrowRight, Fence, Image as ImageIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero.jsx'
import { api } from '../services/api.js'

export default function Gallery() {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api('/api/gallery')
      .then((images) => { if (active) setItems(images) })
      .catch(() => { if (active) setError('The verified company gallery is temporarily unavailable.') })
    return () => { active = false }
  }, [])

  return (
    <>
      <PageHero
        eyebrow="COMPANY GALLERY"
        title="Real work. Verified photographs."
        copy="This gallery is reserved for company-supplied product, manufacturing and completed-project photography."
      />
      <section className="wrap section-pad gallery-page">
        <div className="gallery-note"><ImageIcon size={20} aria-hidden="true" /><p>Illustrative stock photos are not presented as WEAL WIRE NETTING projects. Images appear here after the company uploads and verifies them.</p></div>
        {error && <p className="inline-notice" role="status">{error}</p>}
        {items.length > 0 ? (
          <div className="gallery-grid">
            {items.map((item) => <figure key={item.id}><img src={item.image_url} alt={item.alt_text || item.title} loading="lazy" /><figcaption>{item.title}<small>Company image</small></figcaption></figure>)}
          </div>
        ) : !error && (
          <div className="gallery-empty"><Fence size={30} aria-hidden="true" /><h2>Company photographs will appear here.</h2><p>No product or project images have been published yet. Contact us for current product information.</p><Link className="text-action" to="/contact">Make an enquiry <ArrowRight size={16} /></Link></div>
        )}
      </section>
    </>
  )
}
