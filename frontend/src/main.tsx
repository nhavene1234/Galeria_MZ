import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import FornecedorAuth from './autenticacao/FornecedorAuth'
import FornecedorMoeda from './moeda/FornecedorMoeda'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <FornecedorAuth>
        <FornecedorMoeda>
          <App />
        </FornecedorMoeda>
      </FornecedorAuth>
    </BrowserRouter>
  </StrictMode>,
)