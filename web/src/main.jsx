import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { TooltipProvider } from './components/ui/tooltip'
import { ThemeProvider } from './components/ui/theme-provider'


createRoot(document.getElementById('root')).render(
 <ThemeProvider defaultTheme='dark' storageKey='vite-ui-theme'>
    <TooltipProvider>
      <App />
    </TooltipProvider>
 </ThemeProvider>
)
