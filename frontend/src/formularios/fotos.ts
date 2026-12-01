export const MAX_FOTOS = 8
const MAX_BYTES = 10 * 1024 * 1024
const TIPOS = ['image/jpeg', 'image/png', 'image/webp']

/** Separa os ficheiros aceitáveis dos rejeitados e devolve um aviso para o utilizador. */
export function filtrarFicheiros(arquivos: File[]): { validos: File[]; aviso: string } {
  let aviso = ''
  const validos: File[] = []
  for (const arquivo of arquivos) {
    if (!TIPOS.includes(arquivo.type)) {
      aviso = `"${arquivo.name}" não é uma imagem JPG, PNG ou WEBP.`
    } else if (arquivo.size > MAX_BYTES) {
      aviso = `"${arquivo.name}" ultrapassa os 10 MB.`
    } else {
      validos.push(arquivo)
    }
  }
  return { validos, aviso }
}