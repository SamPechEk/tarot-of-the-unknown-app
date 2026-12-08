# Tarot of the Unknown

PWA personal en español del mazo de Chris Smith / Quarter Press, inspirado en
_Over the Garden Wall_. Guía de 78 cartas, carta diaria, tiradas, identificación
local por foto, interpretación offline, Gemini opcional y diario de lecturas.

## Instalación

Requisitos: Node.js 24 o superior y npm. Para las pruebas de navegador, Chromium
o Chrome instalado; define `CHROMIUM_PATH` si su ejecutable no está en
`/usr/bin/chromium`.

```bash
npm install
npm run preparar-datos
cp .env.example .env
npm run dev
```

El scaffold original se conserva. Las 78 imágenes del ZIP proporcionado por el
usuario se incluyen y versionan en `public/cartas/`; un clon ya contiene todos
los recursos del mazo y no requiere descargarlos. El JSON del ZIP coincide con
el del repositorio. `npm run download-images` queda como utilidad opcional para
recuperar imágenes faltantes desde el CDN público de Elvi Tarot. También puedes
restaurarlas copiando los JPG de `cartas-web/` del ZIP a `public/cartas/`.

En entornos Node 24 que necesitan usar un proxy HTTP del sistema:

```bash
NODE_USE_ENV_PROXY=1 npm run download-images
```

`npm run dev` inicia Vite en el puerto **3000** y Express en el **3001**.
Vite reenvía `/api` al proxy. En el equipo donde corren los procesos puedes
abrir `http://localhost:3000`. Para acceder a un entorno Cloud desde otro equipo,
usa su conexión de vista previa o túnel autorizado.

## Gemini y variables de entorno

La aplicación funciona sin clave. Para habilitar IA, configura únicamente en el
servidor el archivo `.env` copiado desde `.env.example`:

| Variable            | Uso                                                                   |
| ------------------- | --------------------------------------------------------------------- |
| `GEMINI_API_KEY`    | Clave de Google AI Studio; solo servidor                              |
| `PORT`              | Puerto Express; 3001 por defecto; el proveedor puede establecerlo     |
| `CORS_ORIGIN`       | Orígenes del frontend separados por coma, cuando se despliega aparte  |
| `GEMINI_MODELS`     | Modelos separados por coma, en orden de respaldo                      |
| `VITE_API_BASE_URL` | Opcional: URL pública del proxy cuando frontend y API están separados |

**Nunca subas `.env` al repositorio.** `.env` y `.env.*` están ignorados salvo
`.env.example`. La clave no tiene prefijo `VITE_`, no se solicita en la interfaz,
no viaja al navegador y no se guarda en localStorage. `VITE_API_BASE_URL` es una
URL pública de servicio y nunca debe contener claves.

Orden predeterminado de respaldo:
`gemini-3.5-flash-lite → gemini-3.1-flash-lite → gemini-3.6-flash`. En Express cada intento tiene
un límite de 20 segundos. Errores de cuota, red, timeout o disponibilidad pasan
al siguiente modelo. Una credencial rechazada detiene los intentos. Si todos
fallan, la lectura de la guía permanece visible.

La IA se consulta solo al pulsar el botón correspondiente. Se envían pregunta,
tipo, enfoque, nombres, orientaciones y posiciones. El servidor recupera los
significados originales; el cliente no puede suministrar significados alternos.
La respuesta aparece identificada como generada por IA. Existe caché de 24 horas
en cliente y servidor; el servidor mantiene hasta 200 entradas con expulsión LRU
y agrupa consultas simultáneas idénticas. El endpoint limita 20 solicitudes por
dirección de conexión cada 10 minutos para contener consumo accidental.

### API

- `GET /api/health`: `{ "status": "ok", "aiConfigured": false }`; nunca expone claves.
- `POST /api/interpretar`: JSON de hasta 16 KB con `tipoTirada`, `modo`,
  `pregunta` opcional de hasta 300 caracteres y `cartas` con `nombre`,
  `orientacion` y `posicion`. Valida cartas reales, cantidad, ausencia de
  duplicados, posiciones exactas, orientaciones y campos permitidos.
- Respuesta correcta: `texto`, `modelo`, `cached`. Errores controlados en español:
  400 por entrada inválida, 429 por límite y 503 por IA no disponible.

## Uso

- **Inicio:** carta determinística por fecha local, siempre al derecho. Se
  revela una vez al día y cambia al cruzar la medianoche, incluso sin recargar.
- **Tiradas:** Carta del día (1), Pasado · Presente · Futuro (3), Cruz Celta (10)
  y **Tirada libre** (de 1 a 10 cartas, una por una), en modo digital o físico.
  Fisher–Yates sin repeticiones, invertidas
  opcionales con probabilidad de 30 %, revelado individual o completo. La Cruz
  Celta incluye mapa de posiciones y lista de cartas. El guardado ocurre una
  sola vez al revelar toda una tirada fija; la libre se guarda al terminar.
