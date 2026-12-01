import { api } from './cliente'
import type { Cambio } from '../moeda/contexto'

export async function obterCambio(): Promise<Cambio> {
  const { data } = await api.get<Cambio>('/publico/cambio')
  return data
}