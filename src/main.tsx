import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import './styles/index.css'

const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// `vite dev` serves an empty root; the build prerenders it.
if (container.firstElementChild) hydrateRoot(container, app)
else createRoot(container).render(app)
