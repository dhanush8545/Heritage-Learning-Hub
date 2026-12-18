import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { HeritageProvider } from './context/HeritageContext.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HeritageProvider>
      <App />
    </HeritageProvider>
  </StrictMode>
)