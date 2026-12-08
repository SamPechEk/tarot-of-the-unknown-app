# Compatibilidad móvil — Tarot of the Unknown

Fecha: 8 de diciembre de 2026. Base: `adfa51689c532cb5131c59b70ca79e43b2b37c97`.
Metodología Impeccable: contexto de sesión, **adapt → harden → audit → polish**.

## Alcance y cambios

La identidad visual, las partículas, el 3D, los textos de la interfaz y los flujos
existentes se conservan. No se modificaron tiradas, reconocimiento, IA, historial,
rutas ni endpoints. Los 165 archivos protegidos (assets existentes, skill y
dataset) son idénticos byte por byte: [integridad](docs/movil/integridad.json).
Solo se añadieron imágenes nuevas en `public/splash/`, derivadas de la portada
existente, sin regenerar las ilustraciones ni los iconos.

### iPhone / Safari

- `viewport-fit=cover` conservado; áreas seguras laterales en contenido,
  cabecera, navegación y diálogos, incluyendo insets asimétricos en horizontal.
- `dvh` conserva su función y recibe fallback `vh` en contenido, diálogos,
  visor de imágenes y vista previa para compartir.
- Campos con letra de al menos 16 px, ajuste de texto controlado, desplazamiento
  vertical natural y prefijos WebKit en las caras del volteo 3D.
- La revisión visual encontró que WebKit WPE mostraba el frente antes de
  revelar. Se sincroniza la visibilidad de las caras en la pausa central del
  giro; en movimiento reducido cambia de inmediato. El 3D se conserva y no
  se cambia ningún estado de lectura. Se comprueba reverso antes / frente después.
- Etiquetas de instalación iOS, título, icono de inicio existente y barra de estado
  translúcida. 24 splash (12 combinaciones de pantalla/densidad, vertical y
  horizontal). Se solicita el correspondiente al dispositivo, nunca los 24.
- Cámara: `playsInline`, permiso tras «Activar cámara» y respaldo «Subir foto»
  ya existían y se preservan. No se añade `capture` al selector de archivos:
  así continúa siendo posible elegir de la galería. Safari puede ofrecer también
  tomar una foto desde su selector. Vibración ya protegida como API opcional.
- No se aplica desenfoque de fondo: no hay un `backdrop-filter` que necesite
  duplicarse con prefijo. No se añaden efectos costosos para cumplir una casilla.

### Android / Chrome

- Manifiesto con identificador estable `/`, apertura `standalone`, nombre,
  colores, alcance e iconos. El icono 192 existente se declara `any maskable` y
  se conserva el maskable 512 existente; ningún PNG anterior cambia.
- Márgenes laterales y espacio sobre la barra de gestos; no hay gestos de la app
  que secuestren el borde de retroceso. El documento conserva el overscroll
  nativo; la contención se limita a los diálogos.
- Verificación en 360 px / DPR 2, 390 y 430 px / DPR 3, además de cambios a
  320, 430 y 780 px para comprobar reflujo al girar o cambiar de tamaño.

### Ambos: instalación ligera y mazo completo sin conexión

Se reemplaza el precache indiscriminado por un shell esencial: HTML, JS/CSS,
fuentes, datos, Worker, iconos, portada y reverso. **Cero cartas y cero splash en
el precache.** La elección de Samuel fue descargar el mazo completo en reposo.

`offlineDeck.ts` inicia una descarga secuencial después de un período ocioso
(`requestIdleCallback`, con alternativa temporizada para Safari). Entre imágenes
cede tiempo a la interfaz. No descarga de nuevo las imágenes ya guardadas.
Las animaciones de pseudoelementos (halo y destellos) también se pausan cuando
la pestaña está oculta, además del canvas y las animaciones de elementos.
La descarga se interrumpe al ocultar la app, salir o perder conexión, y se retoma
al volver. Fallos de red, permisos o espacio no bloquean las lecturas.

