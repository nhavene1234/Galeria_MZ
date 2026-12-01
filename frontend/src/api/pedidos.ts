import { api } from './cliente'
import type { EstadoPedido, Pedido, PedidoCriado } from '../tipos'

export interface DadosPedido {
  quadroId: number
  quantidade: number
  nomeCliente: string
  contactoCliente: string
  paisCliente: string | null
  moedaCliente: string
}

export async function criarPedido(dados: DadosPedido): Promise<PedidoCriado> {
  const { data } = await api.post<PedidoCriado>('/publico/pedidos', dados)
  return data
}

export async function listarPedidosAdmin(estado: string): Promise<Pedido[]> {
  const { data } = await api.get<Pedido[]>('/admin/pedidos', { params: { estado: estado || undefined } })
  return data
}

export async function mudarEstadoPedido(id: number, estado: EstadoPedido): Promise<Pedido> {
  const { data } = await api.patch<Pedido>(`/admin/pedidos/${id}/estado`, { estado })
  return data
}

export async function listarMeusPedidos(): Promise<Pedido[]> {
  const { data } = await api.get<Pedido[]>('/vendedor/pedidos')
  return data
}

export async function marcarPedidoEnviado(id: number): Promise<Pedido> {
  const { data } = await api.post<Pedido>(`/vendedor/pedidos/${id}/enviado`)
  return data
}