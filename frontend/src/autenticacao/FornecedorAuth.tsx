import { useState } from 'react'
import type { ReactNode } from 'react'
import { ContextoAutenticacao } from './contexto'
import type { Sessao } from './contexto'
import { guardarSessao, lerSessao } from './armazenamento'

export default function FornecedorAuth({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<Sessao | null>(() => lerSessao())

  function entrar(nova: Sessao) {
    guardarSessao(nova)
    setSessao(nova)
  }

  function sair() {
    guardarSessao(null)
    setSessao(null)
  }

  return (
    <ContextoAutenticacao.Provider value={{ sessao, entrar, sair }}>
      {children}
    </ContextoAutenticacao.Provider>
  )
}