- `totu-cartas-v1`: `CacheFirst`, máximo 78 imágenes, solo respuestas correctas.
  Se conserva el mazo descargado sin vencimiento temporal; no se expulsa una
  carta necesaria solo por su edad. Workbox limita el número de entradas.
- `totu-extras-v1`: bajo demanda, máximo 16 entradas y 90 días.
- `totu-splash-v1`: bajo demanda, máximo 2 entradas y 90 días.
- Workbox limpia revisiones anteriores del shell. Antes de la activación se
  rescatan las cartas del precache viejo a la caché del mazo; prueba de migración
  con una respuesta real guardada y posterior retirada del registro viejo.
- `/api` nunca se almacena en estas cachés.

Para el primer modo avión completo hace falta dejar terminar la descarga con la
app abierta y conexión. Antes de eso, los textos y funciones están disponibles,
pero una imagen aún no descargada necesita red. Los extras necesitan haberse
consultado antes. Las dos funciones de IA requieren internet; el resto sigue
funcionando con el mazo descargado.

Los «50 MB de iOS» no son una cuota fija universal: cambian según versión,
almacenamiento y modo de instalación. Mantenerse muy por debajo reduce presión,
pero ninguna web puede impedir que iOS elimine datos por falta de espacio,
inactividad o una decisión de la persona. No se promete conservación permanente.

## Mediciones

Comparación reproducible: [antes](docs/movil/bundle-antes.json),
[después](docs/movil/bundle-despues.json), `node scripts/medir-movil.mjs`.
Gzip nivel 9 en ambos lados; JS y CSS incluyen el Worker y el service worker.

| Medida | Antes | Después |
|---|---:|---:|
| JS + CSS, sin comprimir | 1.706.940 bytes | 1.705.667 bytes |
| JS + CSS, gzip | 360.035 bytes | 358.152 bytes |
| Entradas del precache | 109 | 20 |
| Precache | 8.269,68 KiB | 2.855,55 KiB |
| Cartas precargadas al instalar | 78 | 0 |

El precache disminuye aproximadamente **65,5 %**. No se añade un motor de
animación ni WebGL. Workbox ya formaba parte del proyecto; sus módulos usados
ahora explícitamente se declaran como dependencias de construcción.

La medición de cadencia RAF y almacenamiento se registra en
[rendimiento antes](docs/movil/rendimiento-antes.json) y
[rendimiento después](docs/movil/rendimiento-despues.json).
El antes procede de la pasada de efectos, con el mismo host, 430×900, DPR 2 y
CPU ralentizada 4 veces. El antes usó el servidor de desarrollo y el después
usa producción: la cadencia anterior es una referencia, no una comparación
controlada de velocidad entre builds. El después añade DPR 3. Es una prueba de laboratorio:
**no equivale a certificar 60 fps ni consumo de batería en un Android físico**.

### Cadencia y espacio tras terminar la descarga

| DPR | Efectos activos | Movimiento reducido | P95 con efectos |
|---|---:|---:|---:|
| 2 | 60,00 fps | 60,00 fps | 16,8 ms |
| 3 | 60,00 fps | 60,00 fps | 16,7 ms |

120 intervalos RAF por muestra, 430×900 y CPU 4×. Se exige comprobar las 78
entradas antes y después de medir. El canvas sigue limitado a 430 px físicos
para no triplicar su trabajo con DPR 3. Esto mide cadencia, no una certificación
física de GPU o batería.

Con Inicio y las 78 cartas: 4.630.499 bytes de imágenes + 2.924.646 bytes de
shell = **7.555.145 bytes de contenido**. Chromium estima **8.967.376 bytes** de
uso del origen, unos 9 MB incluyendo metadatos. No incluye extras ni splash no
consultados; su almacenamiento está limitado por las reglas anteriores. La
cuota que informa este host no representa la cuota de un iPhone.

