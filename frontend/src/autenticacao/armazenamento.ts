import type { Sessao } from './contexto'

const CHAVE = 'galeria-sessao'

export function lerSessao(): Sessao | null {
  try {
    const texto = localStorage.getItem(CHAVE)
    return texto ? (JSON.parse(texto) as Sessao) : null
  } catch {
    return null
  }
}

export function guardarSessao(sessao: Sessao | null): void {
  try {
    if (sessao) localStorage.setItem(CHAVE, JSON.stringify(sessao))
    else localStorage.removeItem(CHAVE)
  } catch {
    // armazenamento indisponível: a sessão dura só até fechar a página
  }
}