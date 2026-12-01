import { api } from './cliente'
import type { Sessao } from '../autenticacao/contexto'

export interface DadosRegisto {
  nome: string
  email: string
  senha: string
  tipo: 'ARTISTA' | 'EMPRESA'
  nomePublico: string
  whatsapp: string
  cidade: string
  pais: string
  biografia: string
  aceitaTermos: boolean
}

export async function login(email: string, senha: string): Promise<Sessao> {
  const { data } = await api.post<Sessao>('/auth/login', { email, senha })
  return data
}

export async function registar(dados: DadosRegisto): Promise<Sessao> {
  const { data } = await api.post<Sessao>('/auth/registar', dados)
  return data
}
export async function pedirDesbloqueio(email: string, senha: string, mensagem: string): Promise<void> {
  await api.post('/auth/pedir-desbloqueio', { email, senha, mensagem })
}