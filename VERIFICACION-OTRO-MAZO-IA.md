# Identificar cartas de otro mazo con IA

Base: `main` en `d6debc7`. `npm install` y build inicial correctos antes de editar.

## Implementación

- Tercer modo del identificador compartido: cámara y galería, JPEG máximo 1024 px,
  calidad 0,8, original máximo 20 MB, privacidad visible, cancelación y foco.
- `/api/identificar` en Express y Netlify: cuerpo máximo 2 MB, JPEG base64 estricto,
  respuesta JSON estructurada y misma cadena de modelos, presupuesto y errores
  controlados. Un rechazo de entrada de imagen permite pasar al siguiente modelo.
- Coincidencia determinista de nombres españoles/ingleses, aliases, palos y rangos
  con el dataset; Espadas equivale a Hachas. La confianza mínima es 75/100,
  orientativa y sin calibración empírica. Si no hay coincidencia segura no se elige.
- Equivalente visible, confirmación y orientación corregible; invertidas apagadas
  fuerzan derecho. Duplicados bloqueados, reasignación propia permitida y metadato
  opcional por carta. El Historial conserva las lecturas antiguas y muestra la
  insignia «Otro mazo · IA» en las nuevas que correspondan.
- Las imágenes no se escriben ni cachean en el proxy o el almacenamiento del
  cliente. La caché de interpretaciones de texto se conserva separada.

## Validación técnica

El build y las 80 pruebas Vitest pasan. Las siete pruebas nuevas de Playwright
pasan en 360/430 px: equivalencia, compresión real de una imagen grande, corrección
de orientación, derecho forzado, duplicados y reasignación propia, mezcla con
selección manual, reapertura y procedencia, incertidumbre, cuota simulada, red,
offline, cancelación y descarte de respuestas tardías, máximo de 20 MB y cámara
con permiso explícito y vista previa antes de enviar. Incluyen revisión AA con
axe y comprobaciones de ancho y almacenamiento sin fotos ni claves.

La suite general termina con **61 pruebas de navegador correctas y una omitida**:
el caso remoto de cámara requiere sus variables y se ejecuta por separado, con
**1/1 correcto contra el proveedor real**. Las siete
pruebas nuevas se repitieron contra Netlify con **7/7 correctas**, en 360/430 px.
La API de esas pruebas de interfaz está simulada; la medición siguiente sí usa el
proveedor real. Lint, formato, auditoría de secretos e integridad también pasan.
El SHA-256 de `cartas.json` sigue siendo
`82615bd4d9abab2c9132d61245d3b5864e586a5b5a1da149bc6c64e98848beb8`.

Las pruebas de transporte con proveedor simulado no demuestran por sí solas que
un modelo remoto acepte imágenes. Se distinguirán de las peticiones reales.

## Muestras disponibles y medición

`Desktop.zip` contiene tres imágenes del Kitten Tarot: dos láminas de varias cartas
y una fotografía sobre una mesa con cartas superpuestas. No aporta diez fotos
individuales de celular con diferentes condiciones. Del Tarot of the Unknown
se dispone de los originales digitales del ZIP anterior, sin fotos de celular.

Se prepararon diez recortes etiquetados del Kitten Tarot y diez muestras del mazo
propio. En cada grupo siete conservan su imagen y tres reciben giro, inversión y
poca luz sintéticos. Los originales, recortes, manifiestos y respuestas se mantienen fuera
del repositorio; aquí se publicarán únicamente las métricas resumidas. Este banco
no sustituye la medición pedida con diez fotografías reales por mazo.

Se hizo **una solicitud por muestra, sin repetir para mejorar el resultado**, al
endpoint publicado del commit `7348442`. Un error o una carta no identificada
contaría como fallo. Las veinte peticiones devolvieron HTTP 200:

| Banco disponible     | Top-1 | Orientación correcta | Composición                                                       |
| -------------------- | ----- | -------------------- | ----------------------------------------------------------------- |
| Kitten Tarot         | 10/10 | 10/10                | 7 recortes frontales, 1 invertida, 1 giro de 12°, 1 oscurecida    |
| Tarot of the Unknown | 10/10 | 10/10                | 7 originales digitales, 1 invertida, 1 giro de −12°, 1 oscurecida |

