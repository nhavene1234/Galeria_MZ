import { NavLink, Outlet } from 'react-router-dom'

export default function AdminLayout() {
  return (
    <>
      <h1 className="admin-titulo">Administração</h1>
      <nav className="sub-nav">
        <NavLink to="/admin" end>
          Vendedores
        </NavLink>
        <NavLink to="/admin/quadros">Quadros</NavLink>
        <NavLink to="/admin/pedidos">Pedidos</NavLink>
      </nav>
      <Outlet />
    </>
  )
}