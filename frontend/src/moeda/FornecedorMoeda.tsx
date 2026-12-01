import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { obterCambio } from '../api/cambio'
import { formatarPreco } from '../utilidades'
import { ContextoMoeda } from './contexto'
import type { Cambio, ContextoMoedaValor } from './contexto'

const CHAVE = 'galeria-moeda'

function lerMoeda(): string {
  try {
    return localStorage.getItem(CHAVE) ?? 'MZN'
  } catch {
    return 'MZN'
  }
}

export default function FornecedorMoeda({ children }: { children: ReactNode }) {
  const [cambio, setCambio] = useState<Cambio | null>(null)
  const [escolhida, setEscolhida] = useState<string>(() => lerMoeda())

  useEffect(() => {
    obterCambio().then(setCambio).catch(() => undefined)
  }, [])

  const valor = useMemo<ContextoMoedaValor>(() => {
    const taxas = cambio?.taxas ?? {}
    const moedas = ['MZN', ...Object.keys(taxas)]
    const moeda = moedas.includes(escolhida) ? escolhida : 'MZN'
    const aproximado = moeda !== 'MZN'
    const fc = cambio?.fatorComissao ?? 1
    const fx = aproximado ? (cambio?.fatorCambio ?? 1) : 1
    const taxa = aproximado ? taxas[moeda] : 1

    return {
      moeda,
      moedas,
      aproximado,
      definirMoeda: (nova) => {
        setEscolhida(nova)
        try {
          localStorage.setItem(CHAVE, nova)
        } catch {
          // sem armazenamento: a escolha dura só até fechar a página
        }
      },
      formatar: (mzn) => `${aproximado ? '≈ ' : ''}${formatarPreco(mzn * fc * fx * taxa, moeda)}`,
      emMzn: (mzn) => mzn * fc * fx,
      paraMzn: (v) => v / (fc * fx * taxa),
    }
  }, [cambio, escolhida])

  return <ContextoMoeda.Provider value={valor}>{children}</ContextoMoeda.Provider>
}