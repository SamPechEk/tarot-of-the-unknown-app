# Compartir una lectura como imagen

Registro de la primera entrega. El uso del último párrafo y el comportamiento de
privacidad descritos aquí fueron sustituidos por la interpretación corta; consulta
[VERIFICACION-COMPARTIR-CORTA.md](VERIFICACION-COMPARTIR-CORTA.md) para el ajuste actual.

Base: `main` en `01103cb`. Build inicial correcto y árbol limpio antes de editar.

## Implementación

- «Compartir lectura» aparece a la entrada de la interpretación completa y al
  reabrir desde Historial. Exige una lectura válida con el número completo de
  cartas y una entrada guardada que coincida en ID, fecha, tipo, pregunta y cartas.
  Desaparece si se elimina esa entrada. Un error de guardado no habilita compartir.
- Canvas 2D genera un PNG opaco de **1080×1350**, con las imágenes completas del
  mazo, sin recortes del arte. Usa las fuentes locales, los colores del tema,
  bordes irregulares finos y ramas discretas. La imagen siempre conserva su
  identidad de bosque, también si la app se usa con tema claro.
- Una carta centrada; tres en fila; libre con columnas adaptadas y última fila
  centrada; Cruz Celta en dos filas de cinco, con números fuera del arte.
  Nombres y posiciones se envuelven en líneas. Las invertidas giran solo la
  ilustración y llevan su insignia; los nombres siguen al derecho.
- Se conservan fecha original y tipo, incluida «Carta escaneada». La pregunta se
  incluye completa solo cuando existe. El único pie añadido es la dirección de
  la app. No se incorpora la firma de autoría al PNG; sigue en las pantallas.
- IA: solo último párrafo, hasta 200 caracteres visibles, con elipsis al recortar
  y etiqueta «Generada por IA». Sin respuesta no se dibuja ese bloque ni se reserva
  su espacio. Si hay varias respuestas, el selector «Cierre de IA» permite elegir.
- La vista previa y la descarga usan los mismos bytes. Web Share recibe un
  archivo PNG ya preparado durante la acción del botón, para conservar el gesto
  de la persona. Sin soporte de archivos ofrece descarga. Un rechazo deja esa
  salida disponible; cancelar no muestra error ni cierra la vista previa.
- Una notificación dentro del panel confirma compartir o iniciar descarga.
  No tapa botones. Los avisos de guardado anteriores también se acomodan sin
  superponerse. Cerrar restaura el foco y libera las direcciones temporales.

## Privacidad

La exportación no tiene endpoint, no consulta a Gemini, no registra eventos y no
escribe imágenes en el servidor ni en el almacenamiento persistente del navegador.
Solo lee esa entrada del diario. Las fotos del escáner tampoco forman parte del
PNG: se usan las imágenes equivalentes del mazo que ya tiene la app.

Preparar la vista previa no comparte nada. Descargar crea el archivo en el
dispositivo. Solo «Compartir» entrega el PNG a la aplicación que elija la persona.
No se exportan el resto del Historial, el ID, el modelo ni otros párrafos de IA.
El test offline compara el almacenamiento antes y después y observa cero
peticiones que envíen datos durante preparación y descarga.

## Evidencia visual real

Los archivos de la tabla son PNG descargados desde el botón de la app, no dibujos
recreados ni capturas del HTML de la lectura. Se abrieron para revisar el resultado.
Se adjuntan en la galería y en el paquete de ejemplos de la entrega. Todos miden
**1080×1350**; son lecturas de demostración con cartas reales del dataset.

| Archivo                   | Tirada                     | Pregunta | Invertidas | IA          | Peso en bytes |
| ------------------------- | -------------------------- | -------- | ---------: | ----------- | ------------: |
| `ejemplo-dia.png`         | Una carta                  | Sí       |          0 | No          |     1 758 753 |
| `ejemplo-tres_cartas.png` | Pasado · Presente · Futuro | Sí       |          1 | Gemini real |     1 963 417 |
| `ejemplo-cruz_celta.png`  | Cruz Celta, 10 cartas      | Sí       |          1 | No          |     2 063 454 |
| `ejemplo-libre.png`       | Tirada libre, 5 cartas     | No       |          1 | No          |     2 025 285 |
| `ejemplo-escaneo.png`     | Carta escaneada            | No       |          0 | No          |     1 855 996 |