- **Escanear:** cámara trasera bajo permiso explícito o archivo de hasta 20 MB.
  Encuadre con esquinas, captura automática opcional al mantener la carta estable,
  foto previa y reintento. El Worker compara giro, luz, perspectiva y detalle por
  bandas; muestra tres candidatas cuando el parecido es suficiente. Siempre se
  confirma carta y orientación. La selección manual sigue disponible.
- **Guía:** búsqueda sin distinción de acentos o mayúsculas; filtros por palo,
  fichas con ambos significados y giro visual.
- **Historial:** diario local, reapertura completa, respuestas IA asociadas y
  eliminación individual o total con confirmación accesible.
- **Aprende:** seis secciones introductorias, incluida la tirada libre;
  seis tarjetas de referencia del mazo físico con visor a pantalla completa;
  acceso en la cabecera junto al tema. **Créditos**, desde Aprende y el pie de todas
  las pantallas, reconoce el mazo, sus fuentes, la tradición y la autoría.

Los modos offline Clásica, Sombra, Consejo y Lectura libre reutilizan los textos literales del
JSON. Las preguntas reflexivas se construyen a partir de esas palabras clave,
la posición y el ámbito del palo. La lectura conjunta cuenta elementos,
Mayores/Menores e invertidas y muestra el recorrido de palabras clave.

## Enfoques e interpretación por IA

El panel ofrece **Clásica**, **Sombra**, **Consejo** y **Lectura libre** tanto en
las pestañas offline como en el selector de IA. Bajo cada control aparece una
descripción del enfoque elegido; ambos leen el mismo registro de descripciones.

- **Clásica:** la lectura tradicional, cada carta en su posición y el conjunto.
- **Sombra:** una invitación cuidadosa a mirar lo evitado o incómodo, sin juicio.
- **Consejo:** posibilidades prácticas y pequeñas para hoy o esta semana.
- **Lectura libre:** deja que las cartas y la pregunta guíen lo que más resuene,
  sin forzar una lente. Offline muestra palabras clave, significado por orientación
  y una pregunta abierta por carta. Está disponible en todos los tipos de tirada.

Cuando existe una pregunta, el panel muestra **Tu pregunta: …**, también al
reabrir desde Historial. Sin pregunta muestra **Lectura abierta**. La IA recibe
la pregunta como eje: la retoma al abrir, conecta las cartas con ella y la responde
al cerrar. Sin pregunta concreta lee el momento sin inventar una consulta.

La instrucción del servidor pide una voz cálida en segunda persona, párrafos
cortos y un relato conectado de hasta 450 palabras. Define los cuatro enfoques,
pide una o dos conexiones entre cartas cuando hay varias y un cierre reflexivo.
Usa solo significados y palabras clave del JSON, sin copiar una lista genérica,
inventar definiciones, dar órdenes ni afirmar predicciones categóricas. En una
tirada libre conserva la secuencia de Carta 1 hasta la última.

Los significados de las orientaciones elegidas también se incluyen como fuentes
verificadas en la instrucción del servidor. Se pide conservar los nombres de las
cartas, no atribuir hechos personales y expresar el futuro como una posibilidad.
Consejo solicita dos acciones pequeñas y observables, planteadas como opciones.

La respuesta sigue marcada **Generada por IA**. La caché distingue enfoque,
pregunta, tirada, orden y orientación, y ahora incluye la versión de la instrucción
para que las consultas nuevas no recuperen textos del estilo anterior. Se conservan
las lecturas y respuestas del Historial, los modelos de respaldo y el guardado local.

Para probar: `npm install && npm run dev`, abre `/tiradas`, escribe una pregunta,
revela tres cartas y cambia las pestañas. Elige un enfoque bajo **Interpretación
por IA** y pulsa **Interpretar con IA**. Sin clave local siguen disponibles los
cuatro enfoques offline. En móvil usa `https://totuapp.netlify.app/tiradas`.
El detalle de validaciones está en [VERIFICACION-ENFOQUES-IA.md](VERIFICACION-ENFOQUES-IA.md).

## Lectura con mazo físico

1. En **Tiradas**, elige **Usar mi mazo físico**. La app recuerda este modo en
   `totu:v1:modo-tirada`; puedes volver a **Barajar en la app** al preparar otra lectura.
2. Elige 1 carta, Pasado · Presente · Futuro (3) o Cruz Celta (10), escribe tu
   pregunta opcional y decide si permitir cartas invertidas. Pulsa **Preparar mi tirada**.
3. Baraja tus cartas reales y colócalas en el orden de la tirada. Verás una ranura
   por posición y el contador de cartas identificadas.
4. Toca una ranura o **Escanear carta**. Usa **Activar cámara**, **Subir foto** o
   **Selección manual**. El permiso de cámara solo se solicita al pulsar su botón;
   cerrar el escáner detiene la cámara y el análisis en curso.
