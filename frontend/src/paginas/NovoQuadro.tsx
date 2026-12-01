import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { mensagemErro } from '../api/cliente'
import { listarCategorias } from '../api/quadros'
import { criarQuadro } from '../api/vendedor'
import SecaoCampos from '../componentes/SecaoCampos'
import { MAX_FOTOS, filtrarFicheiros } from '../formularios/fotos'
import { CAMPOS_INICIAIS, paraDados } from '../formularios/quadro'
import type { CamposQuadro } from '../formularios/quadro'
import type { Categoria } from '../tipos'

interface Foto {
  arquivo: File
  url: string
}

export default function NovoQuadro() {
  const navegar = useNavigate()
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [campos, setCampos] = useState<CamposQuadro>(CAMPOS_INICIAIS)
  const [fotos, setFotos] = useState<Foto[]>([])
  const [erro, setErro] = useState('')
  const [aEnviar, setAEnviar] = useState(false)

  useEffect(() => {
    listarCategorias().then(setCategorias).catch(() => undefined)
  }, [])

  function mudar(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target
    setCampos((c) => ({ ...c, [name]: value }))
  }

  function adicionarFotos(e: ChangeEvent<HTMLInputElement>) {
    const escolhidas = Array.from(e.target.files ?? [])
    e.target.value = ''
    const { validos, aviso } = filtrarFicheiros(escolhidas)

    const espaco = MAX_FOTOS - fotos.length
    const novas = validos
      .slice(0, espaco)
      .map((arquivo) => ({ arquivo, url: URL.createObjectURL(arquivo) }))

    setFotos([...fotos, ...novas])
    setErro(validos.length > espaco ? `Cada quadro pode ter no máximo ${MAX_FOTOS} fotos.` : aviso)
  }

  function removerFoto(indice: number) {
    URL.revokeObjectURL(fotos[indice].url)
    setFotos(fotos.filter((_, i) => i !== indice))
  }

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (fotos.length === 0) {
      setErro('Adicione pelo menos uma foto do quadro.')
      return
    }
    setErro('')
    setAEnviar(true)
    try {
      await criarQuadro(paraDados(campos), fotos.map((f) => f.arquivo))
      navegar('/painel')
    } catch (err) {
      setErro(mensagemErro(err))
    } finally {
      setAEnviar(false)
    }
  }

  return (
    <div className="caixa-formulario larga">
      <p className="migalhas">
        <Link to="/painel">← Voltar ao painel</Link>
      </p>
      <h1>Novo quadro</h1>

      <form className="formulario" onSubmit={enviar}>
        <div className="campo">
          Fotos * (a primeira será a foto principal; até {MAX_FOTOS})
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={adicionarFotos} />
          {fotos.length > 0 && (
            <div className="previews">
              {fotos.map((f, i) => (
                <div key={f.url} className="preview">
                  <img src={f.url} alt={`Foto ${i + 1}`} />
                  {i === 0 && <span className="selo-principal">Principal</span>}
                  <button type="button" onClick={() => removerFoto(i)} aria-label="Remover foto">
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <SecaoCampos campos={campos} categorias={categorias} mudar={mudar} />

        {erro && <p className="erro">{erro}</p>}
        <button className="botao" disabled={aEnviar}>
          {aEnviar ? 'A publicar…' : 'Publicar quadro'}
        </button>
      </form>
    </div>
  )
}