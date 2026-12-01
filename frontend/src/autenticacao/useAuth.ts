import { useContext } from 'react'
import { ContextoAutenticacao } from './contexto'

export function useAuth() {
  const contexto = useContext(ContextoAutenticacao)
  if (!contexto) throw new Error('useAuth deve ser usado dentro de FornecedorAuth')
  return contexto
}