5. Confirma la carta y su orientación con **Asignar a esta posición**. Si las
   invertidas están desactivadas, la carta queda al derecho. Una carta ya usada
   en otra posición se bloquea con un único aviso; elige otra carta o foto.
6. Puedes **Volver a escanear** cualquier posición o **Quitar** una asignación.
   El contador refleja el progreso y todavía no se guarda nada en el historial.
7. Al llenar todas las posiciones, pulsa **Ver interpretación**. La app reutiliza
   la lectura offline y la IA opcional, y guarda una sola lectura con su tipo
   original y `origen: 'fisico'`. En **Historial** aparece **Mazo físico** y puedes
   reabrirla completa, incluida la pregunta y las orientaciones.

**Abandonar tirada** descarta el borrador. Si ya asignaste cartas, se pide
confirmación con un diálogo propio; también se protege la navegación dentro de
la app y el botón Atrás del navegador. Cancelar la salida conserva las posiciones.
Los borradores viven en memoria y no se guardan en el historial ni persisten al
recargar. Las lecturas antiguas sin `origen` se consideran digitales.

El escáner individual de **Escanear** mantiene su lectura de una carta y tipo
`escaneo`. Ambos flujos usan el mismo identificador, cámara y Worker. Después de
una primera carga completa, el modo físico también funciona sin conexión.

Para probar en local: `npm run dev` y abre `/tiradas`. Para el móvil, abre
`https://totuapp.netlify.app/tiradas` tras desplegar. La cámara necesita HTTPS
o localhost; la selección manual y la subida de fotos permiten probar el flujo
sin acceso a cámara. Las pruebas y sus límites están en
[VERIFICACION-MAZO-FISICO.md](VERIFICACION-MAZO-FISICO.md).

## Tirada libre

Una pregunta abierta y una secuencia sin posiciones prefijadas. Saca cartas hasta
que sientas que tienes tu respuesta; puedes parar desde la primera. Como límite
de la app, cada lectura admite **hasta 10 cartas**, sin repetir ninguna.

1. En **Tiradas**, elige **Tirada libre**, escribe tu pregunta opcional y decide
   si incluir invertidas. Elige uno de los dos modos habituales.
2. Con **Barajar en la app**, pulsa **Sacar una carta**. Se baraja el mazo una
   vez y cada pulsación posterior toma una carta del mazo restante, boca abajo.
   Tócala para revelarla y vuelve a tocar su imagen o **Ver ficha** para consultar
   sus textos completos. Las cartas se leen como **Carta 1**, **Carta 2**…
3. **Deshacer última carta** quita únicamente la última y la devuelve a la parte
   superior del mazo restante. **Terminar lectura** está disponible desde una
   carta y muestra la interpretación completa, revelando las que sigan boca abajo.
4. Con **Usar mi mazo físico**, pulsa **Preparar mi tirada** y después **Añadir
   carta**. Usa la cámara, sube una foto o selecciona manualmente; confirma carta
   y orientación. La secuencia crece solo al confirmar, sin ranuras fijas.
   Puedes reescanear cualquier carta o **Quitar última carta**; los duplicados se
   bloquean. **Ver interpretación** está disponible desde la primera carta.
5. Al llegar a diez, el botón de añadir/sacar queda deshabilitado con un aviso.
   Puedes deshacer la última o terminar. **Abandonar tirada** pide confirmación
   propia si quedan cartas, también al navegar dentro de la app; no guarda el borrador.

Revelar o identificar cartas no guarda lecturas parciales. Solo terminar guarda
el tipo `libre`, la pregunta, el orden y las orientaciones. El Historial muestra
**Tirada libre (N cartas)** y **Mazo físico** cuando corresponda, y reabre todo.

Desde la interpretación o una lectura reabierta en Historial, **Añadir otra carta**
vuelve al editor conservando la secuencia. En físico abre el identificador de la
siguiente carta; en digital permite seguir sacando del mazo restante. Al volver a
interpretar se actualiza el mismo ID y fecha original, sin otra entrada en el diario.
Las respuestas IA de la secuencia anterior se retiran cuando cambian las cartas.
Con diez cartas el botón queda deshabilitado. Cancelar la ampliación conserva la
versión guardada anteriormente.

La interpretación conjunta sigue la secuencia como una historia: palabras clave
de la primera a la última, elementos, Mayores/Menores e invertidas. Los modos
Clásica, Sombra, Consejo y Lectura libre conservan los textos del JSON. La IA opcional recibe
ese mismo orden y una indicación de leer una historia sin posiciones fijas.
En **Aprende** encontrarás cuándo usarla y cuándo cerrar la lectura.

