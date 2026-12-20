import { useEffect, useState } from 'react'
import { api, companyPlaceholder } from '../services/api.js'

export function useCompany() {
  const [company, setCompany] = useState(companyPlaceholder)
  useEffect(() => { api('/api/company').then(setCompany).catch(() => {}) }, [])
  return company
}