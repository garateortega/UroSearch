import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { recibirSesion } from './otrosSitios'

// Si viene de Camvebra con la sesión abierta, primero se recibe; si no, se muestra de inmediato.
const mostrar = () => createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
recibirSesion().then(mostrar, mostrar)
