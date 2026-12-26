import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './visual/reading-route'
import './visual/reading-rhythm.css'
import './visual/visual-language.css'
import './visual/visual-accents.css'
import './visual/visual-expansion.css'
import './visual/visual-synthesis.css'
import './visual/visual-depth.css'
import './visual/home-composition.css'
import './ink/global-ink.css'
import './index.css'
import './ink/ink.css'
import './visual/title-phrases'
import './visual/home-composition'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