Se comprobó que los nombres y posiciones no se cortan, que el arte queda completo
y que cada imagen está al derecho o invertida según la lectura. Sin pregunta no
aparece su etiqueta. Sin IA no hay etiqueta ni separador de cierre. Las imágenes
de una y cinco cartas aprovechan ese espacio para las cartas.

Para las tres cartas se obtuvo **una respuesta real**, HTTP **200**, de
`gemini-3.5-flash-lite`, para una pregunta de demostración sobre un proyecto
creativo. Se guardó como respuesta de esa lectura y se exportó sin volver a llamar
al servicio. El cierre compartido tiene **195 caracteres**, con elipsis. La
respuesta completa y los archivos de entrada de esa consulta no se publican.

Las pruebas automatizadas usan además respuestas controladas para comprobar
errores, elección de enfoques, ausencia de primeros párrafos y límite de texto.
No se presentan esas simulaciones como respuestas reales de Gemini. También
generan una Cruz Celta con pregunta de 300 caracteres y cierre largo, y las diez
cantidades posibles de la tirada libre, incluida una palabra de 300 caracteres.

## Validaciones

| Comprobación                                     | Resultado                                                                                                                                           |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                                       | **91/91 correctas**.                                                                                                                                |
| Suite completa de navegador                      | **81 correctas y 1 omitida**.                                                                                                                       |
| Repetición de compartir                          | **13/13 correctas** tras los ajustes de guardado y avisos.                                                                                          |
| PNG y modo sin conexión tras la carga de fuentes | **6/6 correctas**.                                                                                                                                  |
| Último build y regresión puntual                 | Correcto; **14/14** (13 de compartir y una regresión digital de 1/3/10 cartas).                                                                     |
| Móvil                                            | 360 y 430 px, contraste AA automático, foco, controles de al menos 44 px, sin scroll horizontal.                                                    |
| Descarga                                         | PNG real en escritorio y móvil; se decodifica y se comparan píxeles con los originales, también invertidos.                                         |
| Texto                                            | Se observan las llamadas reales del Canvas: todos los textos quedan dentro del lienzo y están todos los nombres, posiciones y la pregunta completa. |
| No compartir borradores                          | Correcto antes de completar, durante revelado parcial, al borrar la entrada y al simular almacenamiento lleno.                                      |
| Fallos                                           | Rechazo de compartir, cancelación e imagen que no carga conservan una salida útil; no se descarga una imagen vacía.                                 |
| Manual                                           | Función y privacidad explicadas con lenguaje sencillo, sin términos de la lista prohibida.                                                          |
| Lint, formato e integridad                       | Correctos; `cartas.json` conserva su SHA-256 original y no se añaden dependencias.                                                                  |

La prueba opcional omitida es el reconocimiento de cámara con Gemini real de una
entrega anterior: requiere fotografía y variables explícitas. Es independiente
de exportar una lectura.

Web Share se comprobó con una API controlada que recibe el **archivo PNG real**,
su tipo y tamaño; se probaron cancelación, resolución y rechazo. La descarga sí
se ejecutó en Chromium. Los tamaños móviles son viewports de navegador: **no se
afirma envío real a WhatsApp/Instagram ni prueba en hardware Android/iOS**. Las
aplicaciones ofrecidas por el menú dependen del dispositivo y de lo instalado.

## Cómo probar

```bash
npm install
npm run dev
```

Abre `http://localhost:3000/tiradas`, completa una lectura y pulsa «Compartir
lectura». También puedes abrirla en Historial. Revisa la imagen, descarga o
comparte. Cierra sin compartir y comprueba que puedes seguir consultándola.
Para incluir un cierre basta una respuesta de IA guardada; no hace falta IA para
exportar las cartas.

En el móvil usa `https://totuapp.netlify.app`. Prueba el menú de compartir con una
aplicación instalada y, si no se ofrece, descarga la imagen y ábrela desde tu
galería. La preparación funciona sin conexión después de la primera carga.

```bash
npm test
npm run build
npm run test:e2e
npm run test:e2e -- compartir.spec.ts
npm run lint
npm run format:check
npm run audit:security
```

Para conservar los cinco PNG de estrés de las pruebas, define
`EVIDENCIA_COMPARTIR_DIR=/ruta/de/evidencia` al ejecutar `compartir.spec.ts`.
Las capturas, trazas y descargas se guardan como evidencia de prueba, no por la app.
`cartas.json`, las 78 imágenes y la firma del pie siguen intactos.
