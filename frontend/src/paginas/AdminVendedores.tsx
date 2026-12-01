import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { listarVendedores, mudarEstadoVendedor, recusarDesbloqueio } from '../api/admin'
import { mensagemErro } from '../api/cliente'
import type { VendedorAdmin } from '../tipos'
import { formatarData, rotuloEstado } from '../utilidades'

interface Resultado {
  chave: string
  lista?: VendedorAdmin[]
}

export default function AdminVendedores() {
  const [filtro, setFiltro] = useState('PENDENTE')
  const [versao, setVersao] = useState(0)
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const [bloqueando, setBloqueando] = useState<number | null>(null)
  const [motivo, setMotivo] = useState('')
  const [aGuardar, setAGuardar] = useState(false)

  const chave = `${filtro}|${versao}`

  useEffect(() => {
    let ativo = true
    const doPedido = filtro === 'DESBLOQUEIO'
    listarVendedores(doPedido ? 'SUSPENSO' : filtro)
      .then((lista) => {
        if (ativo) setResultado({ chave, lista: doPedido ? lista.filter((v) => v.pedidoDesbloqueio) : lista })
      })
      .catch(() => {
        if (ativo) setResultado({ chave })
      })
    return () => {
      ativo = false
    }
  }, [filtro, chave])

  async function aprovar(v: VendedorAdmin) {
    const pergunta =
      v.estado === 'SUSPENSO'
        ? `Desbloquear a conta de "${v.nomePublico}"? Os anúncios voltam a ficar visíveis.`
        : `Aprovar a conta de "${v.nomePublico}"?`
    if (!window.confirm(pergunta)) return
    try {
      await mudarEstadoVendedor(v.id, 'APROVADO')
      setVersao((x) => x + 1)
    } catch (err) {
      alert(mensagemErro(err))
    }
  }

  async function recusar(v: VendedorAdmin) {
    if (!window.confirm(`Recusar o pedido de desbloqueio de "${v.nomePublico}"?`)) return
    try {
      await recusarDesbloqueio(v.id)
      setVersao((x) => x + 1)
    } catch (err) {
      alert(mensagemErro(err))
    }
  }

  async function confirmarBloqueio(e: FormEvent, v: VendedorAdmin) {
    e.preventDefault()
    setAGuardar(true)
    try {
      await mudarEstadoVendedor(v.id, 'SUSPENSO', motivo)
      setBloqueando(null)
      setVersao((x) => x + 1)
    } catch (err) {
      alert(mensagemErro(err))
    } finally {
      setAGuardar(false)
    }
  }

  const carregando = resultado?.chave !== chave

  return (
    <>
      <div className="barra-filtro">
        <label>
          Mostrar:{' '}
          <select value={filtro} onChange={(e) => setFiltro(e.target.value)}>
            <option value="PENDENTE">A aguardar aprovação</option>
            <option value="DESBLOQUEIO">Pedidos de desbloqueio</option>
            <option value="APROVADO">Aprovados</option>
            <option value="SUSPENSO">Bloqueados</option>
            <option value="">Todos</option>
          </select>
        </label>
      </div>

      {carregando && <p className="mensagem">A carregar…</p>}
      {!carregando && !resultado?.lista && <p className="mensagem">Não foi possível carregar a lista.</p>}
      {!carregando && resultado?.lista?.length === 0 && <p className="mensagem">Nenhum vendedor neste estado.</p>}

      <div className="lista-quadros">
        {!carregando &&
          resultado?.lista?.map((v) => (
            <div key={v.id} className="item-admin">
              <div className="cartao-admin">
                <div className="dados">
                  <strong>
                    {v.nomePublico} <small>({v.tipo === 'ARTISTA' ? 'Artista' : 'Empresa'})</small>
                  </strong>
                  <span>
                    {v.nome} · {v.email} · WhatsApp {v.whatsapp}
                  </span>
                  <span>
                    {[v.cidade, v.pais].filter(Boolean).join(', ')} · Registado em {formatarData(v.criadoEm)}
                    {v.termosAceitesEm && ` · Termos aceites em ${formatarData(v.termosAceitesEm)}`}
                  </span>
                  {v.estado === 'SUSPENSO' && v.motivoBloqueio && (
                    <span className="erro">Motivo do bloqueio: {v.motivoBloqueio}</span>
                  )}
                </div>
                <span className={`estado estado-${v.estado.toLowerCase()}`}>{rotuloEstado(v.estado)}</span>
                <div className="linha-acoes">
                  {v.estado !== 'APROVADO' && (
                    <button className="botao botao-pequeno" onClick={() => aprovar(v)}>
                      {v.estado === 'SUSPENSO' ? 'Desbloquear' : 'Aprovar'}
                    </button>
                  )}
                  {v.estado !== 'SUSPENSO' && (
                    <button
                      className="botao botao-claro botao-pequeno botao-perigo"
                      onClick={() => {
                        setBloqueando(v.id)
                        setMotivo('')
                      }}
                    >
                      Bloquear
                    </button>
                  )}
                </div>
              </div>

              {v.pedidoDesbloqueio && (
                <div className="caixa-admin">
                  <strong>
                    Pedido de desbloqueio
                    {v.pedidoDesbloqueioEm && ` (${formatarData(v.pedidoDesbloqueioEm)})`}
                  </strong>
                  <p>{v.pedidoDesbloqueio}</p>
                  <div className="linha-acoes">
                    <button className="botao botao-pequeno" onClick={() => aprovar(v)}>
                      Desbloquear
                    </button>
                    <button className="botao botao-claro botao-pequeno" onClick={() => recusar(v)}>
                      Recusar pedido
                    </button>
                  </div>
                </div>
              )}

              {bloqueando === v.id && (
                <form className="caixa-admin perigo" onSubmit={(e) => confirmarBloqueio(e, v)}>
                  <label className="campo">
                    Motivo do bloqueio (o vendedor vai ver esta mensagem)
                    <input
                      required
                      maxLength={300}
                      value={motivo}
                      onChange={(e) => setMotivo(e.target.value)}
                      placeholder="Ex.: publicação repetida de conteúdo proibido"
                    />
                  </label>
                  <div className="linha-acoes">
                    <button className="botao botao-pequeno" disabled={aGuardar}>
                      Confirmar bloqueio
                    </button>
                    <button type="button" className="botao botao-claro botao-pequeno" onClick={() => setBloqueando(null)}>
                      Cancelar
                    </button>
                  </div>
                </form>
              )}
            </div>
          ))}
      </div>
    </>
  )
}