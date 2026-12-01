import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login, pedirDesbloqueio } from '../api/auth'
import { estadoHttp, mensagemErro } from '../api/cliente'
import { useAuth } from '../autenticacao/useAuth'

export default function Entrar() {
  const { entrar } = useAuth()
  const navegar = useNavigate()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [aEnviar, setAEnviar] = useState(false)

  const [bloqueio, setBloqueio] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [pedidoEnviado, setPedidoEnviado] = useState(false)
  const [erroPedido, setErroPedido] = useState('')

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro('')
    setBloqueio('')
    setPedidoEnviado(false)
    setAEnviar(true)
    try {
      const sessao = await login(email, senha)
      entrar(sessao)
      navegar(sessao.perfil === 'VENDEDOR' ? '/painel' : '/admin')
    } catch (err) {
      if (estadoHttp(err) === 403) setBloqueio(mensagemErro(err))
      else setErro(mensagemErro(err))
    } finally {
      setAEnviar(false)
    }
  }

  async function pedir(e: FormEvent) {
    e.preventDefault()
    setErroPedido('')
    setAEnviar(true)
    try {
      await pedirDesbloqueio(email, senha, mensagem)
      setPedidoEnviado(true)
    } catch (err) {
      setErroPedido(mensagemErro(err))
    } finally {
      setAEnviar(false)
    }
  }

  return (
    <div className="caixa-formulario">
      <h1>Entrar</h1>
      <form className="formulario" onSubmit={enviar}>
        <label className="campo">
          Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="campo">
          Senha
          <input type="password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
        </label>
        {erro && <p className="erro">{erro}</p>}
        <button className="botao" disabled={aEnviar}>
          {aEnviar && !bloqueio ? 'A entrar…' : 'Entrar'}
        </button>
      </form>

      {bloqueio && (
        <div className="caixa-admin perigo">
          <strong>{bloqueio}</strong>
          {pedidoEnviado ? (
            <p className="sucesso">
              Pedido enviado. A administração vai analisá-lo e, se for aprovado, poderá voltar a entrar.
            </p>
          ) : (
            <form className="formulario" onSubmit={pedir}>
              <label className="campo">
                Explique à administração porque a conta deve ser desbloqueada
                <textarea
                  required
                  rows={4}
                  maxLength={1000}
                  value={mensagem}
                  onChange={(e) => setMensagem(e.target.value)}
                />
              </label>
              {erroPedido && <p className="erro">{erroPedido}</p>}
              <button className="botao" disabled={aEnviar}>
                Pedir desbloqueio
              </button>
            </form>
          )}
        </div>
      )}

      <p className="nota">
        Ainda não tem conta? <Link to="/registar">Criar conta de vendedor</Link>
      </p>
    </div>
  )
}