import { useEffect, useState } from 'react'
import { ArrowUpRight, Check, LoaderCircle } from 'lucide-react'
import { api, whatsappLink } from '../services/api.js'
import { useCompany } from '../hooks/useCompany.js'

export default function EnquiryForm({ kind = 'contact', compact = false, initialProductId = '' }) {
  const company = useCompany()
  const [products, setProducts] = useState([])
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [form, setForm] = useState({ name: '', business_name: '', phone: '', email: '', location: '', product_id: initialProductId || '', quantity: '', message: '' })
  const isContact = kind === 'contact'
  const isWholesale = kind === 'wholesale'
  useEffect(() => { api('/api/products').then(setProducts).catch(() => {}) }, [])
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setStatus('')
    const body = { ...form, type: kind, product_id: form.product_id ? Number(form.product_id) : null, quantity: form.quantity ? Number(form.quantity) : null }
    try {
      await api(isContact ? '/api/contact' : '/api/enquiries', { method: 'POST', body })
      setStatus('Thank you. Your enquiry has been received.')
      setForm({ name: '', business_name: '', phone: '', email: '', location: '', product_id: '', quantity: '', message: '' })
    } catch (error) {
      setStatus(`${error.message}. Please try again later or contact the company directly.`)
    } finally { setBusy(false) }
  }

  const selectedProduct = products.find((item) => item.id === Number(form.product_id))
  const wa = whatsappLink(company.whatsapp, `Hello, I would like to enquire about ${selectedProduct?.name || 'your fencing products'}. ${form.quantity ? `Quantity: ${form.quantity}. ` : ''}${form.location ? `Location: ${form.location}.` : ''}`)
  return (
    <form className={`enquiry-form${compact ? ' enquiry-form-compact' : ''}`} onSubmit={submit}>
      {!isContact && isWholesale && <label>Business name<input name="business_name" value={form.business_name} onChange={update} required maxLength="160" autoComplete="organization" /></label>}
      <div className="form-grid">
        <label>{isContact ? 'Your name' : 'Contact name'}<input name="name" value={form.name} onChange={update} required maxLength="120" autoComplete="name" /></label>
        <label>Phone number<input name="phone" value={form.phone} onChange={update} required type="tel" inputMode="tel" pattern="[+0-9 ()-]{8,18}" maxLength="18" autoComplete="tel" /></label>
      </div>
      {isContact && <label>Email address <span className="optional">(optional)</span><input name="email" value={form.email} onChange={update} type="email" maxLength="254" autoComplete="email" /></label>}
      <div className="form-grid">
        <label>Location<input name="location" value={form.location} onChange={update} required maxLength="160" autoComplete="address-level2" placeholder="City or district" /></label>
        <label>Product<select name="product_id" value={form.product_id} onChange={update}><option value="">Choose a product</option>{products.map((product) => <option value={product.id} key={product.id}>{product.name}</option>)}</select></label>
      </div>
      {!isContact && <label>{isWholesale ? 'Estimated quantity' : 'Required quantity'}<input name="quantity" value={form.quantity} onChange={update} type="number" min="1" max="100000000" placeholder={isWholesale ? 'Share your bulk requirement' : 'Enter quantity'} /></label>}
      <label>{isContact ? 'How can we help?' : 'Additional details'}<textarea name="message" value={form.message} onChange={update} rows={compact ? 3 : 4} maxLength="2000" placeholder="Tell us a little about your requirement" /></label>
      <div className="form-actions"><button className="button button-dark" type="submit" disabled={busy}>{busy ? <LoaderCircle size={16} className="spin" /> : <>{isContact ? 'Send enquiry' : 'Request a callback'} <ArrowUpRight size={16} /></>}</button>{wa && <a className="text-action" href={wa} target="_blank" rel="noreferrer">WhatsApp instead <ArrowUpRight size={15} /></a>}</div>
      {status && <p className="form-status" role="status">{status.includes('received') && <Check size={16} />} {status}</p>}
    </form>
  )
}