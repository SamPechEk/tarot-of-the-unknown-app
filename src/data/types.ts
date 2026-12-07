import datos from './cartas.json' with { type: 'json' }

export type Carta = (typeof datos.cartas)[number]
export const cartas: Carta[] = datos.cartas
export type Orientacion = 'derecho' | 'invertida'
export type TipoTirada = 'dia' | 'tres_cartas' | 'cruz_celta' | 'escaneo' | 'libre'
export type Modo = 'clasica' | 'sombra' | 'consejo' | 'libre'
export const enfoquesInterpretacion: readonly { value: Modo; label: string }[] = [
  { value: 'clasica', label: 'Clásica' },
  { value: 'sombra', label: 'Sombra' },
  { value: 'consejo', label: 'Consejo' },
  { value: 'libre', label: 'Lectura libre' },
]
export const descripcionesModo: Record<Modo, string> = {
  clasica: 'La lectura tradicional: qué dice cada carta en su posición y qué dicen juntas.',
  sombra: 'Lo que las cartas muestran de lo que evitas o no quieres mirar.',
  consejo: 'Qué hacer con lo que salió: pasos concretos y pequeños.',
  libre: 'Sin un enfoque fijo: deja que las cartas y tu pregunta guíen la lectura.',
}
export type ProcedenciaCarta = 'otro_mazo_ia'
export type CartaLectura = {
  cartaId: string
  orientacion: Orientacion
  posicion: string
  procedencia?: ProcedenciaCarta
}
export type PeticionIdentificar = { mimeType: 'image/jpeg'; imagen: string }
export type RespuestaIdentificar =
  | {
      identificada: true
      cartaId: string
      orientacion: Orientacion
      confianza: number
      modelo: string
    }
  | { identificada: false; modelo: string }
export type RespuestaIA = { texto: string; modelo: string; cached?: boolean }
export type Lectura = {
  id: string
  fechaISO: string
  tipo: TipoTirada
  origen?: 'digital' | 'fisico'
  pregunta: string
  cartas: CartaLectura[]
  ia: Partial<Record<Modo, RespuestaIA>>
}
export type PeticionIA = {
  tipoTirada: TipoTirada
  modo: Modo
  pregunta?: string
  formato?: 'compartir'
  textoOrigen?: string
  cartas: { nombre: string; orientacion: Orientacion; posicion: string }[]
}
export const cartaPorId = (id: string) => cartas.find((c) => c.id === id)!
export const imagenCarta = (carta: Carta) => `/cartas/${carta.id}.jpg`
export const nombresTirada: Record<TipoTirada, string> = {
  dia: 'Carta del día',
  tres_cartas: 'Pasado · Presente · Futuro',
  cruz_celta: 'Cruz Celta',
  escaneo: 'Carta escaneada',
  libre: 'Tirada libre',
}
export function tituloLectura(lectura: Pick<Lectura, 'tipo' | 'cartas'>) {
  return lectura.tipo === 'libre'
    ? `Tirada libre (${lectura.cartas.length} ${lectura.cartas.length === 1 ? 'carta' : 'cartas'})`
    : nombresTirada[lectura.tipo]
}
export const usaOtroMazoIA = (lectura: Pick<Lectura, 'cartas'>) =>
  lectura.cartas.some((c) => c.procedencia === 'otro_mazo_ia')
