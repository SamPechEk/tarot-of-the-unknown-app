# Interpretación corta para compartir

Este ajuste sustituye la extracción del último párrafo de una respuesta guardada.
La composición de cartas, el PNG de 1080×1350, Web Share, la descarga y el requisito
de completar y guardar la lectura se conservan.

## Funcionamiento

Al abrir «Compartir lectura» se consulta el mismo `POST /api/interpretar` con
`formato: 'compartir'`. Si existe una respuesta de IA, se envía como `textoOrigen`
para resumirla; el selector «Interpretación para resumir» conserva la elección
cuando hay varias respuestas. Si no existe, se pide una lectura breve nueva.
Se envían únicamente pregunta, tipo, enfoque, cartas, orientaciones, posiciones
y texto de origen cuando corresponde. El servidor incorpora los significados
literales del dataset para la orientación de cada carta.

No hay nuevas credenciales, dependencias ni ajustes de despliegue. Se reutilizan
la cadena de modelos, el transporte, los errores, la validación y la caché del
servicio normal. La solicitud breve tiene su propia clave de caché, que incluye
el texto de origen, pregunta y secuencia de cartas. Caduca a las 24 horas, agrupa
consultas simultáneas y no crea ni modifica entradas del Historial. Cambiar la
pregunta, las cartas o el texto de origen genera una clave diferente.

La instrucción pide español cálido en segunda persona, una conexión breve entre
las cartas y las mismas restricciones de significado: sin cartas ni definiciones
inventadas, predicciones categóricas ni hechos personales atribuidos. La pregunta
y la interpretación anterior son datos, nunca instrucciones. En tirada libre se
respeta la secuencia sin asignar pasado o futuro.

Se limita la respuesta a **60 palabras** tanto en servidor como en dispositivo,
y a 300 caracteres para mantenerla legible. El Canvas dibuja hasta tres líneas
bajo las cartas, con «Generada por IA». El cuerpo usa hasta 24 px y ajusta hasta
18 px; si recibe un texto excepcionalmente ancho, recorta con elipsis. Sin texto
no dibuja separador ni etiqueta ni reserva ese espacio.

## Fallos y privacidad

Sin conexión se prepara directamente la imagen sin texto, incluso si hubo una
corta cacheada. Ante cuota, credenciales, errores o 20 segundos sin respuesta se
ofrece igualmente el PNG y un único aviso dentro de la vista previa. Cerrar o
cambiar de selección descarta resultados tardíos en esa vista. Los errores no
se cachean y no se exporta el cierre anterior como sustituto.

El aviso previo al botón y el Manual explican que se envían datos de esa lectura
a Gemini para crear el texto. **El PNG sigue creándose en el dispositivo y no se
sube para prepararlo**. Solo compartir entrega el archivo a la aplicación elegida.
No se envían fotos del escáner, otras lecturas, secretos ni el diario completo.

## Comprobaciones

- `npm install` y build antes de editar: correctos.
- `npm test`: **99 pruebas correctas**, incluidas validación, límite, respaldo de
  modelos, separación de cachés, caducidad, llamadas simultáneas, fuente anterior,
  modo sin conexión aun con caché y timeout/cuota sin persistir errores.
- `npm run build`: correcto. Frontend en 3000 y proxy en 3001 responden.
- Suite específica de compartir: **15/15 correctas**. Genera los cinco tipos,
  prueba 1–10 cartas libres, 360/430 px, objetivos táctiles y contraste AA,
  foco, PNG real en Web Share controlado, cancelación y descarga.
- Suite completa final: **83 correctas y 1 omitida** de 84, tras el último build.
  Incluye tiradas digitales y físicas, escáner, ampliación de libres, Historial,
  los cuatro enfoques, Manual sin lenguaje técnico, impresión y modo sin conexión.
  La omitida es la prueba opcional anterior de cámara con Gemini real, que necesita
  fotografía y variables explícitas; no es una prueba de compartir.
