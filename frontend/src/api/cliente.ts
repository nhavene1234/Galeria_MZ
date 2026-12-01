import axios from 'axios'
import { guardarSessao, lerSessao } from '../autenticacao/armazenamento'

export const api = axios.create({ baseURL: '/api' })

// Envia o token em todos os pedidos, quando há sessão
api.interceptors.request.use((config) => {
  const sessao = lerSessao()
  if (sessao) config.headers.Authorization = `Bearer ${sessao.token}`
  return config
})

// Token expirado ou inválido: termina a sessão e volta ao login
api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const url: string = erro.config?.url ?? ''
    if (erro.response?.status === 401 && !url.startsWith('/auth') && lerSessao()) {
      guardarSessao(null)
      window.location.assign('/entrar')
    }
    return Promise.reject(erro)
  },
)

/** Converte um erro do axios numa mensagem legível para o utilizador. */
export function mensagemErro(erro: unknown): string {
  if (axios.isAxiosError(erro)) {
    const corpo = erro.response?.data as
      | { message?: string; errors?: { defaultMessage?: string }[] }
      | undefined
    if (corpo?.errors?.length) {
      return corpo.errors.map((e) => e.defaultMessage).filter(Boolean).join(' · ')
    }
    if (corpo?.message) return corpo.message
    if (!erro.response) return 'Sem ligação ao servidor. Tente novamente.'
  }
  return 'Ocorreu um erro inesperado.'
}
export function estadoHttp(erro: unknown): number | undefined {
  return axios.isAxiosError(erro) ? erro.response?.status : undefined
}