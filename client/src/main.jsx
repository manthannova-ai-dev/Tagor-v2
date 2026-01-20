import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css' // Keep vite defaults for reset if needed, or remove. 
// Actually I created global.css in styles. Let's import that in App or here. 
// App imports it.
import { initializeConfig } from './config'

// Initialize config before rendering app
initializeConfig().then(() => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  )
})


