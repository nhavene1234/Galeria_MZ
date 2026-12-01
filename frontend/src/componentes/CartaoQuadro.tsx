import { Link } from 'react-router-dom'
import { useMoeda } from '../moeda/useMoeda'
import type { Quadro } from '../tipos'
import { imagensOrdenadas } from '../utilidades'

export default function CartaoQuadro({ quadro }: { quadro: Quadro }) {
  const { formatar } = useMoeda()
  const foto = imagensOrdenadas(quadro)[0]
  const medidas =
    quadro.larguraCm !== null && quadro.alturaCm !== null ? `${quadro.larguraCm} × ${quadro.alturaCm} cm` : null

  return (
    <Link to={`/quadro/${quadro.id}`} className="obra">
      <div className="obra-moldura">
        {foto ? (
          <img src={foto.caminho} alt={quadro.titulo} decoding="async" />
        ) : (
          <div className="sem-foto">Sem imagem</div>
        )}
        {quadro.estado === 'ESGOTADO' && <span className="selo">Esgotado</span>}
      </div>
      <div className="obra-legenda">
        <h3>{quadro.titulo}</h3>
        <p className="obra-artista">{quadro.vendedor.nomePublico}</p>
        {medidas && <p className="obra-medidas">{medidas}</p>}
        <p className="obra-preco">{formatar(quadro.preco)}</p>
      </div>
    </Link>
  )
}