Para probar: `npm install && npm run dev` y abre
`http://localhost:3000/tiradas`. En el móvil, abre
`https://totuapp.netlify.app/tiradas`. La selección manual permite comprobar el
flujo físico sin permiso de cámara. Tras una primera carga completa, ambos modos
y su interpretación local funcionan sin conexión. Los resultados están en
[VERIFICACION-TIRADA-LIBRE.md](VERIFICACION-TIRADA-LIBRE.md).

## Escáner: captura y reconocimiento local

1. Pulsa **Activar cámara**: no se solicita permiso antes de esa acción. Alinea la
   carta con las esquinas del marco; la guía tiene la proporción del mazo y no
   aparece en la foto. La cámara trasera se prefiere cuando está disponible.
2. **Captura automática**, activada inicialmente, espera aproximadamente un
   segundo de estabilidad, contraste y nitidez en el encuadre. Su progreso es
   visible; se puede apagar y la preferencia se recuerda. **Capturar foto** permite
   tomarla manualmente. Un destello y vibración breve, si está disponible, confirman
   la captura.
3. Revisa la foto y pulsa **Usar esta foto** o **Volver a tomar**. Una muestra
   oscura o borrosa muestra una advertencia y permite **Analizarla de todos modos**.
   Subir un archivo conserva el análisis directo y no requiere permiso de cámara.
4. Durante **Analizando tu carta…** se deshabilita el envío. Al terminar, la app
   desplaza y enfoca las candidatas; respeta movimiento reducido. **Ninguna es mi
   carta** vuelve al visor, y **Prefiero elegir mi carta** abre la selección manual.
   Si el parecido es bajo, ofrece reescanear sin dar por identificada una carta.
   Los porcentajes indican parecido visual, no probabilidades calibradas.
5. En una tirada, la confirmación nombra la carta y su posición. Con cámara activa
   el mismo diálogo continúa en la siguiente posición y conserva el stream;
   **Cerrar**, apagar la cámara, completar la tirada o salir detiene sus pistas.
   En manual, el diálogo se cierra y se enfoca la siguiente ranura pendiente.

Todo el reconocimiento corre en el Worker, sin subir fotos. Utiliza el encuadre
capturado; en archivos busca un contorno claro del papel y rectifica el cuadrilátero
si resulta fiable. Siempre compara también el recorte central como respaldo.
Prueba −15°, 0° y +15°, balance de blancos basado en los bordes, contraste y color.
Una segunda pasada refina las diez mejores mediante firmas a 144×252, dHash fino
y bandas de numeral, arte y título. Las referencias incluyen brillo, contraste y
desenfoque leves, en ambas orientaciones.

Al confirmar una carta distinta a la primera sugerencia, se guarda solo su firma
como referencia personal: hasta tres por carta en `totu:v1:scanner-personales`.
No se conserva la foto ni se envía esa referencia al servidor. El aprendizaje se
limita a ese navegador y se borra al eliminar sus datos. Confirmar sigue siendo
necesario incluso con una referencia personal.

El banco reproducible se ejecuta con `npm run benchmark:scanner`; sus resultados
están en `reports/scanner-benchmark.json`. Son variaciones **sintéticas** de las
78 imágenes aportadas (frente, ángulo, luz, giro, reflejo y desenfoque), no fotos
reales de cartas sobre una mesa. No se puede acreditar el objetivo de 90 % top-3
con fotos reales hasta disponer de un conjunto real etiquetado. El reporte de
esta entrega detalla los números y errores observados.

Resultados y límites de esta entrega: [VERIFICACION-ESCANER-Y-CREDITOS.md](VERIFICACION-ESCANER-Y-CREDITOS.md).

## Identificar cartas de otro mazo con IA

En **Escanear** y en cualquier ranura del **mazo físico**, elige **Otro mazo (IA)**.
Activa la cámara cuando quieras o sube una foto de una sola carta. La vista previa
permite repetirla antes de enviarla. La interfaz avisa: «La foto se envía a Gemini
solo para identificar la carta y no se guarda».

La imagen se reduce en el dispositivo a JPEG, lado mayor de 1024 px y calidad 0,8.
El original no puede superar 20 MB. El proxy `POST /api/identificar` recibe como
máximo 2 MB de JSON y acepta únicamente JPEG base64, sin URLs ni campos extra.
La clave, los modelos y los errores controlados son los mismos del servidor de
interpretación; cada intento lleva `inlineData`. Si un modelo rechaza imágenes,
se prueba el siguiente. Las fotos no se escriben en disco ni se cachean en la app
o el proxy. Solo se envían a Gemini para esta identificación.

El servidor exige una equivalencia entre las 78 cartas Rider-Waite-Smith y el
dataset, con nombre español o inglés, palo y rango coherentes. **Espadas/Swords**
se corresponde con **Hachas** en este mazo. Nunca se cambian los significados.
La interfaz muestra la **imagen y el nombre equivalentes de Tarot of the Unknown**
antes de aceptar. La confianza declarada por la IA es orientativa: el umbral de
75/100 es una regla de admisión, no una probabilidad de acierto calibrada.