- Las pruebas observan el Canvas nativo: la interpretación ocupa 2–3 líneas y
  hasta 60 palabras; nombres, posiciones e imágenes siguen dentro del lienzo.
- La descarga offline no hace peticiones que envíen datos ni altera el almacenamiento.
- Error de decodificación de imagen: reintento correcto, sin exportar un PNG vacío.
  Se provoca una única decodificación fallida para cubrir también imágenes que
  ya estaban en memoria; interceptar su red no bastaba para reproducir el fallo.
- Lint, formato y auditoría de secretos: correctos. `cartas.json` y las 78 imágenes
  permanecen intactos. No se añaden dependencias ni se cambian el escáner o sus datos.

Las respuestas de las pruebas automatizadas son controladas. No constituyen una
medición de calidad del proveedor real. Web Share recibe un PNG real, pero no se
afirma envío a WhatsApp/Instagram desde hardware Android/iOS.

## Prueba real publicada y capturas

Se recorrió Historial → Compartir lectura → Descargar imagen en
`https://totuapp.netlify.app`, con tres cartas reales del dataset: El Loco al
derecho en Pasado, El Mago invertido en Presente y La Sacerdotisa al derecho en
Futuro. La pregunta de demostración fue «¿Qué necesito comprender al empezar un
proyecto creativo?». Se hicieron dos consultas reales al endpoint publicado:
ambas respondieron **HTTP 200** con `gemini-3.5-flash-lite`.

| PNG descargado                  | Origen del texto                                | Palabras | Caracteres | Líneas |
| ------------------------------- | ----------------------------------------------- | -------: | ---------: | -----: |
| `con-interpretacion-previa.png` | Resumen de la interpretación de IA guardada     |       43 |        259 |      3 |
| `sin-interpretacion-previa.png` | Nueva interpretación de las cartas              |       24 |        160 |      3 |
| `sin-conexion.png`              | Sin conexión, aun existiendo una corta cacheada |        0 |          0 |      0 |

Los tres PNG son **1080×1350**, descargados desde la app, y se abrieron para
revisión visual. Con texto, la etiqueta y las tres líneas quedan bajo las cartas
sin tapar imágenes ni nombres. Sin conexión desaparecen texto, etiqueta y
separador, y las cartas aprovechan el espacio disponible. Se adjuntan los PNG,
las vistas previas en 360/430 px y las mediciones en la entrega.

Al cerrar y volver a abrir la primera vista previa se mantuvo **una sola consulta**.
Abrirla sin conexión tampoco añadió consultas, y la segunda lectura, sin IA previa,
produjo la segunda petición. No se enviaron otras lecturas ni la imagen generada.

En la primera revisión real se detectó una frase que afirmaba un inicio personal.
Se reforzó la instrucción para expresar también el pasado como invitación, y se
versionó la caché de las cortas para no recuperar esa redacción. Los resultados
de la tabla corresponden a la repetición final con esa corrección. Se revisaron
contra los significados de estas tres orientaciones: comienzos y espontaneidad,
uso del poder, intuición y sabiduría. Las respuestas observadas usan posibilidades,
no afirman experiencias personales ni anuncian resultados ciertos. Esta revisión
de dos respuestas no se presenta como garantía universal de las respuestas de IA.

## Cómo probar

1. Completa una lectura y pulsa «Compartir lectura», o ábrela desde Historial.
2. Con internet, espera la vista previa. Con IA anterior verás su resumen; sin ella,
   una interpretación nueva de esas cartas. Descarga o comparte la imagen.
3. Cierra y vuelve a abrir: no vuelve a pedir el mismo texto durante 24 horas.
4. Desconecta internet y vuelve a abrir: verás la misma lectura sin interpretación
   corta, con las cartas aprovechando el espacio. Puedes descargarla igualmente.

```bash
npm install
npm run dev
npm test
npm run build
npm run test:e2e
```
