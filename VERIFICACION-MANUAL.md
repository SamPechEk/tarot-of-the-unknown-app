# Manual: un mapa para andar el Bosque

## Reescritura en lenguaje sencillo

Esta revisión parte de `main` en `5c8c4a4`. Se reescribieron los textos para una
persona que quiere leer sus cartas, sin conocimientos de programación. Se
conservan los 14 capítulos, sus títulos, el recorrido por el Bosque, las cartas
reales y los nombres exactos de los botones. Ningún capítulo quedó vacío.

Solo cambia el contenido del Manual y se refuerza su comprobación de lenguaje.
No cambian rutas, índice, enlaces, estilos, ilustraciones ni acciones de la app.
Se compararon los 14 nombres, lugares, cartas e hilos y la parte que presenta
el recorrido con la versión anterior. La hoja de estilos permanece idéntica.

### Antes y después

| Antes                                                      | Ahora                                                                                                                     |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| «El barajado Fisher–Yates mezcla las 78 cartas…»           | «La app baraja las 78 cartas sin repetir ninguna dentro de esa lectura.»                                                  |
| Explicaciones de PWA, HTTPS, recursos y primera carga      | «Agrégala a tu pantalla de inicio desde el menú de tu navegador» y espera a que se vean las imágenes.                     |
| JPG, PNG, WebP, JPEG, 20 MB y reducción a 1024 px          | «Usa una foto normal de tu galería, con una sola carta centrada y bien iluminada.»                                        |
| Stream y firmas numéricas del reconocimiento               | La cámara puede seguir encendida entre cartas; la app puede recordar una corrección, sin guardar la foto.                 |
| Servidor, proxy, configuración y cuota de Gemini           | «Necesitas internet. Si la IA no responde, inténtalo más tarde.» Con salida para elegir a mano.                           |
| Caché, modelo utilizado y reglas internas de generación    | Cómo pedir otra mirada, reconocer «Generada por IA» y volver a una respuesta guardada.                                    |
| Sincronización, base de datos y detalles de almacenamiento | «Tu diario vive en este celular y este navegador. No aparece por sí solo en otro.» Se explica qué ocurre al borrar datos. |
| Sección «Clave de Gemini»                                  | Eliminada. Su lugar en Privacidad explica cómo borrar una lectura y qué puedes perder si borras los datos del navegador.  |
| Párrafo de desarrollo local, compilación y `npm run dev`   | Eliminado. Sin conexión conserva únicamente los pasos útiles para abrir y usar la app.                                    |
| «Palabras clave»                                           | «Las palabras que acompañan a la carta», también en Guía e interpretación.                                                |
| Comprobaciones por segundo, enfocar la ventana y UTC       | La carta cambia a medianoche según la fecha del celular; vuelve a Inicio si el teléfono estaba en reposo.                 |
| Consejos para quien administra la app                      | Eliminados de las preguntas frecuentes. La solución es revisar internet, probar más tarde o seguir con la Guía.           |

Se mantienen los pasos numerados, los nombres de botones, los momentos de
guardado, las soluciones de las preguntas frecuentes y la explicación de qué
compartes al pedir ayuda a la IA. La identificación automática se presenta como
una sugerencia y se pide confirmar siempre la carta antes de interpretarla.
Las descripciones de los cuatro enfoques y las seis lecciones compartidas también
se releyeron: no contienen palabras de la lista prohibida.

### Revisión de lenguaje

**El texto que se lee en el Manual no contiene ninguna palabra ni expresión de
la lista prohibida.** La búsqueda por palabras completas, sin distinguir
mayúsculas ni acentos y contemplando plurales, pasó de **38 apariciones a 0**.
Se revisó además cada frase para quitar explicaciones que solo interesan a quien
programa, aunque no usaran una de esas palabras.

La prueba de navegador revisa todo el texto del Manual y sus descripciones
accesibles, incluidos capítulos, tablas, ilustraciones y contenido compartido.
También exige conservar la advertencia de confirmar la identificación.

La única presencia de `https` en el archivo de la pantalla es parte de la
dirección del enlace de autoría ya existente. No se muestra como texto del
manual ni como requisito explicado a la lectora; se conserva para no cambiar
ese enlace. La comprobación de lenguaje no examina el código, los destinos de
enlaces ni este reporte, que cita expresamente las frases anteriores.

### Validación de la reescritura

