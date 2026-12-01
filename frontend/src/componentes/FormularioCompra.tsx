import { useState } from 'react'
import type { FormEvent } from 'react'
import { mensagemErro } from '../api/cliente'
import { criarPedido } from '../api/pedidos'
import { useMoeda } from '../moeda/useMoeda'
import type { PedidoCriado, Quadro } from '../tipos'
import { formatarPreco, linkWhatsappPedido } from '../utilidades'

export default function FormularioCompra({ quadro }: { quadro: Quadro }) {
  const { moeda, formatar } = useMoeda()
  const [aberto, setAberto] = useState(false)
  const [nome, setNome] = useState('')
  const [contacto, setContacto] = useState('')
  const [pais, setPais] = useState('')
  const [quantidade, setQuantidade] = useState('1')
  const [erro, setErro] = useState('')
  const [aEnviar, setAEnviar] = useState(false)
  const [criado, setCriado] = useState<PedidoCriado | null>(null)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro('')
    setAEnviar(true)
    try {
      setCriado(
        await criarPedido({
          quadroId: quadro.id,
          quantidade: Number(quantidade),
          nomeCliente: nome,
          contactoCliente: contacto,
          paisCliente: pais || null,
          moedaCliente: moeda,
        }),
      )
    } catch (err) {
      setErro(mensagemErro(err))
    } finally {
      setAEnviar(false)
    }
  }

  if (criado) {
    return (
      <div className="caixa-admin sucesso-caixa">
        <strong>Pedido {criado.referencia} registado!</strong>
        <p>
          Total: <strong>{formatarPreco(criado.total, criado.moeda)}</strong>
          {criado.moeda !== 'MZN' && ` (equivale a ${formatarPreco(criado.totalMzn, 'MZN')})`}. Este valor fica
          fixado para o seu pedido.
        </p>
        <p>
          Continue no WhatsApp para receber os dados de pagamento. Guarde a referência{' '}
          <strong>{criado.referencia}</strong>.
        </p>
        <a className="botao botao-whatsapp" href={linkWhatsappPedido(criado)} target="_blank" rel="noreferrer">
          Continuar no WhatsApp
        </a>
      </div>
    )
  }

  if (!aberto) {
    return (
      <>
        <button className="botao botao-grande" onClick={() => setAberto(true)}>
          Comprar este quadro
        </button>
        <p className="nota">Vamos conversar pelo WhatsApp e enviar-lhe os dados para o pagamento.</p>
      </>
    )
  }

  return (
    <form className="formulario form-compra" onSubmit={enviar}>
      <label className="campo">
        O seu nome *
        <input required maxLength={150} value={nome} onChange={(e) => setNome(e.target.value)} />
      </label>
      <label className="campo">
        Numero do WhatsApp*
        <input required maxLength={100} value={contacto} onChange={(e) => setContacto(e.target.value)} />
      </label>
      <div className="grelha-campos">
        <label className="campo">
          País de entrega
          <input maxLength={100} value={pais} onChange={(e) => setPais(e.target.value)} />
        </label>
        <label className="campo">
          Quantidade
          <input
            type="number"
            min={1}
            max={quadro.quantidadeDisponivel}
            required
            value={quantidade}
            onChange={(e) => setQuantidade(e.target.value)}
          />
        </label>
      </div>
      <p className="stock">Total: {formatar(quadro.preco * (Number(quantidade) || 0))} (sem taxas de envio)</p>
      {erro && <p className="erro">{erro}</p>}
      <div className="linha-acoes">
        <button className="botao" disabled={aEnviar}>
          {aEnviar ? 'A registar…' : 'Registar pedido'}
        </button>
        <button type="button" className="botao botao-claro" onClick={() => setAberto(false)}>
          Cancelar
        </button>
      </div>
    </form>
  )
}