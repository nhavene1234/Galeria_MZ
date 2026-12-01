
import type { Imagem, PedidoCriado, Quadro } from './tipos'

export function formatarPreco(valor: number, moeda: string): string {
  if (moeda === 'MZN') {
    return `${new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 2 }).format(valor)} MT`
  }
  const casas = valor >= 100 ? 0 : 2
  return new Intl.NumberFormat('pt-PT', {
    style: 'currency',
    currency: moeda,
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  }).format(valor)
}

/** Foto principal primeiro, depois as restantes pela ordem original. */
export function imagensOrdenadas(q: Quadro): Imagem[] {
  return [...q.imagens].sort((a, b) => Number(b.principal) - Number(a.principal))
}

export function urlEmbedVideo(url: string | null): string | null {
  if (!url) return null
  try {
    const u = new URL(url)
    if (u.hostname.includes('youtube.com') && u.searchParams.get('v')) {
      return `https://www.youtube.com/embed/${u.searchParams.get('v')}`
    }
    if (u.hostname === 'youtu.be') {
      return `https://www.youtube.com/embed${u.pathname}`
    }
    if (u.hostname.includes('vimeo.com')) {
      const id = u.pathname.split('/').filter(Boolean).pop()
      return id ? `https://player.vimeo.com/video/${id}` : null
    }
  } catch {
    // endereço inválido: devolve null
  }
  return null
}

export function linkWhatsapp(q: Quadro): string {
  const numero = import.meta.env.VITE_WHATSAPP ?? ''
  const texto =
    `Olá! Tenho interesse no quadro "${q.titulo}" (ref. #${q.id}) de ${q.vendedor.nomePublico}. ` +
    `${window.location.origin}/quadro/${q.id}`
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`
}
const ROTULOS: Record<string, string> = {
  PUBLICADO: 'Publicado',
  ESGOTADO: 'Esgotado',
  OCULTO: 'Oculto',
  REMOVIDO: 'Removido',
  PENDENTE: 'Pendente',
  RASCUNHO: 'Rascunho',
  APROVADO: 'Aprovado',
  SUSPENSO: 'Bloqueado',
  AGUARDA_PAGAMENTO: 'A aguardar pagamento',
  PAGO: 'Pago',
  ENVIADO: 'Enviado',
  ENTREGUE: 'Entregue',
  CANCELADO: 'Cancelado',
}

export function rotuloEstado(estado: string): string {
  return ROTULOS[estado] ?? estado
}

export function linkWhatsappPedido(p: PedidoCriado): string {
  const numero = import.meta.env.VITE_WHATSAPP ?? ''
  const equivalente = p.moeda !== 'MZN' ? `, equivalente a ${formatarPreco(p.totalMzn, 'MZN')}` : ''
  const texto =
    `Olá! Fiz o pedido ${p.referencia}: ${p.quantidade} × "${p.titulo}" ` +
    `(total ${formatarPreco(p.total, p.moeda)}${equivalente}). Gostaria de receber os dados para o pagamento.`
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`
}
export function formatarData(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-PT')
}

export function iniciais(nome: string): string {
  return nome
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0])
    .join('')
    .toUpperCase()
}