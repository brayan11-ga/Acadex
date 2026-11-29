import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import App from './App.tsx'
import { loadLandingPage } from './router/loadLandingPage'

if (window.location.pathname === '/') {
  // Start the landing request before React renders the route.
  void loadLandingPage().catch(() => undefined)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