La [primera muestra durante la descarga](docs/movil/rendimiento-durante-descarga.json)
registró 49,32–51,07 fps con efectos y CPU 4×, mientras solo había 31–35 cartas
guardadas. Se conserva como evidencia de carga inicial; no se utiliza como
medición en reposo. Los 60 fps constantes durante la descarga y en un Android
físico siguen pendientes de verificación.

## Resultado de la ejecución de entrega

- Build: **pasa**, integridad 78/78, TypeScript y service worker.
- `npm run dev`: frontend 3000 y proxy 3001 activos, HTTP 200.
- Unitarias: **99/99**, en 12 archivos.
- E2E existentes: **97 aprobadas, 1 omitida** (Gemini real sin credenciales).
- Matriz móvil: **39 aprobadas, 3 omitidas** (cámara simulada en WebKit WPE).
- Lint, formato de los archivos nuevos, auditoría de secretos y detector: pasan.
- Integridad: **165 archivos protegidos sin cambios**, incluidas las imágenes
  existentes, la skill y `cartas.json`.

Evidencia: [build](docs/movil/build.txt), [unitarias](docs/movil/unitarias.txt),
[regresión](docs/movil/regresion.txt), [móviles](docs/movil/moviles.txt),
[resumen estructurado](docs/movil/validaciones.json).

## Matriz de verificación

**Automatizado** significa Playwright en Linux, con Chromium o WebKit WPE,
viewport móvil y entrada táctil sintetizada. No significa Safari en un iPhone.

| Comprobación | Chromium emulado | WebKit emulado | iPhone Safari/PWA física | Android Chrome/PWA física |
|---|---|---|---|---|
| Navegación, 360/390/430 px, sin scroll horizontal | Pasa | Pasa | Pendiente | Pendiente |
| Objetivos ≥44 px y campos ≥16 px | Pasa | Pasa | Zoom/teclado pendiente | Teclado pendiente |
| Áreas seguras y `dvh` | CSS + reflujo pasan | CSS + reflujo pasan | Notch/Dynamic Island/teclado pendientes | Barra de gestos pendiente |
| Manifiesto, iconos, etiquetas, splash | Pasa | Pasa | Instalación y arranque pendientes | Aviso de instalación y arranque pendientes |
| Mazo completo fuera del precache y modo avión | Pasa | Pasa | Relanzamiento instalado pendiente | Relanzamiento instalado pendiente |
| Migración de cartas ya descargadas | Pasa | Pasa | Pendiente | Pendiente |
| Pausa/reanudación al ocultar la app | Pasa | Pasa | Batería real pendiente | Batería real pendiente |
| Escáner local con foto / sin red | Pasa | Pasa | Cámara/galería físicas pendientes | Cámara/galería físicas pendientes |
| Permiso explícito y denegación con alternativas | Pasa, simulado | Pasa, simulado | Permisos del sistema pendientes | Permisos del sistema pendientes |
| Captura de vídeo controlado → reconocimiento | Pasa | Limitación del host, pendiente | Pendiente | Pendiente |
| Reducción de movimiento | Pasa: efectos apagados | Pasa: efectos apagados | Preferencia del sistema pendiente | Preferencia del sistema pendiente |
| Contraste y accesibilidad automática | Pasa, axe | Pasa, axe | VoiceOver pendiente | TalkBack pendiente |

La prueba de cámara mediante `canvas.captureStream` bloqueó WebKit WPE en este
host. Se registra y se omite explícitamente allí; no se cambia la cámara de la
app ni se cuenta como una prueba aprobada de Safari. Sí se verifica en WebKit
la decodificación de fotos, el Worker, la identificación local y la salida
amable al denegar permisos. Ninguna de esas pruebas reemplaza una cámara física.

## Pruebas actualizadas

Las pruebas de PWA y Manual esperan ahora la descarga completa del mazo fuera
del precache antes de simular modo avión. La prueba de recursos conserva los
hashes y dimensiones de todos los iconos y exige que reverso, portada e iconos
sigan en el shell; los extras deben quedar fuera y funcionar offline después de
consultarlos. No se elimina la comprobación de ninguna imagen original.

