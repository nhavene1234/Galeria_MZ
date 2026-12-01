import { useRef, useState } from 'react'
import type { CSSProperties, TouchEvent } from 'react'
import { Link } from 'react-router-dom'
import { useMoeda } from '../moeda/useMoeda'
import type { Quadro } from '../tipos'
import { imagensOrdenadas } from '../utilidades'

interface Props {
  obras: Quadro[] | null
  indice: number
  onIndice: (i: number) => void
}

function Seta({ esquerda }: { esquerda?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={esquerda ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
    </svg>
  )
}

export default function Slides({ obras, indice, onIndice }: Props) {
  const { formatar } = useMoeda()
  const [pausaManual, setPausaManual] = useState(false)
  const [pausaCursor, setPausaCursor] = useState(false)
  const toqueInicial = useRef<number | null>(null)

  if (obras === null) {
    return (
      <div className="hero-slider">
        <div className="slides slides-vazio" aria-busy="true" />
      </div>
    )
  }

  const total = obras.length
  if (total === 0) {
    return (
      <div className="hero-slider">
        <div className="slides slides-vazio">
          <p className="slides-aviso">Os primeiros quadros chegam em breve.</p>
        </div>
      </div>
    )
  }

  const atual = indice % total
  const ir = (i: number) => onIndice(((i % total) + total) % total)
  const seguinte = () => ir(atual + 1)
  const anterior = () => ir(atual - 1)

  function aoTocar(e: TouchEvent) {
    toqueInicial.current = e.touches[0].clientX
  }

  function aoSoltar(e: TouchEvent) {
    if (toqueInicial.current === null) return
    const diferenca = e.changedTouches[0].clientX - toqueInicial.current
    toqueInicial.current = null
    if (Math.abs(diferenca) < 40) return
    if (diferenca < 0) seguinte()
    else anterior()
  }

  const pausado = pausaManual || pausaCursor

  return (
    <div
      className={`hero-slider${pausado ? ' pausado' : ''}`}
      role="region"
      aria-roledescription="carrossel"
      aria-label="Quadros em destaque"
      onMouseEnter={() => setPausaCursor(true)}
      onMouseLeave={() => setPausaCursor(false)}
      onFocus={() => setPausaCursor(true)}
      onBlur={() => setPausaCursor(false)}
    >
      <div className="slides" onTouchStart={aoTocar} onTouchEnd={aoSoltar}>
        {obras.map((q, i) => {
          const foto = imagensOrdenadas(q)[0]
          const ativo = i === atual
          return (
            <Link
              key={q.id}
              to={`/quadro/${q.id}`}
              className={`slide${ativo ? ' ativo' : ''}`}
              style={{ '--foto': `url("${foto.caminho}")` } as CSSProperties}
              aria-hidden={!ativo}
              tabIndex={ativo ? 0 : -1}
            >
              <span className="slide-arte">
                <img src={foto.caminho} alt={ativo ? q.titulo : ''} />
              </span>
              <span className="slide-legenda">
                <span className="slide-texto">
                  <strong>{q.titulo}</strong>
                  <small>{q.vendedor.nomePublico}</small>
                </span>
                <span className="slide-preco">{formatar(q.preco)}</span>
              </span>
            </Link>
          )
        })}

        {total > 1 && (
          <>
            <button className="slides-seta anterior" aria-label="Quadro anterior" onClick={anterior}>
              <Seta esquerda />
            </button>
            <button className="slides-seta seguinte" aria-label="Quadro seguinte" onClick={seguinte}>
              <Seta />
            </button>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="slides-pontos">
          {obras.map((q, i) => (
            <button
              key={q.id}
              className="ponto"
              aria-label={`Ver o quadro ${i + 1}: ${q.titulo}`}
              aria-current={i === atual}
              onClick={() => ir(i)}
            >
              <span className="barra">
                {i === atual && <span className="progresso" onAnimationEnd={seguinte} />}
              </span>
            </button>
          ))}
          <button
            className="slides-pausa"
            aria-label={pausaManual ? 'Retomar a passagem automática' : 'Pausar a passagem automática'}
            onClick={() => setPausaManual(!pausaManual)}
          >
            {pausaManual ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7 4l13 8-13 8z" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="5" y="4" width="5" height="16" rx="1.5" />
                <rect x="14" y="4" width="5" height="16" rx="1.5" />
              </svg>
            )}
          </button>
        </div>
      )}
    </div>
  )
}