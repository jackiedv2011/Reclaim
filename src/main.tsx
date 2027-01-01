import './zodConfig'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { reloadOnStaleDeploy } from '@/pages/staleTab'
import { startVisitReports } from '@/lib/visit'

reloadOnStaleDeploy()
startVisitReports()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