| Comprobación                             | Resultado                                                                                                                        |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Lista de lenguaje prohibido              | **38 apariciones antes, 0 después** en el texto del Manual. La prueba incluye las descripciones accesibles.                      |
| Build final                              | Correcto, sin errores.                                                                                                           |
| `npm test`                               | **80/80 correctas**.                                                                                                             |
| Suite completa de navegador              | **68 correctas y 1 omitida**. Incluye las siete del Manual.                                                                      |
| Repetición del Manual con el texto final | **7/7 correctas**.                                                                                                               |
| Móvil                                    | 360 y 430 px, temas claro y oscuro; sin scroll horizontal, objetivos táctiles de al menos 44 px y navegación inferior accesible. |
| Sin conexión y anclas                    | Correctos, incluidos los 14 capítulos y sus ilustraciones.                                                                       |
| Impresión                                | PDF actualizado de 24 páginas A4, texto completo, firma al cierre y **0 términos prohibidos** en su texto extraído.              |
| Lint, formato y auditoría de secretos    | Correctos.                                                                                                                       |
| Alcance                                  | Solo `ManualPage.tsx`, su prueba de lenguaje y este reporte. Estilos, navegación y datos del mazo sin cambios.                   |

La prueba omitida es la opcional que usa una fotografía y Gemini real; necesita
sus variables explícitas. No se llamó a Gemini para este cambio de texto.
La revisión móvil se hizo con tamaños de teléfono en Chromium.

## Entrega anterior: creación del Manual

Base: `main` en `eb0b576`. Instalación y build inicial correctos antes de editar.
El trabajo incorpora `/manual`, enlaces en Aprende y pie común, contenido estático,
estilos propios de lectura e impresión y pruebas de navegador. No cambia el
escáner, la IA, el Historial ni los datos e imágenes del mazo.

## Recorrido y cartas

Los nombres, personajes, imágenes y palabras que justifican cada elección se
comprobaron en `src/data/cartas.json`. El hilo de Greg y Wirt es una metáfora de
navegación, sin añadir sucesos de la serie ni definiciones a las cartas.

| Parada | Capítulo                          | Carta real                              | Relación con el capítulo                           |
| ------ | --------------------------------- | --------------------------------------- | -------------------------------------------------- |
| 01     | Bienvenida al Bosque              | El Loco · The Greg                      | Nuevos comienzos y aventura.                       |
| 02     | Primeros pasos                    | El Mago · The Wirt                      | Acción, confianza y herramientas.                  |
| 03     | Inicio y Carta del día            | La Rueda de la Fortuna                  | Cambio y ciclos; la fecha local marca el ritmo.    |
| 04     | La Guía de las 78 cartas          | La Sacerdotisa · The High Beatrice      | Sabiduría, intuición y mirar más hondo.            |
| 05     | Tiradas: elige tu camino          | El Carro                                | Voluntad y determinación para elegir un recorrido. |
| 06     | Escanear una carta                | La Justicia                             | Pensamiento crítico al revisar la sugerencia.      |
| 07     | Otro mazo (IA)                    | El Colgado · The Highwayman             | Pausa y nueva perspectiva ante otro arte.          |
| 08     | Interpretar lo que aparece        | La Templanza                            | Integración y equilibrio entre cartas y enfoques.  |
| 09     | Historial: las huellas del camino | El Juicio                               | Reflexión y autoaceptación al volver a leer.       |
| 10     | Aprende y Créditos                | El Hierofante · Adelaide the Hierophant | Enseñanza y transmisión del conocimiento.          |
| 11     | Cuando no hay conexión            | El Ermitaño · The Woodsman              | Introspección y tiempo a solas.                    |
| 12     | Privacidad y datos                | El Emperador · Emperor Endicott         | Estabilidad y decisión sobre lo que compartes.     |
| 13     | Si el sendero se complica         | La Fuerza · Auntie Whispers             | Paciencia y gentileza al resolver problemas.       |
| 14     | Glosario para volver al camino    | El Mundo                                | Culminación e inicio de otro viaje.                |

Cada capítulo comienza con su carta y un pie de nombre. El mapa enlaza a los
catorce capítulos; los enlaces de regreso y las rutas con hash guían el foco.
Los cuatro enfoques y las seis lecciones se reutilizan desde sus registros
actuales para evitar desincronizar nombres y descripciones.

## Revisión de contenido y discrepancias resueltas en el manual