Los giros, inversiones y cambios de luz son sintéticos. No hubo fallos de identidad
u orientación en este banco pequeño. Las diez cartas del Kitten proceden de una
sola lámina con títulos legibles: **esto no demuestra un 100 % de acierto con el
mazo físico en condiciones reales**. Queda pendiente ese banco de fotos de celular.

Los JPEG enviados pesaron entre **21 753 y 61 691 bytes**, sin contar el envoltorio
base64/JSON. Se observaron 17 respuestas de `gemini-3.5-flash-lite` y tres de
`gemini-3.1-flash-lite`. La orientación invertida se probó en ambos mazos.

## Compatibilidad de imagen y respaldo

Las fichas oficiales de Google declaran entrada de imagen y salida estructurada
para los tres modelos de la cadena:

| Modelo                                                                                 | Compatibilidad documentada | Uso real observado en el banco                                                  |
| -------------------------------------------------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------- |
| [gemini-3.5-flash-lite](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite) | Imagen y JSON estructurado | 17 respuestas con imagen                                                        |
| [gemini-3.1-flash-lite](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite) | Imagen y JSON estructurado | 3 respuestas con imagen                                                         |
| [gemini-3.6-flash](https://aistudio.google.com/docs/models/gemini-3.6-flash)           | Imagen y JSON estructurado | No fue necesario llegar al tercero; no se afirma una llamada real a este modelo |

Las pruebas del transporte ejercitan los tres modelos con `inlineData` y el salto
en orden tras rechazos de imagen, cuota, timeout y respuesta vacía. Esto es
independiente de la compatibilidad documentada y de las dos versiones observadas
en solicitudes reales. Las credenciales inválidas no se reintentan ni se exponen.

## Controles negativos

Cuota del proveedor, sin conexión y red fallida están cubiertos en pruebas
simuladas, con salida local/manual y sin carga infinita. Al iniciar el control real
sin carta, el propio proxy devolvió **HTTP 429** tras veinte consultas: el banco
se detuvo. Se esperó a que venciera la ventana del límite y se hicieron los
controles reales siguientes, sin eludirlo:

| Control                                      | Respuesta del endpoint    | Resultado esperado |
| -------------------------------------------- | ------------------------- | ------------------ |
| Fondo vacío, sin carta                       | HTTP 200, no identificada | Correcto           |
| Carta sintéticamente muy borrosa             | HTTP 200, no identificada | Correcto           |
| Foto recibida con varias cartas superpuestas | HTTP 200, no identificada | Correcto           |

Los tres controles devolvieron «no identificada», sin proponer una carta. En la
interfaz esa respuesta ofrece repetir, usar foto local o seleccionar manualmente.
Las pruebas también incluyen un JSON de respuesta inválido: se muestra el aviso
genérico y nunca su contenido privado. El aviso de la cámara se adapta al método;
el modo IA no conserva el texto que promete análisis exclusivamente local.

## Cómo probar

### Corrección del recorte de cámara

Se confirmó la causa del fallo de cámara: `CamaraScanner` entrega una foto ya
recortada de 720×1260 y la región **normalizada** `{ x: 0, y: 0, ancho: 1, alto: 1 }`.
El worker local la convierte a píxeles, pero `prepararFotoIA` la trataba como un
recorte literal de 1×1 px. La galería no pasaba región y por eso conservaba la foto.
La prueba anterior de cámara simulaba la respuesta del proveedor y no comprobaba
las dimensiones enviadas; no demostraba reconocimiento real por esa ruta.

El cliente ahora multiplica la región por las dimensiones del bitmap. Si el
recorte es inválido, queda fuera de la imagen, mide menos de 50 px por lado o del
10 % de la imagen, utiliza la foto completa. Comprueba también el tamaño después
de reducir a 1024: si ni la imagen completa puede alcanzar 50×50, no la envía.
La prueba de región completa demuestra que el JPEG de cámara es idéntico al de
galería para la misma imagen: **585×1024 px**, no 1×1. El worker, el endpoint y el
umbral 75 no se modifican.

Diez pruebas unitarias ejecutan `prepararFotoIA` con Canvas e ImageBitmap nativos
en Chromium, decodifican su JPEG y comprueban tamaño, región y contenido. Incluyen
la región exacta de cámara, un recorte parcial, límites de 50 px y 10 %, datos
inválidos y originales demasiado pequeños. El test de cámara existente ahora
comprueba también las dimensiones y el peso del JPEG enviado, aunque simule la IA.
Esas unidades usan el mismo Chromium de las pruebas e2e (`CHROMIUM_PATH` o
`/usr/bin/chromium`), sin añadir dependencias ni simular la codificación JPEG.

La regresión con proveedor real está en `camara-gemini-real.spec.ts`. Requiere una
fotografía y el ID esperado fuera del repo. Alimenta un stream de cámara
controlado con esa fotografía, alineada dentro de la guía; pulsa Capturar y Usar
esta foto. **No intercepta ni simula `/api/identificar`**. Verifica el JPEG enviado
y exige HTTP 200, `identificada: true` y el `cartaId` esperado. No equivale a probar
hardware de cámara de un teléfono.

```bash
PLAYWRIGHT_BASE_URL=https://totuapp.netlify.app \
PRUEBA_CAMARA_REAL_FOTO=/ruta/fotografia.jpg \
PRUEBA_CAMARA_REAL_CARTA=T68_FiveOfPentacles \
npm run test:e2e -- camara-gemini-real.spec.ts
```

Sin esas variables el caso remoto se omite en la suite normal para no consumir
el proveedor ni depender de fotos privadas; se ejecuta explícitamente al validar
el despliegue. Las evidencias detalladas y las fotografías no se suben al repo.

Se ejecutó esa regresión contra el despliegue de la corrección `ca82a3a`, a 360 px,
con captura manual y una fotografía real del Kitten Tarot recibida en
`Desktop.zip`: se aisló el Cinco de Oros de la foto de cartas sobre una mesa.
No se utilizó una lámina digital para esta prueba. La cámara es un stream
controlado de Chromium; **no se ha probado el hardware de un teléfono**.

| Medición de cámara publicada  | Resultado                                                     |
| ----------------------------- | ------------------------------------------------------------- |
| Endpoint real                 | `https://totuapp.netlify.app/api/identificar`                 |
| JPEG que salió del cliente    | **585×1024 px, 80 507 bytes**                                 |
| Respuesta HTTP                | **200**                                                       |
| Identificación                | **`identificada: true`**                                      |
| Carta esperada y recibida     | **`T68_FiveOfPentacles` (Cinco de Oros)**                     |
| Orientación                   | Al derecho                                                    |
| Confianza declarada           | **95/100**                                                    |
| Modelo observado              | `gemini-3.5-flash-lite`                                       |
| Solicitudes reales / aciertos | **1 / 1**, sin repetir la solicitud para mejorar el resultado |

La interfaz mostró también la candidata equivalente del dataset antes de
confirmar. Una muestra prueba este camino de transporte y reconocimiento; no es
una estimación de precisión general ni sustituye pruebas de cámara en móviles.

La regresión completa quedó en **80/80 unitarias**, **61 e2e generales correctas**
y el caso remoto omitido en esa ejecución, después **1/1 e2e remoto correcto**
ejecutado expresamente. Pasan build, lint, formato y auditoría de secretos.
Las pruebas generales incluyen cámara local, galería, tiradas físicas y digitales,
duplicados, orientación, Historial y viewports de 360/430 px.

### Prueba manual

`npm install && npm run dev`; abre `http://localhost:3000/escanear` y selecciona
«Otro mazo (IA)». Para usar Gemini localmente configura la clave solo en el `.env`
del servidor. En móvil abre `https://totuapp.netlify.app/escanear`. Repite desde una
tirada física y reabre la lectura en Historial. Prueba también cambiar de modo,
cancelar, elegir una carta usada y apagar las invertidas.

```bash
npm test
npm run build
npm run test:e2e
npm run lint
npm run format:check
npm run audit:security
```
