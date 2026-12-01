import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { listarCategorias, listarQuadros } from '../api/quadros'
import { useAuth } from '../autenticacao/useAuth'
import CartaoQuadro from '../componentes/CartaoQuadro'
import Slides from '../componentes/Slides'
import { useMoeda } from '../moeda/useMoeda'
import type { Categoria, Pagina, Quadro } from '../tipos'
import { imagensOrdenadas } from '../utilidades'

interface Resultado {
  chave: string
  dados?: Pagina<Quadro>
  erro?: boolean
}

function irParaGaleria() {
  document.getElementById('galeria')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function Inicio() {
  const { sessao } = useAuth()
  const { moeda, paraMzn } = useMoeda()
  const [params, setParams] = useSearchParams()
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [destaques, setDestaques] = useState<Quadro[] | null>(null)
  const [slide, setSlide] = useState(0)
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const [filtrosAbertos, setFiltrosAbertos] = useState(false)
  const [rascunho, setRascunho] = useState({ min: '', max: '', ordem: 'recentes' })

  const chave = params.toString()
  const q = params.get('q') ?? ''
  const categoria = params.get('categoria') ?? ''
  const min = params.get('min') ?? ''
  const max = params.get('max') ?? ''
  const ordem = params.get('ordem') ?? 'recentes'
  const pagina = Math.max(Number(params.get('pagina')) || 0, 0)
  const simbolo = moeda === 'MZN' ? 'MT' : moeda

  const temFiltros = Boolean(q || categoria || min || max || ordem !== 'recentes')
  const mostrarHero = !temFiltros && pagina === 0
  const filtrosAtivos = [min || max, ordem !== 'recentes'].filter(Boolean).length

  const obrasSlides = destaques === null ? null : destaques.filter((d) => d.imagens.length > 0)

  useEffect(() => {
    listarCategorias().then(setCategorias).catch(() => undefined)
    listarQuadros({ tamanho: 6 })
      .then((p) => setDestaques(p.itens))
      .catch(() => setDestaques([]))
  }, [])

  useEffect(() => {
    let ativo = true
    const p = new URLSearchParams(chave)
    const minimo = p.get('min')
    const maximo = p.get('max')
    listarQuadros({
      pagina: Number(p.get('pagina')) || 0,
      tamanho: 12,
      q: p.get('q') || undefined,
      categoriaId: p.get('categoria') ? Number(p.get('categoria')) : undefined,
      precoMin: minimo ? Number(paraMzn(Number(minimo)).toFixed(2)) : undefined,
      precoMax: maximo ? Number(paraMzn(Number(maximo)).toFixed(2)) : undefined,
      ordem: p.get('ordem') || 'recentes',
    })
      .then((dados) => {
        if (ativo) setResultado({ chave, dados })
      })
      .catch(() => {
        if (ativo) setResultado({ chave, erro: true })
      })
    return () => {
      ativo = false
    }
  }, [chave, paraMzn])

  function atualizar(mudancas: Record<string, string>) {
    const novo = new URLSearchParams(params)
    Object.entries(mudancas).forEach(([k, v]) => (v ? novo.set(k, v) : novo.delete(k)))
    if (!('pagina' in mudancas)) novo.delete('pagina')
    setParams(novo)
  }

  function irParaPagina(n: number) {
    atualizar({ pagina: n > 0 ? String(n) : '' })
    irParaGaleria()
  }

  function alternarFiltros() {
    if (!filtrosAbertos) setRascunho({ min, max, ordem })
    setFiltrosAbertos(!filtrosAbertos)
  }

  function aplicarFiltros(e: FormEvent) {
    e.preventDefault()
    atualizar({
      min: rascunho.min,
      max: rascunho.max,
      ordem: rascunho.ordem === 'recentes' ? '' : rascunho.ordem,
    })
    setFiltrosAbertos(false)
  }

  const carregando = resultado?.chave !== chave
  const dados = resultado?.dados
  const nomeCategoria = categorias.find((c) => String(c.id) === categoria)?.nome
  const titulo = q ? `Resultados para “${q}”` : (nomeCategoria ?? 'Todos os quadros')

  return (
    <>
      {mostrarHero && (
        <>
          <section className="hero">
            {obrasSlides?.map((obra, i) => (
              <div
                key={obra.id}
                className={`hero-fundo${i === slide % obrasSlides.length ? ' ativo' : ''}`}
                style={{ backgroundImage: `url("${imagensOrdenadas(obra)[0].caminho}")` }}
                aria-hidden="true"
              />
            ))}

            <div className="hero-texto">
              <h1>Quadros feitos em Moçambique, para pendurar em qualquer parede.</h1>
              <p>
                Compre diretamente a artistas e ateliers moçambicanos. Cada quadro tem a sua história e
                chega onde estiver.
              </p>
              <div className="hero-acoes">
                <button className="botao botao-grande" onClick={irParaGaleria}>
                  Ver os quadros
                </button>
                {!sessao && (
                  <Link to="/registar" className="botao botao-claro botao-grande">
                    Vender os meus quadros
                  </Link>
                )}
              </div>
            </div>

            <Slides obras={obrasSlides} indice={slide} onIndice={setSlide} />
          </section>

          <section className="passos" aria-label="Como comprar">
            <div className="passo">
              <span className="passo-numero">1</span>
              <div>
                <h3>Escolha o quadro</h3>
                <p>Veja as fotos, o tamanho real e a história de cada obra.</p>
              </div>
            </div>
            <div className="passo">
              <span className="passo-numero">2</span>
              <div>
                <h3>Registe o pedido</h3>
                <p>Diga-nos onde está e fale connosco no WhatsApp.</p>
              </div>
            </div>
            <div className="passo">
              <span className="passo-numero">3</span>
              <div>
                <h3>Pague e receba</h3>
                <p>Confirmamos o pagamento e o artista envia o quadro.</p>
              </div>
            </div>
          </section>
        </>
      )}

      <section id="galeria" style={{ scrollMarginTop: '96px', paddingTop: mostrarHero ? 0 : 32 }}>
        <div className="barra-galeria">
          <div className="chips" role="group" aria-label="Categorias">
            <button className="chip" aria-pressed={!categoria} onClick={() => atualizar({ categoria: '' })}>
              Todos
            </button>
            {categorias.map((c) => (
              <button
                key={c.id}
                className="chip"
                aria-pressed={categoria === String(c.id)}
                onClick={() => atualizar({ categoria: String(c.id) })}
              >
                {c.nome}
              </button>
            ))}
          </div>
          <button className="botao botao-claro botao-pequeno" aria-expanded={filtrosAbertos} onClick={alternarFiltros}>
            Filtros {filtrosAtivos > 0 && <span className="contador">{filtrosAtivos}</span>}
          </button>
        </div>

        {filtrosAbertos && (
          <form className="painel-filtros" onSubmit={aplicarFiltros}>
            <label className="campo">
              Preço mínimo ({simbolo})
              <input
                type="number"
                min="0"
                value={rascunho.min}
                onChange={(e) => setRascunho({ ...rascunho, min: e.target.value })}
              />
            </label>
            <label className="campo">
              Preço máximo ({simbolo})
              <input
                type="number"
                min="0"
                value={rascunho.max}
                onChange={(e) => setRascunho({ ...rascunho, max: e.target.value })}
              />
            </label>
            <label className="campo">
              Ordenar por
              <select value={rascunho.ordem} onChange={(e) => setRascunho({ ...rascunho, ordem: e.target.value })}>
                <option value="recentes">Mais recentes</option>
                <option value="preco_asc">Preço, do mais baixo</option>
                <option value="preco_desc">Preço, do mais alto</option>
              </select>
            </label>
            <div className="linha-acoes">
              <button className="botao">Aplicar filtros</button>
              <button
                type="button"
                className="botao botao-claro"
                onClick={() => {
                  setParams(new URLSearchParams())
                  setFiltrosAbertos(false)
                }}
              >
                Limpar tudo
              </button>
            </div>
          </form>
        )}

        <div className="galeria-cabeca">
          <h2>{titulo}</h2>
          {dados && !carregando && (
            <p className="contagem">{dados.total === 1 ? '1 quadro' : `${dados.total} quadros`}</p>
          )}
        </div>

        {carregando && <p className="mensagem">A carregar quadros…</p>}

        {!carregando && resultado?.erro && (
          <p className="mensagem">Não foi possível carregar os quadros. Tente novamente dentro de instantes.</p>
        )}

        {!carregando && dados && dados.itens.length === 0 && (
          <div className="vazio">
            <p>Nenhum quadro encontrado.</p>
            {temFiltros && (
              <button className="botao botao-claro" onClick={() => setParams(new URLSearchParams())}>
                Limpar filtros
              </button>
            )}
          </div>
        )}

        {!carregando && dados && dados.itens.length > 0 && (
          <>
            <div className="mural">
              {dados.itens.map((obra) => (
                <CartaoQuadro key={obra.id} quadro={obra} />
              ))}
            </div>

            {dados.totalPaginas > 1 && (
              <div className="paginacao">
                <button className="botao botao-claro" disabled={pagina === 0} onClick={() => irParaPagina(pagina - 1)}>
                  Anterior
                </button>
                <span>
                  Página {dados.pagina + 1} de {dados.totalPaginas}
                </span>
                <button
                  className="botao botao-claro"
                  disabled={pagina + 1 >= dados.totalPaginas}
                  onClick={() => irParaPagina(pagina + 1)}
                >
                  Seguinte
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </>
  )
}