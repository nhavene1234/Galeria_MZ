import type { ChangeEvent } from 'react'
import type { CamposQuadro } from '../formularios/quadro'
import type { Categoria } from '../tipos'

interface Props {
  campos: CamposQuadro
  categorias: Categoria[]
  mudar: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void
}

export default function SecaoCampos({ campos, categorias, mudar }: Props) {
  return (
    <>
      <label className="campo">
        Título *
        <input name="titulo" required maxLength={160} value={campos.titulo} onChange={mudar} />
      </label>

      <div className="grelha-campos">
        <label className="campo">
          Categoria
          <select name="categoriaId" value={campos.categoriaId} onChange={mudar}>
            <option value="">Sem categoria</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="campo">
          Preço em MT *
          <input name="preco" type="number" min="0.01" step="0.01" required value={campos.preco} onChange={mudar} />
        </label>
        <label className="campo">
          Unidades disponíveis *
          <input
            name="quantidadeDisponivel"
            type="number"
            min="0"
            step="1"
            required
            value={campos.quantidadeDisponivel}
            onChange={mudar}
          />
        </label>
        <label className="campo">
          Largura (cm)
          <input name="larguraCm" type="number" min="0" step="0.1" value={campos.larguraCm} onChange={mudar} />
        </label>
        <label className="campo">
          Altura (cm)
          <input name="alturaCm" type="number" min="0" step="0.1" value={campos.alturaCm} onChange={mudar} />
        </label>
        <label className="campo">
          Profundidade (cm)
          <input
            name="profundidadeCm"
            type="number"
            min="0"
            step="0.1"
            value={campos.profundidadeCm}
            onChange={mudar}
          />
        </label>
        <label className="campo">
          Peso (kg)
          <input name="pesoKg" type="number" min="0" step="0.1" value={campos.pesoKg} onChange={mudar} />
        </label>
        <label className="campo">
          Materiais
          <input name="materiais" maxLength={255} value={campos.materiais} onChange={mudar} />
        </label>
        <label className="campo">
          Técnica
          <input name="tecnica" maxLength={120} value={campos.tecnica} onChange={mudar} />
        </label>
        <label className="campo">
          Ano de criação
          <input name="anoCriacao" type="number" min="1900" max="2100" value={campos.anoCriacao} onChange={mudar} />
        </label>
        <label className="campo">
          Link do Vídeo
          <input name="videoUrl" type="url" maxLength={300} value={campos.videoUrl} onChange={mudar} />
        </label>
      </div>

      <label className="campo">
        Descrição
        <textarea name="descricao" rows={4} value={campos.descricao} onChange={mudar} />
      </label>
      <label className="campo">
        A história do quadro
        <textarea name="historia" rows={4} value={campos.historia} onChange={mudar} />
      </label>
    </>
  )
}