Durante la revisión se detectó una expectativa antigua de precarga total y una
instalación interrumpida al reconstruir el build mientras otra suite lo usaba.
La ejecución de entrega usa un build terminado, sin reconstrucciones durante las
pruebas. Un cierre rápido de contexto de caché de WebKit en la prueba de
navegación se registró y su repetición pasó; el recorrido móvil final usa los
enlaces de la app, como una persona, además de las recargas de las pruebas PWA.

## Cómo repetir las pruebas

```bash
npm install
npm run build
npm run dev                 # frontend 3000 + proxy 3001
npm test
npm run test:e2e
npx playwright install --with-deps webkit
npx playwright test --config playwright.mobile.config.ts
node scripts/medir-movil.mjs
# Con un servidor de producción activo (4173 por defecto):
node scripts/medir-rendimiento-movil.mjs
npm run audit:security
```

Las pruebas PWA usan el build servido en producción, no el servidor de desarrollo.
En este entorno WebKit y sus bibliotecas de sistema se descargaron a `/tmp` sin
modificar el proyecto ni instalar paquetes globales. No hace falta reproducir
esa disposición si se usa la instalación normal de Playwright.

### Prueba física pendiente

1. Desde Safari en iPhone y Chrome en Android, abrir el despliegue HTTPS.
2. Agregar a la pantalla de inicio/instalar. Abrir desde el icono y comprobar
   pantalla completa, splash, barras y áreas seguras, en ambas orientaciones.
3. Dejar la app abierta con red hasta terminar las 78 descargas. Activar modo
   avión, cerrar y reabrir desde el icono; probar Inicio, Guía, tiradas, Historial
   y selección de una foto en el escáner local.
4. Recuperar la red. Activar la cámara, capturar y confirmar una carta, probar
   permiso denegado y la alternativa de galería. Comprobar enfoque de campos sin
   zoom, navegación por gestos y compartir/descargar.
5. Activar «Reducir movimiento» en el sistema; revisar ausencia de partículas,
   halo y giros animados. Pasar a segundo plano y medir consumo con las
   herramientas del teléfono; comprobar VoiceOver/TalkBack.

## Auditoría Impeccable

| Dimensión | Puntaje / 4 | Evidencia y límite |
|---|---:|---|
| Accesibilidad | 3 | Axe, foco, tacto y movimiento; lector de pantalla físico pendiente |
| Rendimiento | 3 | Precache reducido, cachés acotadas y pausa; GPU y batería físicas pendientes |
| Tematización | 4 | Tokens, imágenes, serif y efectos anteriores conservados |
| Responsive | 3 | Chromium y WebKit, densidades, cambio de ancho; gestos/notch físicos pendientes |
| Integridad | 4 | Detector sin hallazgos y 165 archivos protegidos intactos |
| **Total** | **17/20** | **Bueno; quedan comprobaciones de hardware** |

Integridad: **pasa**. No hay hallazgos P0/P1/P2/P3 pendientes confirmados en el
código revisado. Las limitaciones de hardware son huecos de verificación,
no defectos inventados. Se corrigieron la ausencia de metadatos/splash iOS,
la descarga indiscriminada del mazo al instalar, la pérdida potencial del antiguo
precache durante la migración y los insets laterales incompletos. La pasada
**polish** conserva los marcos, el 3D y la composición anteriores.

Capturas: [Chrome 360](docs/movil/chromium-360-inicio.png),
[Chrome 430](docs/movil/chromium-430-inicio.png),
[WebKit 360](docs/movil/webkit-360-inicio.png),
[WebKit 430](docs/movil/webkit-430-inicio.png).

Respaldo visual de las caras: [antes en WebKit](docs/movil/webkit-antes-reverso.png)
y [después](docs/movil/webkit-430-inicio.png).

Auditoría guardada por la skill: [17/20](.impeccable/audit/2026-12-08T23-37-25Z__project.md).
