import { createRoot } from 'react-dom/client'
import './styles/theme.css'
import './index.css'
import './dashboard.css'
import './components/ui/ui.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <App />
)
