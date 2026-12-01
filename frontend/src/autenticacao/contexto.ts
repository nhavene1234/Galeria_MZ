import { createContext } from 'react'

export interface Sessao {
  token: string
  perfil: 'ADMIN' | 'VENDEDOR'
  nome: string
}

export interface ContextoAuth {
  sessao: Sessao | null
  entrar: (sessao: Sessao) => void
  sair: () => void
}

export const ContextoAutenticacao = createContext<ContextoAuth | null>(null)