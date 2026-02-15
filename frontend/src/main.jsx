import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { GoogleOAuthProvider } from '@react-oauth/google'

const CLIENT_ID="988705245692-p2f18kash426odf8pmkll7ujk3f8cl86.apps.googleusercontent.com"

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId='CLIENT_ID'>
    <App />
    </GoogleOAuthProvider>
  </StrictMode>,
)
