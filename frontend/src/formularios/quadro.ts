import type { DadosQuadro, Quadro } from '../tipos'

export interface CamposQuadro {
  titulo: string
  categoriaId: string
  descricao: string
  historia: string
  preco: string
  moeda: string
  larguraCm: string
  alturaCm: string
  profundidadeCm: string
  pesoKg: string
  materiais: string
  tecnica: string
  anoCriacao: string
  videoUrl: string
  quantidadeDisponivel: string
}

export const CAMPOS_INICIAIS: CamposQuadro = {
  titulo: '',
  categoriaId: '',
  descricao: '',
  historia: '',
  preco: '',
  moeda: 'MZN',
  larguraCm: '',
  alturaCm: '',
  profundidadeCm: '',
  pesoKg: '',
  materiais: '',
  tecnica: '',
  anoCriacao: '',
  videoUrl: '',
  quantidadeDisponivel: '1',
}

const numero = (v: string) => (v.trim() === '' ? null : Number(v))
const texto = (v: string) => (v.trim() === '' ? null : v.trim())
const comoTexto = (v: string | number | null) => (v === null ? '' : String(v))

/** Converte o que está no formulário no formato que a API espera. */
export function paraDados(c: CamposQuadro): DadosQuadro {
  return {
    titulo: c.titulo.trim(),
    categoriaId: c.categoriaId ? Number(c.categoriaId) : null,
    descricao: texto(c.descricao),
    historia: texto(c.historia),
    preco: Number(c.preco),
    moeda: 'MZN',
    larguraCm: numero(c.larguraCm),
    alturaCm: numero(c.alturaCm),
    profundidadeCm: numero(c.profundidadeCm),
    pesoKg: numero(c.pesoKg),
    materiais: texto(c.materiais),
    tecnica: texto(c.tecnica),
    anoCriacao: numero(c.anoCriacao),
    videoUrl: texto(c.videoUrl),
    quantidadeDisponivel: Number(c.quantidadeDisponivel),
  }
}

/** Preenche o formulário com os dados de um quadro existente. */
export function deQuadro(q: Quadro): CamposQuadro {
  return {
    titulo: q.titulo,
    categoriaId: comoTexto(q.categoriaId),
    descricao: comoTexto(q.descricao),
    historia: comoTexto(q.historia),
    preco: comoTexto(q.preco),
    moeda: q.moeda,
    larguraCm: comoTexto(q.larguraCm),
    alturaCm: comoTexto(q.alturaCm),
    profundidadeCm: comoTexto(q.profundidadeCm),
    pesoKg: comoTexto(q.pesoKg),
    materiais: comoTexto(q.materiais),
    tecnica: comoTexto(q.tecnica),
    anoCriacao: comoTexto(q.anoCriacao),
    videoUrl: comoTexto(q.videoUrl),
    quantidadeDisponivel: String(q.quantidadeDisponivel),
  }
}