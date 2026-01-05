import { Buffer } from "buffer";      // ⬅ add this

// @ts-ignore - make Buffer global in the browser
(window as any).Buffer = Buffer;      // ⬅ add this
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
