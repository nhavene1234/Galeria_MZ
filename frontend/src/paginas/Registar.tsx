import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registar } from '../api/auth'
import type { DadosRegisto } from '../api/auth'
import { mensagemErro } from '../api/cliente'
import { useAuth } from '../autenticacao/useAuth'

const INICIAL: DadosRegisto = {
  nome: '',
  email: '',
  senha: '',
  tipo: 'ARTISTA',
  nomePublico: '',
  whatsapp: '',
  cidade: '',
  pais: 'Moçambique',
  biografia: '',
  aceitaTermos: false,
}

export default function Registar() {
  const { entrar } = useAuth()
  const navegar = useNavigate()
  const [dados, setDados] = useState<DadosRegisto>(INICIAL)
  const [erro, setErro] = useState('')
  const [aEnviar, setAEnviar] = useState(false)

  function mudar(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target
    setDados((d) => ({ ...d, [name]: value }))
  }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro('')
    setAEnviar(true)
    try {
      const sessao = await registar({ ...dados, whatsapp: dados.whatsapp.replace(/\D/g, '') })
      entrar(sessao)
      navegar('/painel')
    } catch (err) {
      setErro(mensagemErro(err))
    } finally {
      setAEnviar(false)
    }
  }

  return (
    <div className="caixa-formulario larga">
      <h1>Criar conta de vendedor</h1>
      <p className="nota">
        Depois de criar a conta, a nossa equipa aprova o seu perfil e já pode publicar os seus quadros.
      </p>
      <form className="formulario" onSubmit={enviar}>
        <div className="grelha-campos">
          <label className="campo">
            O seu nome
            <input name="nome" required value={dados.nome} onChange={mudar} />
          </label>
          <label className="campo">
            Tipo de conta
            <select name="tipo" value={dados.tipo} onChange={mudar}>
              <option value="ARTISTA">Artista</option>
              <option value="EMPRESA">Empresa / Atelier</option>
            </select>
          </label>
          <label className="campo">
            Nome público (aparece nos anúncios)
            <input name="nomePublico" required value={dados.nomePublico} onChange={mudar} />
          </label>
          <label className="campo">
            WhatsApp
            <input name="whatsapp" required value={dados.whatsapp} onChange={mudar} />
          </label>
          <label className="campo">
            Email
            <input name="email" type="email" required value={dados.email} onChange={mudar} />
          </label>
          <label className="campo">
            Senha (mínimo 8 caracteres)
            <input name="senha" type="password" minLength={8} required value={dados.senha} onChange={mudar} />
          </label>
          <label className="campo">
            Cidade
            <input name="cidade" value={dados.cidade} onChange={mudar} />
          </label>
          <label className="campo">
            País
            <input name="pais" value={dados.pais} onChange={mudar} />
          </label>
        </div>
        <label className="campo">
          Sobre si ou sobre o atelier (opcional)
          <textarea name="biografia" rows={4} value={dados.biografia} onChange={mudar} />
        </label>

        <label className="caixa-selecao">
          <input
            type="checkbox"
            checked={dados.aceitaTermos}
            onChange={(e) => setDados((d) => ({ ...d, aceitaTermos: e.target.checked }))}
          />
          <span>
            Li e aceito os{' '}
            <Link to="/termos" target="_blank">
              termos e condições
            </Link>
            .
          </span>
        </label>

        {erro && <p className="erro">{erro}</p>}
        <button className="botao" disabled={aEnviar || !dados.aceitaTermos}>
          {aEnviar ? 'A criar conta…' : 'Criar conta'}
        </button>
      </form>
      <p className="nota">
        Já tem conta? <Link to="/entrar">Entrar</Link>
      </p>
    </div>
  )
}