Si la imagen es incierta, no hay coincidencia segura o faltan conexión, cuota o
servicio, puedes reintentar, usar **foto local** o **selección manual**. Se puede
cancelar el análisis y cambiar de modo; las respuestas tardías se descartan.
Las invertidas desactivadas fuerzan el derecho. Si están activadas, puedes corregir
la orientación propuesta. Las cartas usadas siguen bloqueadas, salvo en su propia
posición. Cada carta confirmada por este modo conserva `procedencia: 'otro_mazo_ia'`;
el Historial muestra **Otro mazo · IA**, también en lecturas mixtas. Las lecturas
antiguas siguen abriéndose.

Para probar en local: `npm install && npm run dev`, con la clave únicamente en el
`.env` del servidor. Abre `/escanear` o prepara una tirada física. En móvil usa
`https://totuapp.netlify.app/escanear`. Las regresiones específicas se ejecutan con
`npm run test:e2e -- otro-mazo.spec.ts`.

Para medir fotos etiquetadas con el proveedor real:

```bash
BENCHMARK_API_URL=https://totuapp.netlify.app npm run benchmark:otro-mazo -- /ruta/muestras.json /ruta/resultados.json
```

El manifiesto es un array de `{ archivo, mazo, esperada, orientacion, condicion,
origen }`; `esperada` es el ID del dataset o `null` para una imagen sin carta
identificable. Mantén las fotos, el manifiesto y las respuestas detalladas fuera
del repositorio. Los errores se cuentan; un 429 detiene el banco sin eludir el
límite de consultas. Distingue fotos de celular de originales, recortes y
transformaciones sintéticas. Los resultados se documentan en
[VERIFICACION-OTRO-MAZO-IA.md](VERIFICACION-OTRO-MAZO-IA.md).

## Reverso, tarjetas adicionales y portada de la caja

Las cartas boca abajo muestran `/images/reverso-carta.jpg`, la foto real aportada,
con el giro de siempre. Las ranuras vacías del mazo físico también la muestran.
En Inicio, la foto de la caja acompaña al abanico de cartas. Los iconos de la app
y las imágenes Open Graph/Twitter usan la portada de esa misma caja.

En **Aprende → Referencia rápida del mazo** aparecen, en orden, Arcanos Mayores
(0–X), Arcanos Mayores (XI–XXI), Copas, Hachas, Pentáculos y Bastos. El enlace al
final de Guía lleva directamente a `/aprende#referencia-rapida`. Créditos incluye
las tarjetas de agradecimiento y del artista, Chris Smith, con su sitio en
Quarter Press. Las ocho fotos conservan su texto impreso en inglés y no forman
parte de las 78 cartas que se barajan ni alteran los significados del dataset.

Tocar una tarjeta abre el visor compartido a pantalla completa. **Ampliar imagen**
permite desplazarse por la foto y **Ver imagen completa** restaura el encuadre.
**Cerrar** o Escape devuelve el foco y conserva el lugar en la página. Hay estados
de carga, error y reintento. El Manual explica estas novedades en lenguaje sencillo.

Los 15 recursos del ZIP están versionados en `public/images/` y `public/icons/`.
El build ya no sustituye los iconos con El Sol; la generación de firmas del escáner
se conserva. El manifiesto usa un archivo maskable específico. El precache existente
cubre todos estos recursos para consultarlos sin conexión tras la primera carga.

Comprobaciones y alcance en [VERIFICACION-RECURSOS-MAZO.md](VERIFICACION-RECURSOS-MAZO.md).

## Créditos

Abre `/creditos` desde el pie o Aprende. Incluye Chris Smith / Quarter Press y la
guía oficial, Over the Garden Wall (Cartoon Network), Elvi Tarot, Rider-Waite-Smith
y Samuel Pech Ek, con los enlaces proporcionados y aviso de app no oficial.
La firma de autoría permanece en todas las pantallas.

## Compartir una lectura

Al completar y guardar una lectura aparece **Compartir lectura**, también al
reabrirla desde Historial. Los borradores, las tiradas sin revelar y las lecturas
que no se pudieron guardar no ofrecen esta acción. La vista previa permite volver
sin compartir, **Compartir** con las aplicaciones del dispositivo o **Descargar
imagen**. Si el navegador no admite compartir archivos, ofrece la descarga con
una explicación. Cancelar la hoja del sistema conserva la vista previa.

Se crea un único PNG de **1080×1350** con Canvas 2D en el dispositivo, sin añadir
dependencias. Incluye fecha original, tipo, pregunta si existe, imágenes completas
de las cartas, nombres, posiciones y orientación. Una carta queda centrada, tres
en fila, la libre adapta su cuadrícula y Cruz Celta muestra diez cartas numeradas.
Usa las fuentes locales y la paleta bosque, ámbar y crema.

