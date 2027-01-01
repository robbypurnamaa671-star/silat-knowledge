import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { initStore } from './lib/store'
import './index.css'
import { dismissSplash } from './splash'

const root = createRoot(document.getElementById('root')!)
initStore().finally(() =>
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
).finally(dismissSplash)
