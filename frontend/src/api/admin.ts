import { api } from './cliente'
import type { Quadro, VendedorAdmin } from '../tipos'

export async function listarVendedores(estado: string): Promise<VendedorAdmin[]> {
  const { data } = await api.get<VendedorAdmin[]>('/admin/vendedores', {
    params: { estado: estado || undefined },
  })
  return data
}

export async function mudarEstadoVendedor(
  id: number,
  estado: 'APROVADO' | 'SUSPENSO',
  motivo?: string,
): Promise<VendedorAdmin> {
  const { data } = await api.patch<VendedorAdmin>(`/admin/vendedores/${id}/estado`, { estado, motivo })
  return data
}

export async function recusarDesbloqueio(id: number): Promise<void> {
  await api.post(`/admin/vendedores/${id}/recusar-desbloqueio`)
}

export async function listarQuadrosAdmin(estado: string): Promise<Quadro[]> {
  const { data } = await api.get<Quadro[]>('/admin/quadros', {
    params: { estado: estado || undefined },
  })
  return data
}

export async function removerQuadro(id: number, motivo: string): Promise<Quadro> {
  const { data } = await api.post<Quadro>(`/admin/quadros/${id}/remover`, { motivo })
  return data
}

export async function restaurarQuadro(id: number): Promise<Quadro> {
  const { data } = await api.post<Quadro>(`/admin/quadros/${id}/restaurar`)
  return data
}