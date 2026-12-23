import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { FoundryProvider } from "./foundry/useFoundry";

createRoot(document.getElementById('root')!).render(
  <FoundryProvider>
    <StrictMode>
    <App />
  </StrictMode>,
  </FoundryProvider>
)
