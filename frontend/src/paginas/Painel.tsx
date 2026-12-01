import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { mensagemErro } from '../api/cliente'
import { listarMeusQuadros, mudarEstadoQuadro, obterPerfil } from '../api/vendedor'
import type { Quadro, VendedorPerfil } from '../tipos'
import { formatarPreco, imagensOrdenadas } from '../utilidades'

interface Resultado {
  versao: number
  perfil?: VendedorPerfil
  quadros?: Quadro[]
  erro?: boolean
}

const ROTULOS: Record<string, string> = {
  PUBLICADO: 'Publicado',
  ESGOTADO: 'Esgotado',
  OCULTO: 'Oculto',
  REMOVIDO: 'Removido',
  PENDENTE: 'Pendente',
  RASCUNHO: 'Rascunho',
}

export default function Painel() {
  const [versao, setVersao] = useState(0)
  const [resultado, setResultado] = useState<Resultado | null>(null)

  useEffect(() => {
    let ativo = true
    Promise.all([obterPerfil(), listarMeusQuadros()])
      .then(([perfil, quadros]) => {
        if (ativo) setResultado({ versao, perfil, quadros })
      })
      .catch(() => {
        if (ativo) setResultado({ versao, erro: true })
      })
    return () => {
      ativo = false
    }
  }, [versao])

  async function alternar(q: Quadro) {
    try {
      await mudarEstadoQuadro(q.id, q.estado === 'OCULTO' ? 'PUBLICADO' : 'OCULTO')
      setVersao((v) => v + 1)
    } catch (err) {
      alert(mensagemErro(err))
    }
  }

  if (resultado?.versao !== versao && !resultado?.perfil) {
    return <p className="mensagem">A carregar…</p>
  }
  if (resultado?.erro || !resultado?.perfil || !resultado.quadros) {
    return <p className="mensagem">Não foi possível carregar o painel.</p>
  }

  const { perfil, quadros } = resultado
  const podePublicar = perfil.estado === 'APROVADO'

  return (
    <>
      <div className="painel-topo">
        <div>
          <h1>O meu painel</h1>
          <p className="artista">{perfil.nomePublico}</p>
        </div>
                <div className="linha-acoes">
          <Link to="/painel/pedidos" className="botao botao-claro">
            Pedidos
          </Link>
          {podePublicar && (
            <Link to="/painel/novo" className="botao">
              + Novo quadro
            </Link>
          )}
        </div>
      </div>

      {perfil.estado === 'PENDENTE' && (
        <p className="aviso">
          A sua conta está a aguardar aprovação. Assim que for aprovada, poderá publicar os seus quadros.
        </p>
      )}
      {perfil.estado === 'SUSPENSO' && (
        <p className="aviso aviso-erro">
          A sua conta está bloqueada. Os seus anúncios não estão visíveis. Contacte a administração.
        </p>
      )}

      {quadros.length === 0 ? (
        <p className="mensagem">Ainda não publicou nenhum quadro.</p>
      ) : (
        <div className="lista-quadros">
          {quadros.map((q) => {
            const foto = imagensOrdenadas(q)[0]
            return (
              <div key={q.id} className="linha-quadro">
                {foto ? <img src={foto.caminho} alt="" /> : <div className="sem-foto" />}
                <div className="linha-info">
                  <strong>{q.titulo}</strong>
                  <span>
                    {formatarPreco(q.preco, q.moeda)} · Stock: {q.quantidadeDisponivel}
                  </span>
                  {q.estado === 'REMOVIDO' && q.motivoRemocao && (
                    <span className="erro">Motivo da remoção: {q.motivoRemocao}</span>
                  )}
                </div>
                <span className={`estado estado-${q.estado.toLowerCase()}`}>
                  {ROTULOS[q.estado] ?? q.estado}
                </span>
                <div className="linha-acoes">
                  {q.estado !== 'REMOVIDO' && (
                    <Link to={`/quadro/${q.id}`} className="botao botao-claro botao-pequeno">
                      Ver
                    </Link>
                  )}
                     {podePublicar && q.estado !== 'REMOVIDO' && (
                    <Link to={`/painel/${q.id}/editar`} className="botao botao-claro botao-pequeno">
                      Editar
                    </Link>
                  )}
                  {podePublicar && q.estado !== 'REMOVIDO' && (
                    <button className="botao botao-claro botao-pequeno" onClick={() => alternar(q)}>
                      {q.estado === 'OCULTO' ? 'Publicar' : 'Ocultar'}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}