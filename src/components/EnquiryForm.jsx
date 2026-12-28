import { useEffect, useState } from 'react'
import { ArrowUpRight, Check, LoaderCircle } from 'lucide-react'
import { api, whatsappLink } from '../services/api.js'
import { useCompany } from '../hooks/useCompany.js'
import { serviceEnquiryTypes } from '../data/fencingServices.js'
import { fencingProducts } from '../data/products.js'

const catalogueProductValue = (product) => `catalogue:${product.id}`

function updateQuoteDetails(message, productName, meshSize) {
  const additionalDetails = message
    .split('\n')
    .filter((line) => !line.startsWith('Product: ') && !line.startsWith('Mesh size: '))
  const quoteDetails = [
    productName && `Product: ${productName}`,
    meshSize && `Mesh size: ${meshSize}`,
  ].filter(Boolean)

  return [...quoteDetails, ...additionalDetails].join('\n')
}

function updateEnquiryType(message, enquiryType) {
  const additionalDetails = message
    .split('\n')
    .filter((line) => !line.startsWith('Enquiry type: '))
  return [...(enquiryType ? [`Enquiry type: ${enquiryType}`] : []), ...additionalDetails].join('\n')
}

function getRequirementDetails(message) {
  return message
    .split('\n')
    .filter((line) => !line.startsWith('Enquiry type: ') && !line.startsWith('Product: ') && !line.startsWith('Mesh size: '))
    .join('\n')
    .trim()
}