Se leyeron las pantallas y sus componentes antes de escribir los pasos. La prueba
de contraste recorre Inicio, Guía, Tiradas, interpretación, Escanear, Historial,
Aprende y Créditos en el navegador. Las suites existentes ejercitan los detalles
de cámara, tiradas físicas y libres, orientación, guardado y respuestas de IA.

| Tema revisado            | Fuente actual                                                       | Aclaración incorporada al manual                                                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Carta diaria             | `InicioPage.tsx`, `cartaDelDia.ts`                                  | Fecha local, al derecho, estado de revelado persistente, comprobación cada segundo y al enfocar; no crea una entrada del Historial.                                                  |
| Carta del día en Tiradas | `TiradasPage.tsx`, `baraja.ts`                                      | Es una extracción nueva, independiente de Inicio, y puede incluir invertidas.                                                                                                        |
| Instalación y navegación | `AppShell.tsx`, `vite.config.ts`                                    | La instalación usa el menú del navegador; no hay botón propio. Aprende está arriba y las otras cinco rutas en la barra inferior.                                                     |
| Guía y fichas            | `GaleriaCartas.tsx`, `busqueda.ts`, `FichaCarta.tsx`                | Busca nombre, personaje y palabras clave; Hachas no es un alias de búsqueda para Espadas. Girar la imagen no modifica una lectura.                                                   |
| Tiradas y posiciones     | `TiradasPage.tsx`, `baraja.ts`, `LecturaView.tsx`                   | Nombres y orden exactos; mapa de Cruz Celta reproduce la disposición actual, con 2 junto a 1. Los textos de sus posiciones son orientación de uso, no significados nuevos de cartas. |
| Libre digital            | `TiradaLibreDigital.tsx`, `baraja.ts`                               | Terminar revela las cartas pendientes. Deshacer devuelve la última al mazo restante y puede salir de nuevo; no duplica la secuencia.                                                 |
| Libre física             | `MazoFisico.tsx`                                                    | El botón es Añadir carta y se retira con Quitar última carta; cualquier posición puede reescanearse.                                                                                 |
| Ampliar una lectura      | `LecturaView.tsx`, editores, `storage.ts`                           | Conserva ID y fecha; guarda al volver a interpretar. Cambiar secuencia descarta su IA anterior; abandonar mantiene la versión guardada.                                              |
| Cámara y galería         | `CamaraScanner.tsx`, `IdentificadorCarta.tsx`                       | Cámara pide Activar cámara y revisar la captura; la galería analiza al seleccionar el archivo. El aviso de calidad cambia Usar esta foto por Analizarla de todos modos.              |
| Cámara trasera           | `CamaraScanner.tsx`                                                 | Es preferencia del dispositivo, no una garantía. Auto captura necesita estabilidad, detalle y luz; el botón manual sigue disponible.                                                 |
| Otro mazo                | `IdentificadorCarta.tsx`, `identificarClient.ts`                    | Envía foto solo en este modo; muestra el equivalente del dataset y exige confirmar. Elegir manualmente no conserva procedencia de IA.                                                |
| Interpretación           | `PanelInterpretacion.tsx`, `instruccionesLectura.ts`, `iaClient.ts` | Enfoques offline y de IA son controles independientes. Tirada libre no equivale al enfoque Lectura libre. Respuestas guardadas pueden leerse sin red.                                |
| Historial                | `HistorialPage.tsx`, `storage.ts`                                   | Guardado depende del cierre de cada flujo. Vaciar historial no borra todas las preferencias, cachés o firmas. No hay sincronización ni exportación del diario.                       |
| Privacidad               | Clientes, `scannerPersonal.ts`, `gemini.ts`, `identificar.ts`       | Diario local; consultas de IA salen al servidor y a Gemini. La app/proxy no guardan fotos; no se atribuyen políticas de retención al proveedor externo.                              |
| Offline                  | `vite.config.ts`, registro PWA                                      | Requiere primera carga completa; producción genera el service worker, dev no. Enlaces externos y consultas nuevas de IA necesitan internet.                                          |
| Aprende y fuentes        | `aprende.ts`, `AprendePage.tsx`, `CreditosPage.tsx`                 | Seis lecciones actuales y atribuciones exactas. Se conserva firma en todas las rutas.                                                                                                |

No se cambiaron funciones para ajustarlas al texto. En los límites de instalación,
permisos o almacenamiento se describe lo que decide el navegador, sin prometer un
comportamiento que la app no controla.

## Diseño y accesibilidad

