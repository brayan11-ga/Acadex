import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import App from './App.tsx'
import ServiceGate from './components/service-status/ServiceGate'
import { loadLandingPage } from './router/loadLandingPage'

if (window.location.pathname === '/') {
  // Start the landing request before React renders the route.
  void loadLandingPage().catch(() => undefined)
}

const usesLocalApi = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?\/?$/.test(
  import.meta.env.VITE_API_URL?.trim() ?? '',
)
const isLocalPreview =
  ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname) && usesLocalApi

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ServiceGate enabled={import.meta.env.PROD && !isLocalPreview}>
      <App />
    </ServiceGate>
  </StrictMode>,
)
