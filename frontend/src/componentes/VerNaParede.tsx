import { useState } from 'react'

const PAREDES = [
  { nome: 'Branco', cor: '#f1f0ee' },
  { nome: 'Cinzento', cor: '#c9ccd6' },
  { nome: 'Azul', cor: '#afc3da' },
  { nome: 'Escuro', cor: '#34304a' },
]

interface Props {
  imagem: string
  titulo: string
  larguraCm: number
  alturaCm: number
}

/** Mostra o quadro à escala sobre um sofá de 2 m (a cena tem 300 cm de largura). */
export default function VerNaParede({ imagem, titulo, larguraCm, alturaCm }: Props) {
  const [parede, setParede] = useState(0)

  const escala = Math.min(1, 260 / larguraCm, 200 / alturaCm)
  const largura = larguraCm * escala
  const altura = alturaCm * escala
  const topoSofa = 150
  const base = Math.max(topoSofa - 24, altura + 12)
  const y = Math.max(base - altura, 8)
  const x = 150 - largura / 2

  return (
    <div className="parede">
      <svg viewBox="0 0 300 260" role="img" aria-label={`${titulo} numa parede, ao lado de um sofá para comparar o tamanho`}>
        <rect width="300" height="260" fill={PAREDES[parede].cor} />
        <rect y="232" width="300" height="28" fill="rgba(0,0,0,.12)" />
        <rect x="52" y={topoSofa} width="196" height="82" rx="10" fill="#7c819c" />
        <rect x="40" y="178" width="30" height="54" rx="9" fill="#6b708c" />
        <rect x="230" y="178" width="30" height="54" rx="9" fill="#6b708c" />
        <rect x="68" y="190" width="164" height="42" rx="8" fill="#9096b2" />
        <rect x={x + 2} y={y + 4} width={largura} height={altura} fill="rgba(0,0,0,.25)" />
        <image href={imagem} x={x} y={y} width={largura} height={altura} preserveAspectRatio="xMidYMid slice" />
        <rect x={x} y={y} width={largura} height={altura} fill="none" stroke="#221a42" strokeWidth="1.5" />
      </svg>
      <div className="parede-controlos">
        <span>
          {larguraCm} × {alturaCm} cm, ao lado de um sofá de 2 m
        </span>
        <div className="amostras" role="group" aria-label="Cor da parede">
          {PAREDES.map((p, i) => (
            <button
              key={p.nome}
              className="amostra"
              style={{ background: p.cor }}
              aria-label={`Parede ${p.nome}`}
              aria-pressed={i === parede}
              onClick={() => setParede(i)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}