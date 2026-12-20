import { useEffect, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router-dom'

const measurementId = import.meta.env.VITE_GA_ID
const subscribe = (callback) => {
  window.addEventListener('storage', callback)
  window.addEventListener('analytics-consent-change', callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener('analytics-consent-change', callback)
  }
}
const getConsent = () => localStorage.getItem('analytics-consent') || ''

export default function Analytics() {
  const { pathname } = useLocation()
  const consent = useSyncExternalStore(subscribe, getConsent, () => '')
  useEffect(() => {
    if (!measurementId || consent !== 'granted') return
    window.dataLayer = window.dataLayer || []
    window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments) }
    if (!document.querySelector('#google-analytics-script')) {
      const script = document.createElement('script')
      script.id = 'google-analytics-script'
      script.async = true
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
      document.head.append(script)
      window.gtag('js', new Date())
      window.gtag('config', measurementId, { send_page_view: false })
    }
    window.gtag('event', 'page_view', { page_path: pathname })
  }, [consent, pathname])
  if (!measurementId || consent) return null
  function decide(value) {
    localStorage.setItem('analytics-consent', value)
    window.dispatchEvent(new Event('analytics-consent-change'))
  }
  return <aside className="analytics-consent" aria-label="Analytics preferences"><p>Optional anonymous page analytics help the company understand which pages visitors use.</p><div><button onClick={() => decide('denied')}>Decline</button><button onClick={() => decide('granted')}>Allow analytics</button></div></aside>
}