Al abrir **Compartir lectura** se consulta el mismo `/api/interpretar` con
`formato: 'compartir'`: crea una interpretación de hasta 60 palabras (también
limitada a 300 caracteres para la imagen), en 2–3 líneas, marcada **Generada por
IA**. Si existe una respuesta, se resume completa; con varias, **Interpretación
para resumir** permite elegir. Sin respuesta anterior se usan las cartas, sus
orientaciones, posiciones, tipo y pregunta. Los significados se añaden desde el
dataset del servidor, como en la lectura normal. No se copia el último párrafo.

Reutiliza credenciales, modelos de respaldo, errores y caché de 24 horas, con una
clave distinta de las lecturas normales que incluye el texto de origen. No hay
nueva configuración ni se modifica el Historial. Al ampliar una lectura, cambiar
la pregunta o elegir otra respuesta se usa una entrada diferente. Sin conexión
(incluso si existe una corta cacheada), al fallar Gemini o tras 20 segundos de
espera, se prepara el PNG sin ese bloque ni su espacio y se explica en pantalla.
El pie de la imagen solo lleva la dirección de la app; la firma del pie de las
pantallas se conserva.

Para la corta se envían únicamente los datos de esa lectura y, si se eligió, su
interpretación previa a Gemini. El aviso aparece antes de abrir la vista previa.
No hay cargas de PNG, registros ni copias de la imagen en el servidor. Descargar
no modifica el Historial ni guarda el PNG en localStorage. Tras la primera carga
de la PWA la imagen sin corta también funciona sin conexión.
La entrega a otras aplicaciones usa Web Share con un archivo PNG; compartirlo
requiere la acción expresa de la persona.

Regresión específica: `npm run test:e2e -- compartir.spec.ts` después del build.
Casos visuales y alcance de las pruebas en
[VERIFICACION-COMPARTIR-CORTA.md](VERIFICACION-COMPARTIR-CORTA.md).

## Manual

Abre **Manual** en `/manual`, desde el pie de cualquier pantalla o desde
**Manual de la app** en Aprende. Es un recorrido por el Bosque junto a Greg y Wirt:
14 capítulos con índice de anclas, ilustraciones originales de `public/cartas/`
y pies con nombres del dataset. Explica los flujos y botones actuales, los cuatro
tipos de tirada, los dos modos de mazo, los tres métodos de identificación, los
cuatro enfoques, el diario, privacidad y solución de problemas.

El contenido, las fuentes y las imágenes se incluyen en la PWA y funcionan sin
conexión después de completar la primera carga en producción. **Imprimir / Guardar
PDF** abre el diálogo del navegador: el manual usa papel A4, texto legible, capítulos
que empiezan en página nueva y protección de títulos, listas e ilustraciones.
Los capítulos largos continúan en las páginas siguientes. La navegación se oculta
al imprimir y se conserva la firma de autoría.

El manual distingue la carta diaria de Inicio de una tirada de una carta, y
**Tirada libre** del enfoque **Lectura libre**. Describe cuándo se guarda cada
lectura y qué sale del dispositivo al usar cada función de IA. No cambia los
flujos del escáner, la IA ni el Historial.

Pruebas específicas: `npm run build && npm run test:e2e -- manual.spec.ts`.
Contenido contrastado, cartas elegidas y resultados en
[VERIFICACION-MANUAL.md](VERIFICACION-MANUAL.md).

## PWA y privacidad

```bash
npm run build
npm start
```

En producción, Express sirve `dist/` y `/api` desde el mismo origen.
El service worker se genera **en el build**, no en desarrollo. Workbox precarga
el shell, las fuentes locales, los datos, el Worker, los iconos, el reverso y la portada.
Las 78 cartas se descargan después, una por una cuando la app queda en reposo y
visible, fuera del precache inicial. La descarga se pausa al ocultar la app o
perder conexión y continúa con las que faltan al volver. Espera a que termine
esta primera descarga con conexión antes de usar todo el mazo en modo avión.
Las cartas usan `CacheFirst` con un máximo de 78 entradas; extras y splash se
conservan al consultarlos, con límites y vencimiento. Al actualizar se rescatan
las cartas del antiguo precache para evitar descargarlas de nuevo. La instalación depende del menú del navegador
y requiere HTTPS, salvo la excepción local de localhost.

No hay cuentas ni base de datos externa. La foto local se procesa en el dispositivo;
**Otro mazo (IA)** envía únicamente la foto comprimida al proxy y a Gemini, con
aviso visible y sin guardarla en la app o el servidor. Historial, preferencias y respuestas IA cacheadas usan el espacio
`totu:v1:*` de localStorage. Borrar los datos del sitio elimina este diario.
Solo una consulta IA explícita comparte la pregunta y cartas con el servidor y
Google. Preparar una imagen para compartir solicita una interpretación corta a
Gemini con esa lectura y su interpretación anterior si existe. El PNG solo se
entrega a la app elegida por la persona; no se sube para crearlo. El tamaño medido del almacenamiento y la matriz de compatibilidad están en
[VERIFICACION-MOVIL.md](VERIFICACION-MOVIL.md). iOS puede retirar el almacenamiento
de un sitio por falta de espacio o inactividad: ninguna web puede garantizar
que el sistema lo conserve para siempre. Borrar los datos del navegador elimina
también las descargas.