export default function EnquiryForm({ kind = 'contact', compact = false, initialProductId = '', initialProductName = '', initialMeshSize = '', initialEnquiryType = '' }) {
  const company = useCompany()
  const [products, setProducts] = useState([])
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const initialCatalogueProduct = fencingProducts.find((product) => product.name.toLowerCase() === initialProductName.toLowerCase())
  const startingEnquiryType = serviceEnquiryTypes.includes(initialEnquiryType) ? initialEnquiryType : ''
  const [selectedEnquiryType, setSelectedEnquiryType] = useState(startingEnquiryType)
  const [selectedMeshSize, setSelectedMeshSize] = useState(initialMeshSize)
  const quoteDetails = [
    startingEnquiryType && `Enquiry type: ${startingEnquiryType}`,
    initialProductName && `Product: ${initialProductName}`,
    initialMeshSize && `Mesh size: ${initialMeshSize}`,
  ].filter(Boolean).join('\n')
  const [form, setForm] = useState({ name: '', business_name: '', phone: '', email: '', location: '', product_id: initialProductId || (initialCatalogueProduct ? catalogueProductValue(initialCatalogueProduct) : initialProductName ? 'requested' : ''), quantity: '', message: quoteDetails })
  const isContact = kind === 'contact'
  const isWholesale = kind === 'wholesale'
  useEffect(() => {
    let active = true
    api('/api/products').then((items) => {
      if (!active) return
      setProducts(items)
      setForm((current) => {
        const catalogueProduct = fencingProducts.find((product) => catalogueProductValue(product) === current.product_id)
        const currentName = catalogueProduct?.name || (current.product_id === 'requested' ? initialProductName : '')
        const matchingProduct = items.find((item) => item.name.toLowerCase() === currentName.toLowerCase())
        return matchingProduct ? { ...current, product_id: String(matchingProduct.id) } : current
      })
    }).catch(() => {})
    return () => { active = false }
  }, [initialProductId, initialProductName])

  const selectedCatalogueProduct = fencingProducts.find((product) => catalogueProductValue(product) === form.product_id)
  const selectedProduct = products.find((item) => String(item.id) === form.product_id)
  const selectedProductName = selectedCatalogueProduct?.name || selectedProduct?.name || (form.product_id === 'requested' ? initialProductName : '')
  const quoteMeshSize = selectedProductName === 'Chain Link Wire Netting' ? selectedMeshSize : ''
  const quoteSelection = [selectedProductName, quoteMeshSize].filter(Boolean).join(' · ')
  const enquiryFocus = [selectedEnquiryType, selectedProductName].filter(Boolean).join(' / ') || 'your fencing products'
  const wa = whatsappLink(company.whatsapp, `Hello, I would like to enquire about ${enquiryFocus}${quoteMeshSize ? `, mesh size ${quoteMeshSize}` : ''}. ${form.quantity ? `Quantity: ${form.quantity}. ` : ''}${form.location ? `Location: ${form.location}.` : ''}`)

  function update(event) {
    const { name, value } = event.target
    if (name === 'enquiryType') {
      setSelectedEnquiryType(value)
      setForm((current) => ({ ...current, message: updateEnquiryType(current.message, value) }))
      return
    }

    if (name !== 'product_id') {
      setForm((current) => ({ ...current, [name]: value }))
      return
    }

    const catalogueProduct = fencingProducts.find((product) => catalogueProductValue(product) === value)
    const matchingProduct = products.find((product) => String(product.id) === value)
    const productName = catalogueProduct?.name || matchingProduct?.name || (value === 'requested' ? initialProductName : '')
    const hasMeshSizes = fencingProducts.some((product) => product.name === productName && product.meshSizes)
    const meshSize = hasMeshSizes ? selectedMeshSize : ''
    setSelectedMeshSize(meshSize)
    setForm((current) => ({
      ...current,
      product_id: value,
      message: updateQuoteDetails(current.message, productName, meshSize),
    }))
  }

  async function submit(event) {
    event.preventDefault()
    if (isContact) {
      const requirements = getRequirementDetails(form.message)
      const whatsappMessage = [
        'Fencing enquiry for WEAL WIRE NETTING',
        `Name: ${form.name}`,
        form.business_name && `Business name: ${form.business_name}`,
        `Phone: ${form.phone}`,
        form.email && `Email: ${form.email}`,
        selectedEnquiryType && `Enquiry type: ${selectedEnquiryType}`,
        form.location && `Location: ${form.location}`,
        selectedProductName && `Product: ${selectedProductName}`,
        quoteMeshSize && `Mesh size: ${quoteMeshSize}`,
        form.quantity && `Quantity: ${form.quantity}`,
        requirements && `Requirements:\n${requirements}`,
      ].filter(Boolean).join('\n')
      window.open(`https://wa.me/917708679501?text=${encodeURIComponent(whatsappMessage)}`, '_blank', 'noopener,noreferrer')
    }
    setBusy(true)
    setStatus('')
    const productId = /^\d+$/.test(form.product_id) ? Number(form.product_id) : null
    const body = { ...form, type: kind, product_id: productId, quantity: form.quantity ? Number(form.quantity) : null }
    try {
      await api(isContact ? '/api/contact' : '/api/enquiries', { method: 'POST', body })
      setStatus('Thank you. Your enquiry has been received.')
      setForm({ name: '', business_name: '', phone: '', email: '', location: '', product_id: '', quantity: '', message: quoteDetails })
      setSelectedEnquiryType(startingEnquiryType)
      setSelectedMeshSize('')
    } catch (error) {
      setStatus(`${error.message}. Please try again later or contact the company directly.`)
    } finally { setBusy(false) }
  }

  return (
    <form className={`enquiry-form${compact ? ' enquiry-form-compact' : ''}`} onSubmit={submit}>
      {!isContact && isWholesale && <label>Business name<input name="business_name" value={form.business_name} onChange={update} required maxLength="160" autoComplete="organization" /></label>}
      <div className="form-grid">
        <label>{isContact ? 'Your name' : 'Contact name'}<input name="name" value={form.name} onChange={update} required maxLength="120" autoComplete="name" /></label>
        <label>Phone number<input name="phone" value={form.phone} onChange={update} required type="tel" inputMode="tel" pattern="(?:\+|[0-9]| |\(|\)|-){8,18}" maxLength="18" autoComplete="tel" /></label>
      </div>
      {isContact && <label>Email address <span className="optional">(optional)</span><input name="email" value={form.email} onChange={update} type="email" maxLength="254" autoComplete="email" /></label>}
      {isContact && <label>Enquiry type<select name="enquiryType" value={selectedEnquiryType} onChange={update}><option value="">Select enquiry type</option>{serviceEnquiryTypes.map((enquiryType) => <option value={enquiryType} key={enquiryType}>{enquiryType}</option>)}</select></label>}
      <div className="form-grid">
        <label>Location<input name="location" value={form.location} onChange={update} required maxLength="160" autoComplete="address-level2" placeholder="City or district" /></label>
        <label>Product<select name="product_id" value={form.product_id} onChange={update}><option value="">Choose a product</option>{fencingProducts.filter((product) => !products.some((item) => item.name.toLowerCase() === product.name.toLowerCase())).map((product) => <option value={catalogueProductValue(product)} key={product.id}>{product.name}</option>)}{initialProductName && !initialCatalogueProduct && !products.some((product) => product.name.toLowerCase() === initialProductName.toLowerCase()) && <option value="requested">{initialProductName}</option>}{products.map((product) => <option value={product.id} key={product.id}>{product.name}</option>)}</select>{quoteSelection && <small className="quote-selection-note">Quote request: {quoteSelection}</small>}</label>
      </div>
      {!isContact && <label>{isWholesale ? 'Estimated quantity' : 'Required quantity'}<input name="quantity" value={form.quantity} onChange={update} type="number" min="1" max="100000000" placeholder={isWholesale ? 'Share your bulk requirement' : 'Enter quantity'} /></label>}
      <label>{isContact ? 'How can we help?' : 'Additional details'}<textarea name="message" value={form.message} onChange={update} rows={compact ? 3 : 4} maxLength="2000" placeholder="Tell us a little about your requirement" /></label>
      <div className="form-actions"><button className="button button-dark" type="submit" disabled={busy}>{busy ? <LoaderCircle size={16} className="spin" /> : <>{isContact ? 'Send enquiry' : 'Request a callback'} <ArrowUpRight size={16} /></>}</button>{wa && <a className="text-action" href={wa} target="_blank" rel="noreferrer">WhatsApp instead <ArrowUpRight size={15} /></a>}</div>
      {status && <p className="form-status" role="status">{status.includes('received') && <Check size={16} />} {status}</p>}
    </form>
  )
}