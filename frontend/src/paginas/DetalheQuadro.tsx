import { Fragment, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { obterQuadro } from '../api/quadros'
import FormularioCompra from '../componentes/FormularioCompra'
import VerNaParede from '../componentes/VerNaParede'
import type { Quadro } from '../tipos'
import { formatarPreco, imagensOrdenadas, iniciais, urlEmbedVideo } from '../utilidades'
import { useMoeda } from '../moeda/useMoeda'

interface Resultado {
  id: string
  quadro?: Quadro
}

export default function DetalheQuadro() {
    const { formatar, emMzn, aproximado } = useMoeda()
  const { id } = useParams()
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const [indice, setIndice] = useState(0)
  const [modo, setModo] = useState<'foto' | 'parede'>('foto')
  const [ampliada, setAmpliada] = useState(false)
  

  const total = resultado?.quadro?.imagens.length ?? 0

  useEffect(() => {
    if (!id) return
    let ativo = true
    obterQuadro(id)
      .then((quadro) => {
        if (ativo) setResultado({ id, quadro })
      })
      .catch(() => {
        if (ativo) setResultado({ id })
      })
    return () => {
      ativo = false
    }
  }, [id])

  useEffect(() => {
    if (!ampliada) return
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAmpliada(false)
      if (e.key === 'ArrowRight' && total > 1) setIndice((i) => (i + 1) % total)
      if (e.key === 'ArrowLeft' && total > 1) setIndice((i) => (i - 1 + total) % total)
    }
    window.addEventListener('keydown', aoTeclar)
    return () => window.removeEventListener('keydown', aoTeclar)
  }, [ampliada, total])

  if (!resultado || resultado.id !== id) return <p className="mensagem">A carregar…</p>

  const q = resultado.quadro
  if (!q) {
    return (
      <div className="vazio">
        <p>Este quadro não foi encontrado ou já não está disponível.</p>
        <Link to="/" className="botao">
          Voltar à galeria
        </Link>
      </div>
    )
  }

  const imagens = imagensOrdenadas(q)
  const atual = imagens[indice] ?? imagens[0]
  const embed = urlEmbedVideo(q.videoUrl)
  const temMedidas = q.larguraCm !== null && q.alturaCm !== null
  const medidas = [q.larguraCm, q.alturaCm, q.profundidadeCm].filter((m) => m !== null).join(' × ')
  const local = [q.vendedor.cidade, q.vendedor.pais].filter(Boolean).join(', ')
  const tipo = q.vendedor.tipo === 'ARTISTA' ? 'Artista' : 'Empresa'

  const ficha: [string, string | null][] = [
    ['Categoria', q.categoria],
    ['Dimensões', medidas ? `${medidas} cm` : null],
    ['Peso', q.pesoKg !== null ? `${q.pesoKg} kg` : null],
    ['Materiais', q.materiais],
    ['Técnica', q.tecnica],
    ['Ano', q.anoCriacao !== null ? String(q.anoCriacao) : null],
  ]

  return (
    <>
      <p className="migalhas">
        <Link to="/">← Voltar à galeria</Link>
      </p>

      <div className="detalhe">
        <div className="viewer">
          {temMedidas && (
            <div className="viewer-modos" role="tablist">
              <button role="tab" aria-selected={modo === 'foto'} onClick={() => setModo('foto')}>
                Foto
              </button>
              <button role="tab" aria-selected={modo === 'parede'} onClick={() => setModo('parede')}>
                Na parede
              </button>
            </div>
          )}

          {modo === 'parede' && temMedidas && atual ? (
            <VerNaParede
              imagem={atual.caminho}
              titulo={q.titulo}
              larguraCm={q.larguraCm as number}
              alturaCm={q.alturaCm as number}
            />
          ) : (
            atual && (
              <button className="viewer-foto" aria-label="Ampliar imagem" onClick={() => setAmpliada(true)}>
                <img src={atual.caminho} alt={q.titulo} />
                <span className="viewer-ampliar">Ampliar</span>
              </button>
            )
          )}

          {imagens.length > 1 && (
            <div className="miniaturas">
              {imagens.map((img, i) => (
                <button
                  key={img.id}
                  className={i === indice ? 'ativa' : ''}
                  onClick={() => setIndice(i)}
                  aria-label={`Ver imagem ${i + 1}`}
                >
                  <img src={img.caminho} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detalhe-info">
          <h1>{q.titulo}</h1>

          <Link to={`/artista/${q.vendedor.id}`} className="detalhe-artista">
            <span className="avatar">{iniciais(q.vendedor.nomePublico)}</span>
            <span>
              <strong>{q.vendedor.nomePublico}</strong>
              <small>
                {tipo}
                {local && `, ${local}`}
              </small>
            </span>
          </Link>

                    <p className="preco-grande">{formatar(q.preco)}</p>
          {aproximado && (
            <p className="preco-nota">
              Equivale a {formatarPreco(emMzn(q.preco), 'MZN')}. Valor aproximado: o total final fica fixado
              quando registar o pedido.
            </p>
          )}

          {q.quantidadeDisponivel > 0 ? (
            <>
              <p className="stock">
                {q.quantidadeDisponivel === 1 ? 'Resta 1 unidade' : `${q.quantidadeDisponivel} unidades disponíveis`}
              </p>
              <div className="compra">
                <FormularioCompra quadro={q} />
              </div>
            </>
          ) : (
            <p className="esgotado">Este quadro está esgotado.</p>
          )}

          <div className="acordeao">
            {q.descricao && (
              <details open>
                <summary>Sobre a obra</summary>
                <p>{q.descricao}</p>
              </details>
            )}
            {q.historia && (
              <details>
                <summary>A história</summary>
                <p>{q.historia}</p>
              </details>
            )}
            <details open={!q.descricao}>
              <summary>Ficha técnica</summary>
              <dl className="ficha">
                {ficha
                  .filter(([, valor]) => valor)
                  .map(([nome, valor]) => (
                    <Fragment key={nome}>
                      <dt>{nome}</dt>
                      <dd>{valor}</dd>
                    </Fragment>
                  ))}
              </dl>
            </details>
            {q.videoUrl && (
              <details>
                <summary>Como foi feito</summary>
                {embed ? (
                  <div className="video">
                    <iframe src={embed} title="Vídeo do quadro" allowFullScreen />
                  </div>
                ) : (
                  <p>
                    <a href={q.videoUrl} target="_blank" rel="noreferrer">
                      Ver o vídeo
                    </a>
                  </p>
                )}
              </details>
            )}
          </div>
        </div>
      </div>

      {ampliada && atual && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Imagem ampliada" onClick={() => setAmpliada(false)}>
          <button className="lightbox-fechar" aria-label="Fechar" onClick={() => setAmpliada(false)}>
            ×
          </button>
          <img src={atual.caminho} alt={q.titulo} onClick={(e) => e.stopPropagation()} />
          {imagens.length > 1 && (
            <>
              <button
                className="lightbox-seta anterior"
                aria-label="Imagem anterior"
                onClick={(e) => {
                  e.stopPropagation()
                  setIndice((indice - 1 + imagens.length) % imagens.length)
                }}
              >
                ‹
              </button>
              <button
                className="lightbox-seta seguinte"
                aria-label="Imagem seguinte"
                onClick={(e) => {
                  e.stopPropagation()
                  setIndice((indice + 1) % imagens.length)
                }}
              >
                ›
              </button>
            </>
          )}
        </div>
      )}
    </>
  )
}