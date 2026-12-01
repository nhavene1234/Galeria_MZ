import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { mensagemErro } from '../api/cliente'
import { listarMeusPedidos, marcarPedidoEnviado } from '../api/pedidos'
import CartaoPedido from '../componentes/CartaoPedido'
import type { Pedido } from '../tipos'

interface Resultado {
  versao: number
  lista?: Pedido[]
}

export default function PedidosVendedor() {
  const [versao, setVersao] = useState(0)
  const [resultado, setResultado] = useState<Resultado | null>(null)

  useEffect(() => {
    let ativo = true
    listarMeusPedidos()
      .then((lista) => {
        if (ativo) setResultado({ versao, lista })
      })
      .catch(() => {
        if (ativo) setResultado({ versao })
      })
    return () => {
      ativo = false
    }
  }, [versao])

  async function enviar(p: Pedido) {
    if (!window.confirm(`Marcar o pedido ${p.referencia} como enviado?`)) return
    try {
      await marcarPedidoEnviado(p.id)
      setVersao((x) => x + 1)
    } catch (err) {
      alert(mensagemErro(err))
    }
  }

  if (resultado?.versao !== versao) return <p className="mensagem">A carregar…</p>
  if (!resultado.lista) return <p className="mensagem">Não foi possível carregar os pedidos.</p>

  return (
    <>
      <p className="migalhas">
        <Link to="/painel">← Voltar ao painel</Link>
      </p>
      <h1>Pedidos dos meus quadros</h1>
      <p className="nota">
        Quando o pagamento é confirmado, o pedido fica pronto a enviar e os dados do cliente aparecem aqui.
      </p>

      {resultado.lista.length === 0 ? (
        <p className="mensagem">Ainda não tem pedidos.</p>
      ) : (
        <div className="lista-quadros">
          {resultado.lista.map((p) => (
            <CartaoPedido
              key={p.id}
              pedido={p}
              acoes={
                p.estado === 'PAGO' && (
                  <button className="botao botao-pequeno" onClick={() => enviar(p)}>
                    Marcar como enviado
                  </button>
                )
              }
            />
          ))}
        </div>
      )}
    </>
  )
}