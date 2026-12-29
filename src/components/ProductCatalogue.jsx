import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, MessageCircle, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { fencingProducts } from '../data/products.js'

const estimatedMaterials = {
  'Barbed Wire': '15 KG',
  'Stay Wire': '4 KG',
  'Binding Wire': '1.5 KG',
  'Fencing Stone': '13 Posts',
}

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
    const query = new URLSearchParams()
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
                {estimatedMaterials[product.name] && (
                  <div className="catalogue-material-estimate">
                    <strong>{estimatedMaterials[product.name]}</strong>
                    <span>Approx. per 100-ft Chain Link Roll</span>
                  </div>
                )}
                {product.meshSizes && (
                  <>
                    <MeshSizeSelect
                      product={product}
                      value={selectedMeshSize}
                      onChange={updateMeshSize}
                      context="card"
                    />
                    <div className="chain-link-card-roll-details">
                      <div><span>Standard Roll</span><strong>5 ft × 100 ft (Custom Heights Available) </strong></div>
                    </div>
                  </>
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
                <>
                  <MeshSizeSelect
                    product={activeProduct}
                    value={selectedMeshSize}
                    onChange={updateMeshSize}
                    context="dialog"
                  />
                  <div className="chain-link-roll-details">
                    <div className="chain-link-roll-size">
                      <span className="chain-link-detail-label">Standard Roll Size</span>
                      <div className="chain-link-roll-values">
                        <div><strong>5 Feet</strong><span>Height</span></div>
                        <div><strong>100 Feet</strong><span>Length</span></div>
                      </div>
                      <strong className="chain-link-custom-size">Custom Sizes Available</strong>
                      <p>Height can be increased or decreased according to customer requirements.</p>
                    </div>
                    <div className="chain-link-materials">
                      <h3>Estimated Materials Required Per Roll</h3>
                      <table>
                        <thead><tr><th>Material</th><th>Approximate Quantity</th></tr></thead>
                        <tbody>
                          <tr><td>Stay Wire</td><td>4 KG</td></tr>
                          <tr><td>Barbed Wire</td><td>15 KG</td></tr>
                          <tr><td>Binding Wire</td><td>1.5 KG</td></tr>
                          <tr><td>Stone Posts</td><td>13 Posts</td></tr>
                        </tbody>
                      </table>
                      <p>Quantities are approximate and may vary depending on fencing layout and site requirements.</p>
                    </div>
                  </div>
                </>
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
