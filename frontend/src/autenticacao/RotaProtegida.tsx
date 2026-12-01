import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './useAuth'

export default function RotaProtegida({ perfil }: { perfil: 'VENDEDOR' | 'ADMIN' }) {
  const { sessao } = useAuth()
  if (!sessao) return <Navigate to="/entrar" replace />
  if (sessao.perfil !== perfil) return <Navigate to="/" replace />
  return <Outlet />
}