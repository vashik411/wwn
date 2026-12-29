import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, LoaderCircle, X } from 'lucide-react'
import { api } from '../services/api.js'
import { meshSizes } from '../data/meshSizes.js'

const productOptions = [
  'Chain Link Wire Netting',
  'Barbed Wire',
  'Stay Wire',
  'Binding Wire',
  'Fencing Stone',
  'Whole Packages',
]

export default function EnquiryForm({ kind = 'contact', compact = false, initialProductName = '', initialMeshSize = '' }) {
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [specificationsOpen, setSpecificationsOpen] = useState(initialProductName === 'Chain Link Wire Netting')
  const dropdownRef = useRef(null)
  const [selectedMeshSize, setSelectedMeshSize] = useState(initialMeshSize)
  const [wireThickness, setWireThickness] = useState('')
  const [stoneQuantity, setStoneQuantity] = useState('')
  const [selectedProducts, setSelectedProducts] = useState(initialProductName ? [initialProductName] : [])
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({ name: '', business_name: '', phone: '', email: '', location: '', product_id: null, quantity: null, message: '' })
  const isContact = kind === 'contact'
  const isWholesale = kind === 'wholesale'

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setDropdownOpen(false)
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  const includesChainLink = selectedProducts.includes('Chain Link Wire Netting')
  const includesFencingStone = selectedProducts.includes('Fencing Stone')

  function update(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  function toggleProduct(productName) {
    setSelectedProducts((current) => {
      const next = current.includes(productName)
        ? current.filter((name) => name !== productName)
        : [...current, productName]
      if (!next.includes('Chain Link Wire Netting')) {
        setSelectedMeshSize('')
        setWireThickness('')
        setStoneQuantity('')
        setSpecificationsOpen(false)
      } else if (productName === 'Chain Link Wire Netting' && !current.includes(productName)) {
        setSpecificationsOpen(true)
      }
      if (!next.includes('Fencing Stone')) setStoneQuantity('')
      return next
    })
    setErrors((current) => ({ ...current, products: '' }))
  }

  function changeMeshSize(event) {
    const value = event.target.value
    setSelectedMeshSize(value)
    if (value !== '1 × 1 Inch') {
      setWireThickness('')
      setSpecificationsOpen(false)
      setDropdownOpen(false)
    }
    setErrors((current) => ({ ...current, meshSize: '', wireThickness: '' }))
  }

  async function submit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!form.name.trim()) nextErrors.name = 'Please enter your name.'
    if (!/^(?:\+|[0-9]| |\(|\)|-){8,18}$/.test(form.phone)) nextErrors.phone = 'Please enter a valid phone number.'
    if (!form.location.trim()) nextErrors.location = 'Please enter your location.'
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Please enter a valid email address.'
    if (!selectedProducts.length) nextErrors.products = 'Please select at least one product.'
    if (includesChainLink && !selectedMeshSize) nextErrors.meshSize = 'Please select your preferred mesh size.'
    if (includesChainLink && selectedMeshSize === '1 × 1 Inch' && !wireThickness) nextErrors.wireThickness = 'Please select your preferred wire thickness.'
    if (includesFencingStone && (!/^\d+$/.test(stoneQuantity) || Number(stoneQuantity) < 1)) nextErrors.stoneQuantity = 'Please enter the number of fencing stones.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const submissionDetails = [
      'Selected Products:',
      ...selectedProducts.map((product) => `- ${product}`),
      includesChainLink && `\nChain Link Mesh Size:\n${selectedMeshSize}`,
      includesChainLink && selectedMeshSize === '1 × 1 Inch' && `Wire Thickness:\n${wireThickness}`,
      includesFencingStone && `\nFencing Stone Quantity:\n${stoneQuantity}`,
      form.message.trim() && `\nEnquiry Message:\n${form.message.trim()}`,
    ].filter(Boolean).join('\n')

    setBusy(true)
    setStatus('')
    const body = { ...form, type: kind, product_id: null, quantity: form.quantity ? Number(form.quantity) : null, message: submissionDetails }
    try {
      await api(isContact ? '/api/contact' : '/api/enquiries', { method: 'POST', body })
      setStatus('Thank you. Your enquiry has been received.')
      setForm({ name: '', business_name: '', phone: '', email: '', location: '', product_id: null, quantity: null, message: '' })
      setSelectedProducts(initialProductName ? [initialProductName] : [])
      setSelectedMeshSize('')
      setWireThickness('')
      setErrors({})
    } catch (error) {
      setStatus(`${error.message}. Please try again later or contact the company directly.`)
    } finally { setBusy(false) }
  }

  return (
    <form className={`enquiry-form${compact ? ' enquiry-form-compact' : ''}`} onSubmit={submit} noValidate>
      {!isContact && isWholesale && <label>Business name<input name="business_name" value={form.business_name} onChange={update} required maxLength="160" autoComplete="organization" /></label>}
      <div className="form-grid">
        <label>{isContact ? 'Your Name' : 'Contact name'}<input name="name" value={form.name} onChange={update} required maxLength="120" autoComplete="name" placeholder="Enter your full name" />{errors.name && <small className="form-error">{errors.name}</small>}</label>
        <label>Phone Number<input name="phone" value={form.phone} onChange={update} required type="tel" inputMode="tel" pattern="(?:\+|[0-9]| |\(|\)|-){8,18}" maxLength="18" autoComplete="tel" placeholder="Enter your phone number" />{errors.phone && <small className="form-error">{errors.phone}</small>}</label>
      </div>
      <div className="form-grid">
        {isContact && <label>Email Address <span className="optional">(optional)</span><input name="email" value={form.email} onChange={update} type="email" maxLength="254" autoComplete="email" placeholder="Enter your email address" />{errors.email && <small className="form-error">{errors.email}</small>}</label>}
        <label>Location<input name="location" value={form.location} onChange={update} required maxLength="160" autoComplete="address-level2" placeholder="Enter your city, district or site location" />{errors.location && <small className="form-error">{errors.location}</small>}</label>
      </div>
      <div className={`product-selection-layout${(includesChainLink && specificationsOpen) || includesFencingStone ? ' with-specifications' : ''}`}>
        <div className="product-dropdown" ref={dropdownRef}>
          <span className="product-dropdown-label">Choose Products</span>
          <button type="button" className="product-dropdown-trigger" aria-haspopup="listbox" aria-expanded={dropdownOpen} onClick={() => setDropdownOpen((open) => !open)} onKeyDown={(event) => {
            if (event.key === 'Escape') setDropdownOpen(false)
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setDropdownOpen(true)
            }
          }}>
            <span className={selectedProducts.length ? 'product-tags' : 'product-placeholder'}>
              {selectedProducts.length
                ? selectedProducts.map((product) => {
                  const chainLinkDetails = product === 'Chain Link Wire Netting'
                    ? [selectedMeshSize, selectedMeshSize === '1 × 1 Inch' ? wireThickness : ''].filter(Boolean).join(' · ')
                    : ''
                  const stoneDetails = product === 'Fencing Stone' && stoneQuantity ? ` · ${stoneQuantity} stones` : ''
                  return (
                    <span className="product-tag" key={product}>
                      {product}{chainLinkDetails ? ` · ${chainLinkDetails}` : ''}{stoneDetails}
                      <span role="button" tabIndex={0} aria-label={`Remove ${product}`} className="product-tag-remove" onClick={(event) => { event.stopPropagation(); toggleProduct(product) }} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); event.stopPropagation(); toggleProduct(product) } }}><X size={12} /></span>
                    </span>
                  )
                })
                : 'Select one or more products'}
            </span>
            <span className="dropdown-chevron" aria-hidden="true">⌄</span>
          </button>
          {dropdownOpen && (
            <div className="product-dropdown-menu" role="listbox" aria-multiselectable="true">
              {productOptions.map((product) => (
                <label className="product-dropdown-option" key={product}>
                  <input type="checkbox" checked={selectedProducts.includes(product)} onChange={() => toggleProduct(product)} />
                  <span>{product}</span>
                </label>
              ))}
            </div>
          )}
          {errors.products && <small className="form-error">{errors.products}</small>}
        </div>
        {((includesChainLink && specificationsOpen) || includesFencingStone) && (
          <div className={`specification-panels${includesChainLink && specificationsOpen && includesFencingStone ? ' two-panels' : ''}`}>
            {includesChainLink && specificationsOpen && (
              <div className="chain-link-specifications">
            <div className="specifications-heading">
              <h3>Chain Link Wire Specifications</h3>
              <button type="button" className="specifications-close" aria-label="Close Chain Link specifications" onClick={() => setSpecificationsOpen(false)}><X size={14} /></button>
            </div>
            <label>Select Mesh Size
              <select value={selectedMeshSize} onChange={changeMeshSize}>
                <option value="">Select Mesh Size</option>
                {meshSizes.map((size) => <option value={size} key={size}>{size}</option>)}
              </select>
              {errors.meshSize && <small className="form-error">{errors.meshSize}</small>}
            </label>
            {selectedMeshSize === '1 × 1 Inch' && (
              <fieldset className="wire-thickness">
                <legend>Select Wire Thickness</legend>
                <div className="wire-thickness-options">
                  {['2.5 MM', '3 MM'].map((thickness) => (
                    <label key={thickness} className={wireThickness === thickness ? 'selected' : ''}>
                      <input type="radio" name="wireThickness" value={thickness} checked={wireThickness === thickness} onChange={() => { setWireThickness(thickness); setErrors((current) => ({ ...current, wireThickness: '' })); setSpecificationsOpen(false); setDropdownOpen(false) }} />
                      <span>{thickness}</span>
                    </label>
                  ))}
                </div>
                {errors.wireThickness && <small className="form-error">{errors.wireThickness}</small>}
              </fieldset>
            )}
          </div>
            )}
            {includesFencingStone && (
              <div className="fencing-stone-specifications">
                <h3>Fencing Stone Specifications</h3>
                <label>Number of Stones
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={stoneQuantity}
                    onChange={(event) => {
                      const value = event.target.value
                      if (value === '' || /^\d+$/.test(value)) {
                        setStoneQuantity(value)
                        setErrors((current) => ({ ...current, stoneQuantity: '' }))
                      }
                    }}
                    onKeyDown={(event) => {
                      if (event.key === '-' || event.key === '.' || event.key === 'e') event.preventDefault()
                    }}
                    placeholder="Enter number of stones"
                    inputMode="numeric"
                  />
                  {errors.stoneQuantity && <small className="form-error">{errors.stoneQuantity}</small>}
                </label>
              </div>
            )}
          </div>
        )}
      </div>
      {!isContact && <label>{isWholesale ? 'Estimated quantity' : 'Required quantity'}<input name="quantity" value={form.quantity} onChange={update} type="number" min="1" max="100000000" placeholder={isWholesale ? 'Share your bulk requirement' : 'Enter quantity'} /></label>}
      <label>{isContact ? 'How can we help?' : 'Additional details'}<textarea name="message" value={form.message} onChange={update} rows={compact ? 3 : 4} maxLength="2000" placeholder="Tell us about your fencing requirements, site details, required quantities or project scope." /></label>
      <div className="form-actions"><button className="button button-dark" type="submit" disabled={busy}>{busy ? <LoaderCircle size={16} className="spin" /> : <>Send Enquiry <ArrowUpRight size={16} /></>}</button></div>
      {status && <p className="form-status" role="status">{status.includes('received') && <Check size={16} />} {status}</p>}
    </form>
  )
}