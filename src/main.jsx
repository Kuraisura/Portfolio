import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import '@fontsource-variable/space-grotesk'
import '@fontsource-variable/outfit'
import './components/portfolio.css'
import './components/library.css'
import './components/showcase.css'
import './components/interaction.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
