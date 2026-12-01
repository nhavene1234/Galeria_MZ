import { createContext } from 'react'

export interface Cambio {
  base: string
  atualizadoEm: string | null
  fatorComissao: number
  fatorCambio: number
  taxas: Record<string, number>
}

export interface ContextoMoedaValor {
  moeda: string
  moedas: string[]
  aproximado: boolean
  definirMoeda: (moeda: string) => void
  /** Preço do artista (MT) já na moeda escolhida, com as taxas da plataforma. */
  formatar: (mzn: number) => string
  /** Equivalente em MT que o cliente paga (com as taxas, sem conversão). */
  emMzn: (mzn: number) => number
  /** Valor escrito na moeda escolhida, convertido para o preço do artista em MT (filtros). */
  paraMzn: (valor: number) => number
}

export const ContextoMoeda = createContext<ContextoMoedaValor | null>(null)