## Pruebas y calidad

```bash
npm test                    # Dominio, datos, firmas y proxy (proveedor simulado)
npm run build               # Integridad, firmas, TypeScript estricto, Vite y PWA
npm run test:e2e            # Chromium headless contra Express de producción
npm run audit:security      # Búsqueda de secretos en src/ y dist/
npm run lint
npm run format:check
```

`npm run test:e2e` inicia su propio servidor en 4173. No modifica el diario de tu
navegador habitual. Las capturas y trazas quedan en `test-results/`; el reporte
HTML, en `playwright-report/`. Si Chromium tiene otra ruta:

```bash
CHROMIUM_PATH=/ruta/a/chromium npm run test:e2e
```

Los comandos `npm run generar-firmas` y `npm run preparar-datos` pueden ejecutarse
por separado. El segundo verifica el SHA-256 original de `cartas.json`, 78 IDs
únicos, 22 Mayores, 14 cartas por palo y 78 JPG decodificables. No modifica los
datos. El formateador excluye ambos JSON del mazo y de firmas.

## Despliegue en Netlify: frontend y API incluidos

El repositorio contiene `netlify.toml` y `netlify/functions/api.mts`. Netlify
publica `dist/`, envía `/api/*` a una función segura y reescribe las rutas internas
a `index.html`. No ejecuta `npm start` ni abre los puertos 3000/3001 en el dominio
público. Abre **https://totuapp.netlify.app**, sin puerto.

1. Conecta la rama `main` en Netlify. Directorio base: raíz del repositorio;
   comando de build: `npm run build`; directorio de publicación: `dist`;
   funciones: `netlify/functions`. El archivo de configuración ya define estos valores.
2. En **Environment variables**, configura los valores siguientes para producción:

   | Variable            | Valor en Netlify                                                                          |
   | ------------------- | ----------------------------------------------------------------------------------------- |
   | `GEMINI_API_KEY`    | Tu clave, con alcance **Functions**; nunca uses prefijo `VITE_`                           |
   | `GEMINI_MODELS`     | `gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-3.6-flash`, con alcance **Functions** |
   | `CORS_ORIGIN`       | Opcional: `https://totuapp.netlify.app`, sin `:3000` y sin ruta                           |
   | `PORT`              | Eliminar; Netlify Functions no lo utiliza                                                 |
   | `VITE_API_BASE_URL` | Eliminar o dejar vacío para usar `/api` en el mismo sitio                                 |

3. Ejecuta un nuevo deploy después de cambiar variables. No pegues la clave en
   el chat, en archivos versionados ni en una variable que empiece por `VITE_`.
4. Abre `https://totuapp.netlify.app/api/health`: debe responder JSON con
   `status: "ok"` y `aiConfigured: true` si la clave está disponible en la función.
   El booleano confirma presencia de configuración, no validez ni cuota de Google.
5. Comprueba que `/guia` abre también al recargar directamente y que la sección
   **Functions** del deploy incluye `api`.

Cada intento de Gemini en Netlify tiene 15 s de límite y un presupuesto global
de 50 s, por debajo del límite síncrono de 60 s de la plataforma. La caché y el
contador en memoria se conservan mientras la instancia de la función está
caliente; no se comparten entre instancias ni sobreviven a un arranque en frío.
La caché persistente del navegador sigue evitando consultas repetidas.

Si health indica configuración pero la lectura falla, el JSON de `/api/interpretar`
incluye un diagnóstico seguro: `codigo` (por ejemplo, `cuota` o `credenciales`),
`statusProveedor` y, solo para motivos conocidos, `motivoProveedor`. Nunca incluye
la clave ni mensajes sin filtrar de Google. La interfaz explica el motivo y
conserva la interpretación offline.

