import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../autenticacao/useAuth'
import { useMoeda } from '../moeda/useMoeda'
import { iniciais } from '../utilidades'

const NOMES_MOEDA: Record<string, string> = {
  MZN: 'Metical (MT)',
  USD: 'Dólar (USD)',
  EUR: 'Euro (EUR)',
  ZAR: 'Rand (ZAR)',
  BRL: 'Real (BRL)',
}

const sigla = (m: string) => (m === 'MZN' ? 'MT' : m)

type Menu = 'moeda' | 'conta' | null

function Logo() {
  return (
    <Link to="/" className="logo" aria-label="Galeria MZ, página inicial">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="3" y="3" width="26" height="26" rx="5" fill="none" stroke="currentColor" strokeWidth="3.5" />
        <circle cx="21" cy="11" r="4" fill="var(--sol)" />
      </svg>
      Galeria MZ
    </Link>
  )
}

export default function Layout() {
  const { sessao, sair } = useAuth()
  const { moeda, moedas, definirMoeda } = useMoeda()
  const navegar = useNavigate()
  const { pathname } = useLocation()
  const [aberto, setAberto] = useState<Menu>(null)
  const [busca, setBusca] = useState('')
  const zonaDireita = useRef<HTMLDivElement>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // Fecha o menu aberto ao clicar fora dele ou ao carregar em Esc
  useEffect(() => {
    if (!aberto) return
    const aoClicar = (e: PointerEvent) => {
      if (!zonaDireita.current?.contains(e.target as Node)) setAberto(null)
    }
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAberto(null)
    }
    document.addEventListener('pointerdown', aoClicar)
    document.addEventListener('keydown', aoTeclar)
    return () => {
      document.removeEventListener('pointerdown', aoClicar)
      document.removeEventListener('keydown', aoTeclar)
    }
  }, [aberto])

  function alternar(menu: 'moeda' | 'conta') {
    setAberto(aberto === menu ? null : menu)
  }

  function escolherMoeda(nova: string) {
    definirMoeda(nova)
    setAberto(null)
  }

  function pesquisar(e: FormEvent) {
    e.preventDefault()
    const termo = busca.trim()
    navegar(termo ? `/?q=${encodeURIComponent(termo)}` : '/')
  }

  function terminarSessao() {
    setAberto(null)
    sair()
    navegar('/')
  }

  return (
    <>
      <header className="topo">
        <div className="contentor topo-linha">
          <Logo />

          <form className="busca" role="search" onSubmit={pesquisar}>
            <input
              type="search"
              placeholder="Procurar quadros"
              aria-label="Procurar quadros"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </form>

          <div className="acoes-topo" ref={zonaDireita}>
            {moedas.length > 1 && (
              <div className="seletor">
                <button
                  className="seletor-botao"
                  aria-expanded={aberto === 'moeda'}
                  aria-label={`Moeda atual: ${sigla(moeda)}. Mudar moeda`}
                  onClick={() => alternar('moeda')}
                >
                  {sigla(moeda)}
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                {aberto === 'moeda' && (
                  <div className="seletor-lista" role="group" aria-label="Escolher moeda">
                    {moedas.map((m) => (
                      <button key={m} aria-pressed={m === moeda} onClick={() => escolherMoeda(m)}>
                        {NOMES_MOEDA[m] ?? m}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {sessao ? (
              <div className="menu-conta">
                <button
                  className="avatar avatar-botao"
                  aria-label="Menu da conta"
                  aria-expanded={aberto === 'conta'}
                  onClick={() => alternar('conta')}
                >
                  {iniciais(sessao.nome)}
                </button>
                {aberto === 'conta' && (
                  <div className="menu" onClick={() => setAberto(null)}>
                    <p className="menu-nome">{sessao.nome}</p>
                    {sessao.perfil === 'VENDEDOR' && (
                      <>
                        <Link to="/painel">O meu painel</Link>
                        <Link to="/painel/pedidos">Pedidos</Link>
                        <Link to="/painel/novo">Publicar um quadro</Link>
                      </>
                    )}
                    {sessao.perfil === 'ADMIN' && <Link to="/admin">Administração</Link>}
                    <button onClick={terminarSessao}>Sair</button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/entrar" className="link-entrar">
                  Entrar
                </Link>
                <Link to="/registar" className="botao botao-pequeno">
                  Vender os meus quadros
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="contentor">
        <Outlet />
      </main>

      <footer className="rodape">
        <div className="rodape-padrao" aria-hidden="true" />
        <div className="contentor rodape-corpo">
          <div>
            <Logo />
            <p>Arte feita em Moçambique, de artistas e ateliers para o mundo.</p>
          </div>
          <nav className="rodape-links" aria-label="Ligações do rodapé">
            <Link to="/">Galeria</Link>
            <Link to="/registar">Vender os meus quadros</Link>
            <Link to="/termos">Termos e condições</Link>
          </nav>
        </div>
        <p className="contentor rodape-fim">
          © {new Date().getFullYear()} Galeria MZ · Taxas de câmbio por{' '}
          <a href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer">
            ExchangeRate-API
          </a>
        </p>
      </footer>
    </>
  )
}