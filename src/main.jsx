import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        style: {
          background: '#1a1a1a',
          color: '#fff',
          border: '1px solid #22c55e'
        },
        success: { iconTheme: { primary: '#22c55e', secondary: '#000' } },
        error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } }
      }}
    />
  </React.StrictMode>
)
