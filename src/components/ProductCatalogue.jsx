import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, MessageCircle, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { fencingProducts } from '../data/products.js'

function MeshSizeSelect({ product, value, onChange, context }) {
  const fieldId = `${context}-${product.id}-mesh-size`

  return (
    <label className="mesh-size-selector" htmlFor={fieldId}>
      <span>Available Mesh Sizes</span>
      <select
        id={fieldId}
        value={value}
        onChange={onChange}
        required
      >
        <option value="" disabled>Select Mesh Size</option>
        {product.meshSizes.map((size) => <option value={size} key={size}>{size}</option>)}
      </select>
    </label>
  )
}

export default function ProductCatalogue({ pageHeading = false }) {
  const navigate = useNavigate()
  const [selectedMeshSize, setSelectedMeshSize] = useState('')
  const [selectedProductId, setSelectedProductId] = useState('')
  const [activeProduct, setActiveProduct] = useState(null)
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (activeProduct && !dialog.open) dialog.showModal()
    if (!activeProduct && dialog.open) dialog.close()
  }, [activeProduct])

  function updateMeshSize(event) {
    setSelectedMeshSize(event.target.value)
    setSelectedProductId(fencingProducts.find((product) => product.meshSizes)?.id ?? '')
  }

  function requestQuote() {
    const product = fencingProducts.find((item) => item.id === selectedProductId)
    const query = new URLSearchParams({ enquiryType: 'Material Purchase' })
    if (product) {
      query.set('productName', product.name)
      if (product.meshSizes && selectedMeshSize) query.set('meshSize', selectedMeshSize)
    }
    const search = query.toString()
    navigate(`/contact${search ? `?${search}` : ''}`)
  }

  function selectProduct(product) {
    setSelectedProductId(product.id)
    setActiveProduct(null)
  }

  return (
    <div className="product-catalogue">
      <div className="wrap product-catalogue-content">
        <div className="section-heading product-catalogue-heading">
          <span className="eyebrow">OUR PRODUCTS</span>
          {pageHeading
            ? <h1>Quality Fencing Materials. Built to Last.</h1>
            : <h2>Quality Fencing Materials. Built to Last.</h2>}
          <p>Explore our range of fencing materials and solutions for residential, agricultural, commercial and industrial requirements.</p>
        </div>

        <div className="catalogue-products-grid">
          {fencingProducts.map((product) => (
            <article
              className={`catalogue-product-card${product.featured ? ' catalogue-product-card-featured' : ''}${selectedProductId === product.id ? ' catalogue-product-card-selected' : ''}`}
              key={product.id}
            >
              <figure className="catalogue-product-figure">
                <div className="catalogue-product-image">
                  <img
                    src={product.image}
                    alt={product.imageAlt}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </figure>

              <div className="catalogue-product-copy">
                <h3>{product.name}</h3>
                {selectedProductId === product.id && <span className="catalogue-product-selected">Selected for quote</span>}
                <p>{product.description}</p>
                {product.meshSizes && (
                  <MeshSizeSelect
                    product={product}
                    value={selectedMeshSize}
                    onChange={updateMeshSize}
                    context="card"
                  />
                )}
                <div className="catalogue-product-actions">
                  <button className="catalogue-details-link" type="button" onClick={() => setActiveProduct(product)}>
                    Explore Product <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
          <article className="catalogue-enquiry-card" aria-labelledby="catalogue-enquiry-title">
            <span className="catalogue-enquiry-card-icon"><MessageCircle size={24} strokeWidth={1.7} aria-hidden="true" /></span>
            <span className="eyebrow eyebrow-light">PRODUCT ENQUIRIES</span>
            <h2 id="catalogue-enquiry-title">Need Fencing Materials for Your Property?</h2>
            <p>Tell us about your fencing requirements and our team will help you with your enquiry.</p>
            <button className="button button-primary catalogue-universal-quote" type="button" onClick={requestQuote}>
              Request a Quote <ArrowUpRight size={16} aria-hidden="true" />
            </button>
          </article>
        </div>

        <p className="catalogue-product-note">Product images are representative. Please contact our team to confirm current availability, sizes and specifications.</p>
      </div>

      <dialog
        className="product-details-dialog"
        ref={dialogRef}
        aria-labelledby="product-details-title"
        onCancel={() => setActiveProduct(null)}
        onClose={() => setActiveProduct(null)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            setActiveProduct(null)
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) setActiveProduct(null)
        }}
      >
        {activeProduct && (
          <div className="product-details-content">
            <button className="product-details-close" type="button" aria-label="Close product details" onClick={() => setActiveProduct(null)}>
              <X size={20} aria-hidden="true" />
            </button>
            <figure className="product-details-figure">
              <img src={activeProduct.image} alt={activeProduct.imageAlt} />
            </figure>
            <div className="product-details-copy">
              <span className="eyebrow">PRODUCT DETAILS</span>
              <h2 id="product-details-title">{activeProduct.name}</h2>
              <p>{activeProduct.description}</p>
              {activeProduct.meshSizes ? (
                <MeshSizeSelect
                  product={activeProduct}
                  value={selectedMeshSize}
                  onChange={updateMeshSize}
                  context="dialog"
                />
              ) : (
                <p className="product-details-availability"><Check size={16} aria-hidden="true" /> Ask us to confirm current sizes and specifications.</p>
              )}
              <button
                className="button button-primary"
                type="button"
                aria-pressed={selectedProductId === activeProduct.id}
                onClick={() => selectProduct(activeProduct)}
              >
                {selectedProductId === activeProduct.id ? 'Selected for Quote' : 'Select Product'}
                <Check size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  )
}