Si ya habías configurado modelos de la familia 2.x, actualiza también la variable
en Netlify y vuelve a desplegar: el valor de la cuenta prevalece sobre el valor
predeterminado del código. La consulta con la configuración anterior falló con
404 desde Google. Los sustitutos se seleccionaron
del [catálogo vigente de Google](https://aistudio.google.com/docs/models), que
[limita el acceso a 2.5 y documenta los retiros](https://aistudio.google.com/docs/deprecations#gemini-2.5-flash-models).
No se envía `temperature`, porque los modelos nuevos han retirado ese parámetro.

Referencia oficial: [configuración de Functions](https://docs.netlify.com/build/functions/configuration/)
y [variables en Functions](https://docs.netlify.com/build/functions/environment-variables/).

## Despliegue en Render: un servicio Node

1. Sube este repositorio a tu GitHub, conservando el `.gitignore`.
2. Crea un **Web Service** conectado al repositorio, con entorno Node 24.
3. Comando de build:

   ```bash
   npm ci --include=dev && npm run build
   ```

4. Comando de inicio: `npm start`. Las dependencias de desarrollo se conservan
   porque `tsx` ejecuta el servidor TypeScript.
5. Define `GEMINI_API_KEY` como variable secreta en Render si quieres IA.
   Opcionalmente define `GEMINI_MODELS`. Render suministra `PORT`; no lo fijes a
   3001 en el proveedor.
6. Configura `/api/health` como comprobación de salud. Abre el dominio HTTPS del
   servicio y confirma la primera carga completa antes de instalar o desconectar.

El proceso sirve todas las rutas SPA y la API. Los modelos disponibles y su cuota
dependen de la cuenta de Google; no es necesario habilitar IA para usar la PWA.
No se ha publicado ningún servicio remoto durante esta implementación.

### Frontend y proxy separados

1. Despliega el servidor con Node, `npm ci --include=dev` y `npm start`.
2. Configura en ese servidor `GEMINI_API_KEY` y
   `CORS_ORIGIN=https://tu-frontend.example.com`.
3. En el entorno de build del frontend define únicamente
   `VITE_API_BASE_URL=https://tu-proxy.example.com` y ejecuta `npm run build`.
4. Publica `dist/` en tu alojamiento estático. Configura la reescritura de rutas
   SPA a `index.html` y sirve `sw.js` y `manifest.webmanifest` sin caché larga.
5. Sirve ambos orígenes por HTTPS. Comprueba que `/api/health` del proxy indica
   configuración y que CORS permite exclusivamente tu origen previsto.

## Arquitectura

`src/data/cartas.json` es la única fuente de verdad. Sus bytes no se han cambiado.
`scripts/` valida integridad y genera firmas. `src/lib/` contiene selección
diaria, barajado, búsqueda, interpretación, caché, persistencia y Worker.
`src/components/` reúne controles, ficha, cartas, cámara y vista de lectura.
`src/pages/` contiene las pantallas, incluido el Manual. `server/` valida la API, consulta Gemini y
sirve la compilación. Las decisiones y la autoevaluación están en [DESIGN.md](DESIGN.md);
los resultados de esta entrega, en [VERIFICACION.md](VERIFICACION.md).

## Atribución

Mazo e ilustraciones: Chris Smith / Quarter Press. Inspirado en _Over the Garden
Wall_ (Cartoon Network). Proyecto personal sin afiliación. Los textos se conservan
tal como se entregaron en `cartas.json`. La guía oficial de pago no forma parte
del proyecto. El reverso real, las ocho tarjetas adicionales y la portada de la
caja proceden de las imágenes del mazo físico aportadas para esta integración.

Hecho por [Samuel Pech Ek](https://github.com/SamPechEk).

## Refinamiento con Impeccable

La distribución oficial de [Impeccable](https://github.com/pbakaus/impeccable)
(4.13.2, motor 0.1.36) está instalada en `.agents/skills/impeccable/`, sin
modificaciones. Su licencia se conserva en `.agents/IMPECCABLE-LICENSE`.

La revisión conserva el bosque oscuro, la paleta, Cormorant/Inter, todos los
textos y los recursos originales. Mejora la legibilidad móvil, las etiquetas
accesibles, la separación de acciones, el cierre de los diálogos y la colocación
del aviso de guardado. No cambia las tiradas, el reconocimiento ni el guardado.

El [reporte de Impeccable](VERIFICACION-IMPECCABLE.md) incluye puntuaciones por
heurística, antes/después por pantalla, comprobaciones y límites. Las capturas
seleccionadas están en `docs/impeccable/`.

Para futuras sesiones, ejecuta una sola vez desde la raíz del repositorio:

```sh
.agents/skills/impeccable/scripts/impeccable context
```

Sigue después las referencias `critique`, `layout`, `typeset`, `adapt`, `harden`,
`audit` y `polish` de la skill. La revisión manual no necesita activar hooks.
Los informes se versionan; las sesiones de navegador y la evidencia completa
local quedan fuera de Git. La exclusión de Inter en el detector sólo respeta
la fuente expresamente fijada por el proyecto; no excluye problemas de contraste
o tamaño. `npm run dev` inicia la web en 3000 y su proxy en 3001.

## Efectos visuales del Bosque

Ambiente ligero con canvas 2D, halo, reparto y giro 3D, progreso de captura y
miniaturas con inclinación. Sin dependencias nuevas: CSS y animaciones nativas.
«Reducir movimiento» deja la app estática; los efectos se pausan al ocultar la
pestaña y el ambiente se detiene detrás de diálogos. Consulta técnicas,
mediciones y límites en [VERIFICACION-EFECTOS.md](VERIFICACION-EFECTOS.md).
