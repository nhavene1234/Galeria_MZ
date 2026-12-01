export type EstadoQuadro =
  | 'RASCUNHO' | 'PENDENTE' | 'PUBLICADO' | 'ESGOTADO' | 'OCULTO' | 'REMOVIDO'

export interface Imagem {
  id: number
  caminho: string
  principal: boolean
}

export interface VendedorResumo {
  id: number
  nomePublico: string
  tipo: 'ARTISTA' | 'EMPRESA'
  cidade: string | null
  pais: string
}

export interface Quadro {
  id: number
  titulo: string
  descricao: string | null
  historia: string | null
  preco: number
  moeda: string
  larguraCm: number | null
  alturaCm: number | null
  profundidadeCm: number | null
  pesoKg: number | null
  materiais: string | null
  tecnica: string | null
  anoCriacao: number | null
  videoUrl: string | null
  quantidadeDisponivel: number
  estado: EstadoQuadro
  motivoRemocao: string | null
  categoriaId: number | null
  categoria: string | null
  vendedor: VendedorResumo
  imagens: Imagem[]
  criadoEm: string
}

export interface Categoria {
  id: number
  nome: string
}

export interface Pagina<T> {
  itens: T[]
  pagina: number
  tamanho: number
  total: number
  totalPaginas: number
}
export interface VendedorPerfil {
  id: number
  nomePublico: string
  tipo: 'ARTISTA' | 'EMPRESA'
  nome: string
  email: string
  cidade: string | null
  pais: string
  whatsapp: string
  estado: 'PENDENTE' | 'APROVADO' | 'SUSPENSO'
  contaAtiva: boolean
}

export interface DadosQuadro {
  titulo: string
  categoriaId: number | null
  descricao: string | null
  historia: string | null
  preco: number
  moeda: string
  larguraCm: number | null
  alturaCm: number | null
  profundidadeCm: number | null
  pesoKg: number | null
  materiais: string | null
  tecnica: string | null
  anoCriacao: number | null
  videoUrl: string | null
  quantidadeDisponivel: number
}
export interface VendedorAdmin extends VendedorPerfil {
  termosAceitesEm: string | null
  criadoEm: string
  motivoBloqueio: string | null
  pedidoDesbloqueio: string | null
  pedidoDesbloqueioEm: string | null
}
export type EstadoPedido = 'AGUARDA_PAGAMENTO' | 'PAGO' | 'ENVIADO' | 'ENTREGUE' | 'CANCELADO'

export interface Pedido {
  id: number
  referencia: string
  quadroId: number
  titulo: string
  imagem: string | null
  vendedor: string
  quantidade: number
  precoUnitario: number
  total: number
  moeda: string
  estado: EstadoPedido
  nomeCliente: string | null
  contactoCliente: string | null
  paisCliente: string | null
  criadoEm: string
  atualizadoEm: string
  moedaCliente: string | null
  totalCliente: number | null
  taxaCambio: number | null
  totalMzn: number | null
}

export interface PedidoCriado {
  id: number
  referencia: string
  titulo: string
  quantidade: number
  total: number
  moeda: string
  totalMzn: number
}
export interface VendedorPublico {
  id: number
  nomePublico: string
  tipo: 'ARTISTA' | 'EMPRESA'
  biografia: string | null
  cidade: string | null
  pais: string
}