import type { ReactNode } from 'react'
import type { Pedido } from '../tipos'
import { formatarData, formatarPreco, rotuloEstado } from '../utilidades'

interface Props {
  pedido: Pedido
  acoes?: ReactNode
  falarComCliente?: boolean
}

export default function CartaoPedido({ pedido: p, acoes, falarComCliente }: Props) {
  const telefone = p.contactoCliente?.replace(/\D/g, '') ?? ''

  return (
    <div className="cartao-admin">
      {p.imagem && <img className="mini" src={p.imagem} alt="" />}
      <div className="dados">
        <strong>
          {p.referencia} · {p.titulo}
        </strong>
                <span>
          {p.quantidade} × {formatarPreco(p.precoUnitario, p.moeda)} = {formatarPreco(p.total, p.moeda)} (valor
          do artista) · Vendedor: {p.vendedor}
        </span>
        {p.totalCliente !== null && p.moedaCliente && (
          <span>
            Cliente paga {formatarPreco(p.totalCliente, p.moedaCliente)}
            {p.moedaCliente !== 'MZN' && p.totalMzn !== null && ` (equivale a ${formatarPreco(p.totalMzn, 'MZN')})`}
          </span>
        )}
        {p.nomeCliente ? (
          <span>
            Cliente: {p.nomeCliente} · {p.contactoCliente}
            {p.paisCliente && ` · ${p.paisCliente}`}
          </span>
        ) : (
          <span>Os dados do cliente ficam visíveis depois do pagamento confirmado.</span>
        )}
        <span>Pedido em {formatarData(p.criadoEm)}</span>
      </div>
      <span className={`estado estado-${p.estado.toLowerCase()}`}>{rotuloEstado(p.estado)}</span>
      <div className="linha-acoes">
        {falarComCliente && telefone.length >= 8 && (
          <a
            className="botao botao-claro botao-pequeno"
            href={`https://wa.me/${telefone}`}
            target="_blank"
            rel="noreferrer"
          >
            Falar com o cliente
          </a>
        )}
        {acoes}
      </div>
    </div>
  )
}