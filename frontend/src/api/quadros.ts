import { api } from './cliente'

import type { Categoria, Pagina, Quadro, VendedorPublico } from '../tipos'
export interface FiltrosQuadros {
  q?: string
  categoriaId?: number
  vendedorId?: number
  moeda?: string
  precoMin?: number
  precoMax?: number
  ordem?: string
  pagina?: number
  tamanho?: number
}

export async function listarQuadros(filtros: FiltrosQuadros): Promise<Pagina<Quadro>> {
  const { data } = await api.get<Pagina<Quadro>>('/publico/quadros', { params: filtros })
  return data
}

export async function obterQuadro(id: string): Promise<Quadro> {
  const { data } = await api.get<Quadro>(`/publico/quadros/${id}`)
  return data
}

export async function listarCategorias(): Promise<Categoria[]> {
  const { data } = await api.get<Categoria[]>('/publico/categorias')
  return data
}
export async function obterVendedorPublico(id: string): Promise<VendedorPublico> {
  const { data } = await api.get<VendedorPublico>(`/publico/vendedores/${id}`)
  return data
}