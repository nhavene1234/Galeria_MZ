import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { listarQuadros, obterVendedorPublico } from '../api/quadros'
import CartaoQuadro from '../componentes/CartaoQuadro'
import type { Quadro, VendedorPublico } from '../tipos'

interface Resultado {
  id: string
  artista?: VendedorPublico
  quadros?: Quadro[]
}

export default function Artista() {
  const { id } = useParams()
  const [resultado, setResultado] = useState<Resultado | null>(null)

  useEffect(() => {
    if (!id) return
    let ativo = true
    Promise.all([obterVendedorPublico(id), listarQuadros({ vendedorId: Number(id), tamanho: 48 })])
      .then(([artista, pagina]) => {
        if (ativo) setResultado({ id, artista, quadros: pagina.itens })
      })
      .catch(() => {
        if (ativo) setResultado({ id })
      })
    return () => {
      ativo = false
    }
  }, [id])

  if (!resultado || resultado.id !== id) return <p className="mensagem">A carregar…</p>

  const { artista, quadros } = resultado
  if (!artista || !quadros) {
    return (
      <div className="mensagem">
        <p>Este artista não foi encontrado.</p>
        <Link to="/" className="botao">
          Voltar à galeria
        </Link>
      </div>
    )
  }

  const local = [artista.cidade, artista.pais].filter(Boolean).join(', ')

  return (
    <>
      <p className="migalhas">
        <Link to="/">← Voltar à galeria</Link>
      </p>
      <section className="perfil-artista">
        <h1>{artista.nomePublico}</h1>
        <p>
          {artista.tipo === 'ARTISTA' ? 'Artista' : 'Empresa / Atelier'}
          {local && ` · ${local}`}
        </p>
        {artista.biografia && <p className="biografia">{artista.biografia}</p>}
      </section>

      {quadros.length === 0 ? (
        <p className="mensagem">Ainda não há quadros publicados.</p>
      ) : (
        <div className="grelha">
          {quadros.map((q) => (
            <CartaoQuadro key={q.id} quadro={q} />
          ))}
        </div>
      )}
    </>
  )
}