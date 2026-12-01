import { api } from './cliente'
import type { DadosQuadro, Quadro, VendedorPerfil } from '../tipos'

export async function obterPerfil(): Promise<VendedorPerfil> {
  const { data } = await api.get<VendedorPerfil>('/vendedor/perfil')
  return data
}

export async function listarMeusQuadros(): Promise<Quadro[]> {
  const { data } = await api.get<Quadro[]>('/vendedor/quadros')
  return data
}

export async function criarQuadro(dados: DadosQuadro, fotos: File[]): Promise<Quadro> {
  const formulario = new FormData()
  formulario.append('dados', new Blob([JSON.stringify(dados)], { type: 'application/json' }))
  fotos.forEach((foto) => formulario.append('imagens', foto))
  const { data } = await api.post<Quadro>('/vendedor/quadros', formulario)
  return data
}

export async function mudarEstadoQuadro(id: number, estado: 'PUBLICADO' | 'OCULTO'): Promise<Quadro> {
  const { data } = await api.patch<Quadro>(`/vendedor/quadros/${id}/estado`, { estado })
  return data
}
export async function atualizarQuadro(id: number, dados: DadosQuadro): Promise<Quadro> {
  const { data } = await api.put<Quadro>(`/vendedor/quadros/${id}`, dados)
  return data
}

export async function adicionarImagens(id: number, fotos: File[]): Promise<Quadro> {
  const formulario = new FormData()
  fotos.forEach((foto) => formulario.append('imagens', foto))
  const { data } = await api.post<Quadro>(`/vendedor/quadros/${id}/imagens`, formulario)
  return data
}

export async function removerImagem(id: number, imagemId: number): Promise<Quadro> {
  const { data } = await api.delete<Quadro>(`/vendedor/quadros/${id}/imagens/${imagemId}`)
  return data
}

export async function definirPrincipal(id: number, imagemId: number): Promise<Quadro> {
  const { data } = await api.put<Quadro>(`/vendedor/quadros/${id}/imagens/${imagemId}/principal`)
  return data
}