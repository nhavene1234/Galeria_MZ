import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { listarQuadrosAdmin, removerQuadro, restaurarQuadro } from '../api/admin'
import { mensagemErro } from '../api/cliente'
import type { Quadro } from '../tipos'
import { formatarPreco, imagensOrdenadas, rotuloEstado } from '../utilidades'

interface Resultado {
  chave: string
  lista?: Quadro[]
}

export default function AdminQuadros() {
  const [filtro, setFiltro] = useState('')
  const [versao, setVersao] = useState(0)
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const [removendo, setRemovendo] = useState<number | null>(null)
  const [motivo, setMotivo] = useState('')
  const [aGuardar, setAGuardar] = useState(false)

  const chave = `${filtro}|${versao}`

  useEffect(() => {
    let ativo = true
    listarQuadrosAdmin(filtro)
      .then((lista) => {
        if (ativo) setResultado({ chave, lista })
      })
      .catch(() => {
        if (ativo) setResultado({ chave })
      })
    return () => {
      ativo = false
    }
  }, [filtro, chave])

  function abrirRemocao(id: number) {
    setRemovendo(id)
    setMotivo('')
  }

  async function confirmarRemocao(e: FormEvent, q: Quadro) {
    e.preventDefault()
    setAGuardar(true)
    try {
      await removerQuadro(q.id, motivo)
      setRemovendo(null)
      setVersao((x) => x + 1)
    } catch (err) {
      alert(mensagemErro(err))
    } finally {
      setAGuardar(false)
    }
  }

  async function restaurar(q: Quadro) {
    if (!window.confirm(`Restaurar o anúncio "${q.titulo}"?`)) return
    try {
      await restaurarQuadro(q.id)
      setVersao((x) => x + 1)
    } catch (err) {
      alert(mensagemErro(err))
    }
  }

  const carregando = resultado?.chave !== chave

  return (
    <>
      <div className="barra-filtro">
        <label>
          Mostrar:{' '}
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="">Todos</option>
            <option value="PUBLICADO">Publicados</option>
            <option value="ESGOTADO">Esgotados</option>
            <option value="OCULTO">Ocultos</option>
            <option value="REMOVIDO">Removidos</option>
          </select>
        </label>
      </div>

      {carregando && <p className="mensagem">A carregar…</p>}
      {!carregando && !resultado?.lista && <p className="mensagem">Não foi possível carregar a lista.</p>}
      {!carregando && resultado?.lista?.length === 0 && <p className="mensagem">Nenhum quadro neste estado.</p>}

      <div className="lista-quadros">
        {!carregando &&
          resultado?.lista?.map((q) => {
            const foto = imagensOrdenadas(q)[0]
            const visivel = q.estado === 'PUBLICADO' || q.estado === 'ESGOTADO'
            return (
              <div key={q.id} className="item-admin">
                <div className="linha-quadro">
                  {foto ? <img src={foto.caminho} alt="" /> : <div className="sem-foto" />}
                  <div className="linha-info">
                    <strong>{q.titulo}</strong>
                    <span>
                      {q.vendedor.nomePublico} · {formatarPreco(q.preco, q.moeda)} · Stock: {q.quantidadeDisponivel}
                    </span>
                    {q.estado === 'REMOVIDO' && q.motivoRemocao && (
                      <span className="erro">Motivo: {q.motivoRemocao}</span>
                    )}
                  </div>
                  <span className={`estado estado-${q.estado.toLowerCase()}`}>{rotuloEstado(q.estado)}</span>
                  <div className="linha-acoes">
                    {visivel && (
                      <Link to={`/quadro/${q.id}`} className="botao botao-claro botao-pequeno">
                        Ver
                      </Link>
                    )}
                    {q.estado === 'REMOVIDO' ? (
                      <button className="botao botao-claro botao-pequeno" onClick={() => restaurar(q)}>
                        Restaurar
                      </button>
                    ) : (
                      <button
                        className="botao botao-claro botao-pequeno botao-perigo"
                        onClick={() => abrirRemocao(q.id)}
                      >
                        Remover
                      </button>
                    )}
                  </div>
                </div>

                {removendo === q.id && (
                  <form className="form-remocao" onSubmit={(e) => confirmarRemocao(e, q)}>
                    <label className="campo">
                      Motivo da remoção (o vendedor vai ver esta mensagem)
                      <input
                        required
                        maxLength={300}
                        value={motivo}
                        onChange={(e) => setMotivo(e.target.value)}
                        placeholder="Ex.: imagem protegida por direitos de autor"
                      />
                    </label>
                    <div className="linha-acoes">
                      <button className="botao botao-pequeno" disabled={aGuardar}>
                        Confirmar remoção
                      </button>
                      <button
                        type="button"
                        className="botao botao-claro botao-pequeno"
                        onClick={() => setRemovendo(null)}
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )
          })}
      </div>
    </>
  )
}