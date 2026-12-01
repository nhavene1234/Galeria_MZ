import { useEffect, useState } from 'react'
import { mensagemErro } from '../api/cliente'
import { listarPedidosAdmin, mudarEstadoPedido } from '../api/pedidos'
import CartaoPedido from '../componentes/CartaoPedido'
import type { EstadoPedido, Pedido } from '../tipos'

interface Resultado {
  chave: string
  lista?: Pedido[]
}

interface Acao {
  estado: EstadoPedido
  texto: string
  perigo?: boolean
}

const ACOES: Record<string, Acao[]> = {
  AGUARDA_PAGAMENTO: [
    { estado: 'PAGO', texto: 'Confirmar pagamento' },
    { estado: 'CANCELADO', texto: 'Cancelar', perigo: true },
  ],
  PAGO: [
    { estado: 'ENVIADO', texto: 'Marcar enviado' },
    { estado: 'CANCELADO', texto: 'Cancelar', perigo: true },
  ],
  ENVIADO: [
    { estado: 'ENTREGUE', texto: 'Marcar entregue' },
    { estado: 'CANCELADO', texto: 'Cancelar', perigo: true },
  ],
}

export default function AdminPedidos() {
  const [filtro, setFiltro] = useState('AGUARDA_PAGAMENTO')
  const [versao, setVersao] = useState(0)
  const [resultado, setResultado] = useState<Resultado | null>(null)

  const chave = `${filtro}|${versao}`

  useEffect(() => {
    let ativo = true
    listarPedidosAdmin(filtro)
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

  async function alterar(p: Pedido, acao: Acao) {
    const devolve = acao.estado === 'CANCELADO' && p.estado !== 'AGUARDA_PAGAMENTO'
    const pergunta =
      `${acao.texto}: pedido ${p.referencia}?` +
      (acao.estado === 'PAGO' ? ' O stock vai descer.' : '') +
      (devolve ? ' O stock será devolvido.' : '')
    if (!window.confirm(pergunta)) return
    try {
      await mudarEstadoPedido(p.id, acao.estado)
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
            <option value="AGUARDA_PAGAMENTO">A aguardar pagamento</option>
            <option value="PAGO">Pagos (por enviar)</option>
            <option value="ENVIADO">Enviados</option>
            <option value="ENTREGUE">Entregues</option>
            <option value="CANCELADO">Cancelados</option>
            <option value="">Todos</option>
          </select>
        </label>
      </div>

      {carregando && <p className="mensagem">A carregar…</p>}
      {!carregando && !resultado?.lista && <p className="mensagem">Não foi possível carregar os pedidos.</p>}
      {!carregando && resultado?.lista?.length === 0 && <p className="mensagem">Nenhum pedido neste estado.</p>}

      <div className="lista-quadros">
        {!carregando &&
          resultado?.lista?.map((p) => (
            <CartaoPedido
              key={p.id}
              pedido={p}
              falarComCliente
              acoes={(ACOES[p.estado] ?? []).map((acao) => (
                <button
                  key={acao.estado}
                  className={`botao botao-pequeno ${acao.perigo ? 'botao-claro botao-perigo' : ''}`}
                  onClick={() => alterar(p, acao)}
                >
                  {acao.texto}
                </button>
              ))}
            />
          ))}
      </div>
    </>
  )
}