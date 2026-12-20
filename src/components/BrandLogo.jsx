import { business } from '../data/business.js'

export default function BrandLogo({ light = false }) {
  return (
    <span className={`brand-lockup${light ? ' brand-lockup-light' : ''}`}>
      <img className="brand-logo" src="/assets/weal_logo.webp" alt="" width="1659" height="948" />
      <span className="brand-name">{business.name}</span>
    </span>
  )
}
