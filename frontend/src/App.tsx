import { Route, Routes } from 'react-router-dom'
import RotaProtegida from './autenticacao/RotaProtegida'
import Layout from './componentes/Layout'
import DetalheQuadro from './paginas/DetalheQuadro'
import Entrar from './paginas/Entrar'
import Inicio from './paginas/Inicio'
import NovoQuadro from './paginas/NovoQuadro'
import Painel from './paginas/Painel'
import Registar from './paginas/Registar'
import EditarQuadro from './paginas/EditarQuadro'
import AdminLayout from './paginas/AdminLayout'
import AdminQuadros from './paginas/AdminQuadros'
import AdminVendedores from './paginas/AdminVendedores'
import AdminPedidos from './paginas/AdminPedidos'
import PedidosVendedor from './paginas/PedidosVendedor'
import Artista from './paginas/Artista'
import Termos from './paginas/Termos'


export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="quadro/:id" element={<DetalheQuadro />} />
        <Route path="entrar" element={<Entrar />} />
        <Route path="registar" element={<Registar />} />
        <Route path="termos" element={<Termos />} />
        <Route element={<RotaProtegida 
         perfil="VENDEDOR" />}>
          <Route path="painel/pedidos" element={<PedidosVendedor />} />
          <Route path="painel" element={<Painel />} />
          <Route path="painel/novo" element={<NovoQuadro />} />
         <Route path="painel/:id/editar" element={<EditarQuadro />} />
        </Route>
                <Route element={<RotaProtegida perfil="ADMIN" />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminVendedores />} />
            <Route path="pedidos" element={<AdminPedidos />} />
            <Route path="quadros" element={<AdminQuadros />} />
            <Route path="artista/:id" element={<Artista />} />
          </Route>
          
        </Route>
        <Route path="painel/pedidos" element={<PedidosVendedor />} />
        <Route path="*" element={<p className="mensagem">Página não encontrada.</p>} />
      </Route>
    </Routes>
  )
}