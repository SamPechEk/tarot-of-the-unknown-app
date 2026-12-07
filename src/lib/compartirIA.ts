import {
  cartaPorId,
  type Lectura,
  type Modo,
  type PeticionIA,
  type RespuestaIA,
} from '../data/types'
import { interpretarIA, avisoIA } from './iaClient'
import { claveIA } from './claveIA'
import { limitarTextoCompartir } from './textoCompartir'

const pendientes = new Map<string, Promise<RespuestaIA>>()
export async function interpretarParaCompartir(
  lectura: Lectura,
  modo?: Modo,
): Promise<RespuestaIA> {
  // Sin conexión se ofrece siempre la imagen sin texto, incluso si hubo una consulta previa.
  if (!navigator.onLine) throw new Error(avisoIA)
  const peticion: PeticionIA = {
    tipoTirada: lectura.tipo,
    modo: modo || 'libre',
    pregunta: lectura.pregunta,
    formato: 'compartir',
    ...(modo && lectura.ia?.[modo]?.texto?.trim()
      ? { textoOrigen: lectura.ia[modo]!.texto.slice(0, 6000) }
      : {}),
    cartas: lectura.cartas.map((c) => ({
      nombre: cartaPorId(c.cartaId).nombre,
      orientacion: c.orientacion,
      posicion: c.posicion,
    })),
  }
  const clave = claveIA(peticion)
  if (pendientes.has(clave)) return pendientes.get(clave)!
  const tarea = interpretarIA(peticion, 20000).then((r) => {
    const texto = limitarTextoCompartir(r.texto)
    if (!texto) throw new Error(avisoIA)
    return { ...r, texto }
  })
  pendientes.set(clave, tarea)
  try {
    return await tarea
  } finally {
    pendientes.delete(clave)
  }
}
