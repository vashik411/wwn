import { useEffect, useState } from 'react'
import { ArrowLeft, ImagePlus, LogOut, Package, Pencil, Plus, Save, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, companyPlaceholder } from '../services/api.js'

const blankProduct = { name: '', description: '', category_id: '', material: '', sizes: '', specifications: '{}' }
const tabs = ['Overview', 'Products', 'Enquiries', 'Company', 'Gallery']

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem('admin-auth') || '')
  const [tab, setTab] = useState('Overview')
  const [login, setLogin] = useState({ username: '', password: '' })
  const [loginError, setLoginError] = useState('')
  const [notice, setNotice] = useState('')
  const [data, setData] = useState({ products: [], categories: [], enquiries: [], company: companyPlaceholder, gallery: [] })
  const [product, setProduct] = useState(blankProduct)
  const [editing, setEditing] = useState(null)
  const [categoryName, setCategoryName] = useState('')
  const [company, setCompany] = useState(companyPlaceholder)
  const [gallery, setGallery] = useState({ title: '', alt_text: '', image_url: '' })

  async function load() {
    const [products, categories, enquiries, profile, galleryItems] = await Promise.all([api('/api/admin/products'), api('/api/admin/categories'), api('/api/admin/enquiries'), api('/api/admin/company'), api('/api/admin/gallery')])
    setData({ products, categories, enquiries, company: profile, gallery: galleryItems })
    setCompany(profile)
  }
  useEffect(() => { if (token) api('/api/admin/me').then(load).catch((error) => { setNotice(error.message); sessionStorage.removeItem('admin-auth'); setToken('') }) }, [token])

  function signOut() { api('/api/admin/logout', { method: 'POST' }).catch(() => {}); sessionStorage.removeItem('admin-auth'); setToken(''); setData({ products: [], categories: [], enquiries: [], company: companyPlaceholder, gallery: [] }) }
  async function signIn(event) {
    event.preventDefault()
    setLoginError('')
    try { await api('/api/admin/login', { method: 'POST', body: login }); sessionStorage.setItem('admin-auth', 'active'); setToken('active') }
    catch (error) { setLoginError(error.message) }
  }
  async function act(action, success) {
    setNotice('')
    try { await action(); await load(); setNotice(success) }
    catch (error) { setNotice(error.message) }
  }
  async function saveProduct(event) {
    event.preventDefault()
    const body = { ...product, category_id: Number(product.category_id), sizes: product.sizes.split(',').map((item) => item.trim()).filter(Boolean), specifications: JSON.parse(product.specifications || '{}') }
    await act(() => api(editing ? `/api/admin/products/${editing}` : '/api/admin/products', { method: editing ? 'PUT' : 'POST', body }), 'Product saved.')
    setProduct(blankProduct); setEditing(null)
  }
  function beginEdit(item) { setEditing(item.id); setProduct({ name: item.name, description: item.description || '', category_id: String(item.category_id), material: item.material || '', sizes: (item.sizes || []).join(', '), specifications: JSON.stringify(item.specifications || {}, null, 2) }); setTab('Products') }
  async function uploadImage(file) {
    if (!file) return
    const formData = new FormData(); formData.append('file', file)
    try { const result = await api('/api/admin/images', { method: 'POST', body: formData }); setProduct((current) => ({ ...current, image_url: result.url })); setGallery((current) => ({ ...current, image_url: result.url })); setNotice('Image uploaded.') }
    catch (error) { setNotice(error.message) }
  }

  if (!token) return <main className="admin-login"><Link className="back-link" to="/"><ArrowLeft size={16} /> Back to website</Link><form className="login-panel" onSubmit={signIn}><div className="brand-mark" aria-hidden="true"><i /><i /><i /></div><span className="eyebrow">COMPANY ADMINISTRATION</span><h1>Sign in to manage your website.</h1><p>Use the admin account configured on the server.</p><label>Username<input value={login.username} onChange={(event) => setLogin({ ...login, username: event.target.value })} autoComplete="username" required /></label><label>Password<input type="password" value={login.password} onChange={(event) => setLogin({ ...login, password: event.target.value })} autoComplete="current-password" required /></label><button className="button button-dark" type="submit">Sign in <ArrowLeft size={15} /></button>{loginError && <p className="form-status" role="alert">{loginError}</p>}</form></main>

  return <div className="admin-shell"><aside className="admin-sidebar"><Link className="brand brand-inverted" to="/"><span className="brand-mark"><i /><i /><i /></span><span className="brand-name">Company Admin<small>WEBSITE MANAGEMENT</small></span></Link><nav aria-label="Admin navigation">{tabs.map((item) => <button key={item} className={tab === item ? 'admin-tab active' : 'admin-tab'} onClick={() => setTab(item)}>{item}</button>)}</nav><button className="admin-signout" onClick={signOut}><LogOut size={16} /> Sign out</button></aside><main className="admin-main"><header className="admin-topbar"><div><span className="eyebrow">WEBSITE MANAGEMENT</span><h1>{tab}</h1></div><Link className="text-action" to="/">View public site <ArrowLeft size={15} /></Link></header>{notice && <p className="admin-notice" role="status">{notice}</p>}
    {tab === 'Overview' && <section className="admin-overview"><div className="admin-stats"><article><Package /><strong>{data.products.length}</strong><span>Published products</span></article><article><span className="admin-stat-number">{data.enquiries.length}</span><strong>{data.enquiries.filter((item) => item.status === 'new').length}</strong><span>New enquiries</span></article><article><ImagePlus /><strong>{data.gallery.length}</strong><span>Gallery images</span></article></div><div className="admin-panel"><h2>Recent enquiries</h2><EnquiryTable items={data.enquiries.slice(0, 5)} onStatus={(item, status) => act(() => api(`/api/admin/enquiries/${item.id}`, { method: 'PATCH', body: { status } }), 'Enquiry updated.')} /></div></section>}
    {tab === 'Products' && <section className="admin-content-grid"><div className="admin-panel"><h2>{editing ? 'Edit product' : 'Add a product'}</h2><form className="admin-form" onSubmit={saveProduct}><label>Product name<input value={product.name} onChange={(event) => setProduct({ ...product, name: event.target.value })} required maxLength="160" /></label><label>Category<select value={product.category_id} onChange={(event) => setProduct({ ...product, category_id: event.target.value })} required><option value="">Select category</option>{data.categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label>Description<textarea value={product.description} onChange={(event) => setProduct({ ...product, description: event.target.value })} maxLength="2000" /></label><label>Material<input value={product.material} onChange={(event) => setProduct({ ...product, material: event.target.value })} /></label><label>Available sizes<input value={product.sizes} onChange={(event) => setProduct({ ...product, sizes: event.target.value })} placeholder="Separate sizes with commas" /></label><label>Specifications (JSON)<textarea value={product.specifications} onChange={(event) => setProduct({ ...product, specifications: event.target.value })} /></label><label>Product image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => uploadImage(event.target.files?.[0])} /><small>JPEG, PNG or WebP. Upload limit configured by server.</small></label><label>Image URL<input value={product.image_url || ''} onChange={(event) => setProduct({ ...product, image_url: event.target.value })} /></label><div className="admin-form-actions"><button className="button button-dark" type="submit"><Save size={15} /> Save product</button>{editing && <button className="button button-light" type="button" onClick={() => { setEditing(null); setProduct(blankProduct) }}>Cancel</button>}</div></form></div><div><div className="admin-panel"><h2>Product categories</h2><form className="inline-form" onSubmit={(event) => { event.preventDefault(); act(() => api('/api/admin/categories', { method: 'POST', body: { name: categoryName } }), 'Category added.'); setCategoryName('') }}><input aria-label="New category name" value={categoryName} onChange={(event) => setCategoryName(event.target.value)} placeholder="New category" required /><button className="icon-button" aria-label="Add category"><Plus size={18} /></button></form>{data.categories.map((item) => <div className="admin-list-row" key={item.id}><span>{item.name}</span><button className="icon-button danger" aria-label={`Delete ${item.name}`} onClick={() => act(() => api(`/api/admin/categories/${item.id}`, { method: 'DELETE' }), 'Category deleted.')}><Trash2 size={16} /></button></div>)}</div><div className="admin-panel"><h2>Current products</h2>{data.products.map((item) => <div className="admin-list-row" key={item.id}><span><strong>{item.name}</strong><small>{item.category?.name || 'Uncategorised'}</small></span><span className="admin-row-actions"><button className="icon-button" aria-label={`Edit ${item.name}`} onClick={() => beginEdit(item)}><Pencil size={15} /></button><button className="icon-button danger" aria-label={`Delete ${item.name}`} onClick={() => act(() => api(`/api/admin/products/${item.id}`, { method: 'DELETE' }), 'Product deleted.')}><Trash2 size={15} /></button></span></div>)}</div></div></section>}
    {tab === 'Enquiries' && <section className="admin-panel"><h2>Customer enquiries</h2><EnquiryTable items={data.enquiries} onStatus={(item, status) => act(() => api(`/api/admin/enquiries/${item.id}`, { method: 'PATCH', body: { status } }), 'Enquiry updated.')} /></section>}
    {tab === 'Company' && <section className="admin-panel admin-company"><h2>Company profile</h2><p>These details appear on the public website. Use verified company information only.</p><form className="admin-form" onSubmit={(event) => { event.preventDefault(); act(() => api('/api/admin/company', { method: 'PUT', body: company }), 'Company profile updated.') }}>{Object.entries({ legal_name: 'Company name', phone: 'Phone number', whatsapp: 'WhatsApp number with country code', email: 'Email address', address: 'Street address', city: 'City or district', working_hours: 'Business hours', map_embed_url: 'Google Maps embed URL' }).map(([key, label]) => <label key={key}>{label}<input value={company[key] || ''} onChange={(event) => setCompany({ ...company, [key]: event.target.value })} maxLength="500" /></label>)}<label>About the company<textarea value={company.about || ''} onChange={(event) => setCompany({ ...company, about: event.target.value })} maxLength="2000" /></label><button className="button button-dark"><Save size={15} /> Save company profile</button></form></section>}
    {tab === 'Gallery' && <section className="admin-content-grid"><div className="admin-panel"><h2>Add a gallery image</h2><form className="admin-form" onSubmit={(event) => { event.preventDefault(); act(() => api('/api/admin/gallery', { method: 'POST', body: gallery }), 'Gallery image added.'); setGallery({ title: '', alt_text: '', image_url: '' }) }}><label>Title<input value={gallery.title} onChange={(event) => setGallery({ ...gallery, title: event.target.value })} required maxLength="160" /></label><label>Alt text<input value={gallery.alt_text} onChange={(event) => setGallery({ ...gallery, alt_text: event.target.value })} required maxLength="250" /></label><label>Image URL<input value={gallery.image_url} onChange={(event) => setGallery({ ...gallery, image_url: event.target.value })} required /></label><label>Upload image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => uploadImage(event.target.files?.[0])} /></label><button className="button button-dark"><Plus size={15} /> Add to gallery</button></form></div><div className="admin-panel"><h2>Published images</h2>{data.gallery.map((item) => <div className="admin-list-row" key={item.id}><span><strong>{item.title}</strong><small>{item.alt_text}</small></span><button className="icon-button danger" aria-label={`Delete ${item.title}`} onClick={() => act(() => api(`/api/admin/gallery/${item.id}`, { method: 'DELETE' }), 'Gallery image deleted.')}><Trash2 size={16} /></button></div>)}</div></section>}
    </main></div>
}

function EnquiryTable({ items, onStatus }) {
  if (!items.length) return <p className="table-empty">No enquiries have been received yet.</p>
  return <div className="table-scroll"><table><thead><tr><th>Customer</th><th>Type</th><th>Requirement</th><th>Contact</th><th>Status</th></tr></thead><tbody>{items.map((item) => <tr key={item.id}><td><strong>{item.name}</strong><small>{item.business_name || item.location || '—'}</small></td><td>{item.type}</td><td>{item.product?.name || item.message || '—'}{item.quantity && <small>Quantity: {item.quantity}</small>}</td><td><a href={`tel:${item.phone}`}>{item.phone}</a></td><td><select value={item.status} onChange={(event) => onStatus(item, event.target.value)} aria-label={`Status for enquiry from ${item.name}`}><option value="new">New</option><option value="contacted">Contacted</option><option value="qualified">Qualified</option><option value="closed">Closed</option></select></td></tr>)}</tbody></table></div>
}