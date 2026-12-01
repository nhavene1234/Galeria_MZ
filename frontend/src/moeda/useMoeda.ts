import { useContext } from 'react'
import { ContextoMoeda } from './contexto'

export function useMoeda() {
  const contexto = useContext(ContextoMoeda)
  if (!contexto) throw new Error('useMoeda deve ser usado dentro de FornecedorMoeda')
  return contexto
}