Paleta y fuentes existentes: bosque, ámbar, crema y Cormorant Garamond. Superficies
de papel, bordes irregulares suaves y cartas originales, sin imágenes nuevas ni
dependencias externas. En móvil, mapa en una columna, imágenes sin desbordar y
barra inferior siempre accesible. No se añaden avisos ni diálogos nativos de JS;
el botón de imprimir abre el diálogo de impresión del navegador.

La impresión usa A4, tinta oscura sobre blanco y oculta cabecera fija, navegación,
acciones y notificaciones. Cada capítulo comienza en página nueva. Los largos
pueden continuar: se protegen cabeceras, subtítulos, figuras, definiciones, filas
y pasos, y se aplican viudas y huérfanas. Se conserva la firma de autoría.

## Validaciones

Se generó y abrió el PDF de **23 páginas A4**, con texto seleccionable y etiquetado.
Se revisaron portada, capítulo ilustrado, mapa y lista de Cruz Celta, numeración
de pasos y cierre. El texto extraído conserva los catorce capítulos y la firma
junto al cierre, sin página suelta de autoría. Los capítulos extensos continúan
en más de una hoja. El número de páginas puede variar en otros navegadores.

Se corrigieron en la pasada visual un acceso Manual del pie que tenía menos de
44 px de ancho, la numeración que el reset CSS ocultaba, los márgenes oscuros al
imprimir desde tema oscuro y la firma que quedaba aislada. Las pruebas nuevas
comprueban tamaños táctiles, numeración y esquema claro de impresión.

| Comprobación                                               | Resultado                                                                                                                                                    |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Instalación y build inicial                                | Correctos antes de editar.                                                                                                                                   |
| `npm test`                                                 | **80/80 correctas**.                                                                                                                                         |
| Build de entrega                                           | Correcto: TypeScript, Vite y PWA; 97 recursos precargados.                                                                                                   |
| Suite e2e completa                                         | **68 correctas, 1 omitida**; incluye las siete del Manual.                                                                                                   |
| Repetición de Manual tras los ajustes finales de impresión | **7/7 correctas**.                                                                                                                                           |
| Móvil                                                      | 360 y 430 px, temas claro y oscuro; sin scroll horizontal, controles de al menos 44 px y barra inferior accesible.                                           |
| Accesibilidad automática                                   | Sin infracciones AA de axe en el Manual en los cuatro casos de tema y tamaño. No es una certificación externa.                                               |
| Offline                                                    | Primera visita a `/manual#escanear` sin red después de precargar desde Inicio, sin visitar antes Manual; 14 capítulos, imágenes, anclas y recarga correctos. |
| Impresión                                                  | PDF A4 de 23 páginas, contenido completo, texto etiquetado, sin navegación superpuesta y con firma al cierre.                                                |
| Lint, formato y auditoría de secretos                      | Correctos.                                                                                                                                                   |
| Integridad del mazo                                        | `cartas.json` sin cambios; SHA-256 `82615bd4d9abab2c9132d61245d3b5864e586a5b5a1da149bc6c64e98848beb8`.                                                       |

La omitida es la prueba opcional de cámara contra Gemini real, que requiere
fotografía y variables explícitas. No se consume el proveedor para validar este
cambio de documentación. Las regresiones existentes cubren los flujos locales y
de IA con sus simulaciones controladas.

La validación móvil se hizo en Chromium con viewports de teléfono, no en hardware
Android/iOS. La instalación depende del menú del navegador y el PDF puede paginar
de forma distinta en otros motores. El manual documenta estas diferencias.

El despliegue `45bc4c4` se comprobó en
`https://totuapp.netlify.app/manual`. Se repitieron **4/4 pruebas correctas contra
la web publicada**: ruta y catorce anclas con sus imágenes, accesos desde Aprende
y el pie de las ocho rutas, y lectura móvil con AA y navegación en 360/430 px,
en ambos temas. Estas comprobaciones no simulan el frontend publicado.

Para repetir:

```bash
npm install
npm run build
npm test
npm run test:e2e
npm run lint
npm run format:check
npm run audit:security
```

Solo Manual: `npm run test:e2e -- manual.spec.ts` después del build. La prueba
genera capturas 360/430 px en ambos temas y un PDF en `test-results/`.

En local, `npm run dev` abre frontend en 3000 y proxy en 3001; visita `/manual`.
Para probar sin red usa el build de producción, o el sitio publicado después del
despliegue. La descarga inicial debe completarse antes de desconectar.
