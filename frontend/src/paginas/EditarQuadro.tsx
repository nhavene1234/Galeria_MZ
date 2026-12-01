import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { mensagemErro } from '../api/cliente'
import { listarCategorias } from '../api/quadros'
import {
  adicionarImagens,
  atualizarQuadro,
  definirPrincipal,
  listarMeusQuadros,
  removerImagem,
} from '../api/vendedor'
import SecaoCampos from '../componentes/SecaoCampos'
import { MAX_FOTOS, filtrarFicheiros } from '../formularios/fotos'
import { deQuadro, paraDados } from '../formularios/quadro'
import type { CamposQuadro } from '../formularios/quadro'
import type { Categoria, Quadro } from '../tipos'
import { imagensOrdenadas } from '../utilidades'

interface Carregado {
  id: string
  quadro?: Quadro
  categorias: Categoria[]
}

export default function EditarQuadro() {
  const { id } = useParams()
  const [dados, setDados] = useState<Carregado | null>(null)

  useEffect(() => {
    if (!id) return
    let ativo = true
    Promise.all([listarMeusQuadros(), listarCategorias()])
      .then(([quadros, categorias]) => {
        const quadro = quadros.find((q) => String(q.id) === id && q.estado !== 'REMOVIDO')
        if (ativo) setDados({ id, quadro, categorias })
      })
      .catch(() => {
        if (ativo) setDados({ id, categorias: [] })
      })
    return () => {
      ativo = false
    }
  }, [id])

  if (!dados || dados.id !== id) return <p className="mensagem">A carregar…</p>

  if (!dados.quadro) {
    return (
      <div className="mensagem">
        <p>Quadro não encontrado.</p>
        <Link to="/painel" className="botao">
          Voltar ao painel
        </Link>
      </div>
    )
  }

  return <FormularioEdicao key={dados.quadro.id} inicial={dados.quadro} categorias={dados.categorias} />
}

function FormularioEdicao({ inicial, categorias }: { inicial: Quadro; categorias: Categoria[] }) {
  const [quadro, setQuadro] = useState(inicial)
  const [campos, setCampos] = useState<CamposQuadro>(() => deQuadro(inicial))
  const [erro, setErro] = useState('')
  const [ok, setOk] = useState('')
  const [ocupado, setOcupado] = useState(false)

  const imagens = imagensOrdenadas(quadro)

  function mudar(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target
    setCampos((c) => ({ ...c, [name]: value }))
  }

  async function executar(acao: () => Promise<Quadro>, mensagem: string) {
    setErro('')
    setOk('')
    setOcupado(true)
    try {
      setQuadro(await acao())
      setOk(mensagem)
    } catch (err) {
      setErro(mensagemErro(err))
    } finally {
      setOcupado(false)
    }
  }

  function guardar(e: FormEvent) {
    e.preventDefault()
    executar(() => atualizarQuadro(quadro.id, paraDados(campos)), 'Alterações guardadas.')
  }

  function aoEscolherFotos(e: ChangeEvent<HTMLInputElement>) {
    const escolhidas = Array.from(e.target.files ?? [])
    e.target.value = ''
    const { validos, aviso } = filtrarFicheiros(escolhidas)
    if (aviso) {
      setOk('')
      setErro(aviso)
      return
    }
    if (validos.length === 0) return
    if (quadro.imagens.length + validos.length > MAX_FOTOS) {
      setOk('')
      setErro(`Cada quadro pode ter no máximo ${MAX_FOTOS} fotos.`)
      return
    }
    executar(() => adicionarImagens(quadro.id, validos), 'Fotos adicionadas.')
  }

  function apagarFoto(imagemId: number) {
    if (!window.confirm('Apagar esta foto?')) return
    executar(() => removerImagem(quadro.id, imagemId), 'Foto apagada.')
  }

  return (
    <div className="caixa-formulario larga">
      <p className="migalhas">
        <Link to="/painel">← Voltar ao painel</Link>
      </p>
      <h1>Editar quadro</h1>

      <section>
        <h2>Fotos</h2>
        <p className="nota">As alterações às fotos são guardadas imediatamente.</p>
        <div className="fotos-gestao">
          {imagens.map((img, i) => (
            <div key={img.id} className="foto-gestao">
              <img src={img.caminho} alt={`Foto ${i + 1}`} />
              {img.principal && <span className="etiqueta">Foto principal</span>}
              <div className="acoes">
                {!img.principal && (
                  <button
                    type="button"
                    className="botao botao-claro botao-pequeno"
                    disabled={ocupado}
                    onClick={() => executar(() => definirPrincipal(quadro.id, img.id), 'Foto principal atualizada.')}
                  >
                    Tornar principal
                  </button>
                )}
                <button
                  type="button"
                  className="botao botao-claro botao-pequeno botao-perigo"
                  disabled={ocupado || imagens.length === 1}
                  onClick={() => apagarFoto(img.id)}
                >
                  Apagar
                </button>
              </div>
            </div>
          ))}
        </div>
        {imagens.length < MAX_FOTOS && (
          <label className="campo">
            Adicionar fotos
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={ocupado}
              onChange={aoEscolherFotos}
            />
          </label>
        )}
      </section>

      <form className="formulario" onSubmit={guardar}>
        <h2>Dados do quadro</h2>
        <SecaoCampos campos={campos} categorias={categorias} mudar={mudar} />
        {erro && <p className="erro">{erro}</p>}
        {ok && <p className="sucesso">{ok}</p>}
        <button className="botao" disabled={ocupado}>
          {ocupado ? 'A guardar…' : 'Guardar alterações'}
        </button>
      </form>
    </div>
  )
}