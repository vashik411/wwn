import { useEffect, useState } from 'react'
import { Image as ImageIcon } from 'lucide-react'
import PageHero from '../components/PageHero.jsx'
import { api } from '../services/api.js'

const examples = [['Agricultural landscape', 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80', 'Wide view across cultivated farmland'], ['Rural boundary', 'https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=900&q=80', 'Open countryside and green field'], ['Field work', 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1000&q=80', 'Agricultural field in daylight'], ['Landscape detail', 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80', 'Expansive natural landscape']]

export default function Gallery() {
  const [items, setItems] = useState([])
  useEffect(() => { api('/api/gallery').then(setItems).catch(() => {}) }, [])
  return <><PageHero eyebrow="GALLERY & PROJECTS" title="A closer look at fencing in context." copy="Illustrative landscape imagery is shown until company manufacturing and installation photographs are added. No project images here imply a completed company installation." /><section className="gallery-section wrap section-pad"><div className="gallery-note"><ImageIcon size={18} /><p>Illustrative imagery. The company admin can add verified manufacturing and completed-project photographs.</p></div><div className="gallery-grid">{items.length ? items.map((item) => <figure key={item.id}><img src={item.image_url} alt={item.alt_text || item.title} loading="lazy" /><figcaption>{item.title}<small>Company image</small></figcaption></figure>) : examples.map(([title, src, alt], index) => <figure key={title} className={`gallery-tile gallery-tile-${index + 1}`}><img src={src} alt={alt} loading="lazy" /><figcaption>{title}<small>Illustrative image</small></figcaption></figure>)}</div></section></>
}