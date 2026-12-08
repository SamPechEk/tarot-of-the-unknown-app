# Diseño e interacción

## Dirección visual

Un refugio editorial en el bosque: fondo verde nocturno, papel crema y acentos de
linterna. Las ilustraciones originales del ZIP son las protagonistas. La portada
combina una columna de lectura con la carta diaria; en móvil la carta ocupa el
centro antes de su interpretación. La guía funciona como una colección visual.

El reverso usa la fotografía real aportada del mazo, con el mismo giro de las
cartas. Los iconos instalables y la imagen para redes usan la portada de la caja
aportada; los iconos se versionan y el build conserva sus archivos originales.
Aprende incluye las seis tarjetas de referencia del mazo físico y Créditos, las
de agradecimiento y del artista. Comparten un visor a pantalla completa con
ampliación, desplazamiento dentro de la foto, cierre y restauración del foco.
El texto impreso permanece en inglés y la interfaz alrededor está en español.

## Tokens

| Token            | Oscuro    | Claro     | Uso                                  |
| ---------------- | --------- | --------- | ------------------------------------ |
| Fondo            | `#101f19` | `#f7f1e3` | Lienzo                               |
| Fondo alterno    | `#162b23` | `#eee7d6` | Navegación y campos                  |
| Superficie       | `#1b3329` | `#e9e3d3` | Paneles                              |
| Texto            | `#f7f1e3` | `#1e3a2f` | Lectura                              |
| Texto secundario | `#b6c2b4` | `#4e604f` | Ayudas                               |
| Acento textual   | `#e6b96f` | `#77501c` | Énfasis y foco                       |
| Acento de botón  | `#d99a3d` | `#d99a3d` | Acción principal con tinta `#16251c` |
| Peligro          | `#ffc0ae` | `#853528` | Eliminación                          |

Cormorant Garamond 400/500/600 e itálica para títulos; Inter 400/500/600 para
lectura y controles. Archivos locales de Fontsource, sin peticiones a Google Fonts.
Títulos fluidos entre 2.5 y 5.1 rem; cuerpo de lectura de 1 rem; controles y
metadatos informativos de 0.875 rem; campos de entrada de 1 rem. Los rótulos
editoriales usan 0.75 rem. La escala mantiene las ayudas subordinadas a los textos del mazo.
Espaciado base de 4 px: 8, 12, 16, 20, 24, 32, 40 y 64 px; bordes de 1 px,
radios de 3–12 px. Ancho máximo de lectura de 800 px y de página de 1200 px.

## Componentes y contrato

- `Button`: variantes cerradas `primary`, `secondary`, `ghost`, `danger`.
  Acciones asíncronas con `disabled`, `aria-busy`, spinner y texto de progreso.
- `Badge`, `Tabs`, `Sheet`, `EmptyState` y `ToastHost`: lenguaje visual común.
  Los selectores segmentados usan grupos de botones con `aria-pressed`.
- `Sheet`: `dialog` modal nativo con nombre accesible, aislamiento del fondo,
  cierre mediante Escape y restauración del foco al control que lo abrió.
- `CartaVisual`: volteo 3D y rotación de 180° en superficies separadas; el frente
  oculto no expone el nombre de la carta al lector de pantalla antes de revelarla.
- Una notificación por evento: `avisar` centralizado, deduplicación por ID y
  región `aria-live`. Los errores de foto e IA se muestran en su panel, sin toast
  adicional. Nunca se usan diálogos JavaScript nativos.
- Foco dirigido al revelar el resultado, con señal visual ámbar y sin desplazar
  automáticamente toda la página cuando cambia una orientación.
- Controles de al menos 44×44 px; navegación inferior y cabecera respetan las
  áreas seguras. Hover únicamente en dispositivos con hover. Animaciones de
  `transform`/`opacity`, desactivadas con `prefers-reduced-motion`.
- En «Escanear con foto», las fotos se procesan en un Worker local. La cámara solo se solicita mediante
  una acción explícita y sus pistas se detienen al salir, capturar o apagarla.

## Flujo Impeccable aplicado

### Lecturas con mazo físico

El selector de origen aparece antes de preparar la tirada y recuerda la elección.
Una tirada física mantiene su pregunta, tipo e invertidas como configuración fija
mientras se asignan las posiciones, evitando cambiar su significado a mitad del flujo.
Las ranuras comparten superficies y acentos del sistema, muestran el progreso y
ofrecen acciones táctiles para identificar, reemplazar y quitar cartas.

`IdentificadorCarta` comparte cámara, Worker, galería y confirmación entre la ruta
Escanear y las ranuras. Una devolución `false` del receptor conserva la confirmación
cuando la carta está repetida. El escáner se abre en `Sheet`, con foco contenido;
al cerrarlo se enfoca la posición completada y se liberan cámara y Worker.
Los toasts centralizados se trasladan al diálogo activo para permanecer visibles
en la capa modal del navegador, manteniendo un único aviso.

El borrador se guarda solo al abrir la interpretación completa. La salida por
navegación, Atrás o el botón de abandono muestra un diálogo propio si existen
asignaciones. Historial usa una insignia discreta para el origen físico y conserva
las entradas antiguas como digitales. Las pruebas cubren reemplazo, eliminación,
duplicados, cancelación de salida, foco, guardado único, reapertura y uso offline.

Las cartas asignadas a otras posiciones se marcan antes de elegirlas, tanto en
la galería manual como en las candidatas. `BotonSeleccionCarta` comparte la
insignia, la descripción de la posición y `aria-disabled`: sigue siendo explorable
con foco y explica el bloqueo al tocarlo o pulsar Enter, sin seleccionar la carta.
La imagen se atenúa y el texto conserva su contraste. La posición que se está
reescaneando se excluye del bloqueo; la validación al confirmar sigue como respaldo.

### Tirada libre

La cuarta opción ofrece una secuencia abierta de hasta diez cartas en ambos
modos. Las etiquetas «Carta 1»… muestran el orden sin asignar significados a
posiciones fijas. En digital se comparte el reverso y volteo 3D de `CartaVisual`;
al revelar, la misma imagen abre la ficha. El foco acompaña la nueva carta y el
cierre lleva a la interpretación completa. Los controles de sacar, deshacer y
terminar usan los estados y dimensiones del sistema.

El mazo digital conserva un Fisher–Yates por lectura y consume su lista restante.
Deshacer devuelve la última carta a esa lista. En físico, `MazoFisico` reutiliza
el identificador y añade la siguiente posición solo al confirmar una carta.
Ambos modos muestran el límite de diez y permiten cerrar desde la primera.
El borrador no se guarda al revelar ni identificar: solo al terminar. La salida
protegida se comparte mediante `useAbandonoBorrador` y `ConfirmarAbandono`.

La interpretación conjunta presenta el orden de palabras clave como historia,
con las estadísticas existentes de elementos, Mayores/Menores e invertidas.
El Historial incluye la cantidad de cartas y conserva la insignia física.
Los textos literales y las imágenes del mazo se mantienen sin cambios.

Netlify inyecta una insignia con posición fija y estilos inline que cubría los
últimos accesos inferiores en el sitio publicado. Se mantiene visible encima de
la barra; los avisos y el pie reservan espacio cuando existe ese iframe.
Una regla específica prevalece sobre su `bottom` inline sin ocultar la insignia.
La regresión reproduce el iframe en 360/430 px y comprueba los clics en la barra.

1. **Critique:** revisión del scaffold y primera pasada de la app completa;
   jerarquía editorial, seis rutas, estados y accesos sin menús ocultos.
2. **Simplify:** galería reutilizada en Guía y selección manual; una sola ficha,
   motor offline y vista de lectura para tiradas, escáner e historial.
3. **Layout:** cinco accesos inferiores, rejillas adaptables y diagrama de Cruz
   Celta con lista secuencial. Ornamentos recortados dentro de su propio escenario.
4. **Typeset:** tipografía local, títulos con contraste de estilos, lectura
   separada de metadatos y campos de 16 px para móvil.
5. **Polish:** reverso botánico, bordes finos, halo cálido, imágenes sin saltos,
   temas coherentes y firma de autoría en todas las rutas.
6. **Harden:** pruebas de red ausente, permisos denegados, caché, errores del
   proveedor, almacenamiento corrupto, foco y auditorías automatizadas.

## Escaneo continuo, ampliación y atribuciones

La captura automática muestra un progreso de estabilidad de un segundo, con el
botón manual disponible y una preferencia persistente. El marco se transforma a
coordenadas del video antes de capturar; sus esquinas y el destello son capas de
interfaz y nunca se dibujan en la foto. La vibración es opcional. Una foto oscura
o sin detalle ofrece repetir o analizar de todos modos; siempre se revisa antes
de analizar. Las candidatas reciben foco y desplazamiento suave, respetando
movimiento reducido. La incertidumbre y los empates se expresan en lenguaje claro.

El video permanece montado durante foto previa, candidatas y confirmación. En
una tirada con cámara activa, el mismo diálogo avanza a la siguiente posición y
anuncia la carta asignada. Cerrar, completar, apagar o salir detiene las pistas.
La selección manual conserva su cierre por posición y guía el foco a la próxima
ranura. El botón de captura automática sigue accesible también en la vista previa.

El Worker conserva el recorte como respaldo y prueba contorno, perspectiva,
giros, luz y detalle por bandas. Las referencias personales son firmas locales,
limitadas a tres por carta; nunca se guardan fotos. Los porcentajes expresan
parecido visual, sin presentarse como probabilidades de acierto.

Una lectura libre interpretada puede abrir de nuevo los editores compartidos.
Solo reinterpretar actualiza la entrada, con su ID y fecha originales. La IA
anterior se retira si cambia la secuencia. Cancelar conserva la versión guardada.
Créditos dispone de una ruta propia, enlaces desde Aprende y el pie, y mantiene
la firma de autoría. Sus enlaces externos usan únicamente las URLs proporcionadas.

La autoevaluación interna se mantiene en 94/100. Las nuevas verificaciones incluyen
captura con stream controlado, siete rutas en ambos temas y un banco sintético;
no reemplazan validación con cámaras y fotos reales de dispositivos móviles.

## Otro mazo con IA

Los tres métodos del identificador comparten cámara, vista previa, confirmación
y controles de duplicados. «Otro mazo (IA)» muestra el aviso de envío a Gemini a
tamaño de lectura antes de capturar o subir. En móvil, ocupa su propia fila del
selector. No activa la cámara por sí solo. El envío ocurre al usar la captura o
seleccionar un archivo. El JPEG se reduce antes de subir; no se guardan fotos.

El resultado muestra una sola equivalencia con la imagen original de Tarot of the
Unknown, sin sustituirla por el arte del mazo externo. La confianza se etiqueta
como orientativa. La confirmación conserva la orientación sugerida, con corrección
manual o derecho forzado según las invertidas. Una carta usada sigue explorable
para explicar su bloqueo, sin seleccionarse. La procedencia se guarda por carta;
la insignia del Historial refleja también tiradas que mezclan métodos.

El estado de análisis admite cancelar y cambiar de método; aborta la petición y
descarta respuestas tardías. Resultados y errores reciben foco con desplazamiento
respetuoso del movimiento reducido. La incertidumbre y los fallos ofrecen salidas
a la foto local y a la selección manual. La navegación conserva las safe areas.

## Cuatro enfoques y pregunta visible

Clásica, Sombra, Consejo y Lectura libre comparten opciones y descripciones en
`src/data/types.ts`. La misma descripción aparece bajo las pestañas offline y
bajo el selector de IA, asociada al control mediante `aria-describedby` y con
actualización discreta por `aria-live`. En móvil, las cuatro pestañas usan dos
columnas con objetivos de 44 px. Cada descripción puede envolver líneas.

El panel vuelve a mostrar la pregunta al comenzar la interpretación; sin pregunta
se identifica como lectura abierta. Lectura libre offline conserva las palabras
clave y el significado literal de cada orientación, con una pregunta reflexiva.
La voz conversada y la estructura de la IA se definen únicamente en el servidor.
Una versión nueva de caché evita recuperar el estilo anterior en consultas nuevas.

## Autoevaluación histórica

Evaluación interna de diseño; no constituye certificación externa de accesibilidad.
Cada criterio vale 20 puntos. La primera puntuación corresponde a la primera
pasada funcional, antes de corregir los hallazgos de navegador.

| Criterio                    |    Inicial |      Final |
| --------------------------- | ---------: | ---------: |
| Jerarquía visual            |         18 |         19 |
| Consistencia de componentes |         18 |         19 |
| Contrato de interacción     |         17 |         19 |
| Ergonomía móvil             |         14 |         19 |
| Accesibilidad WCAG AA       |         16 |         18 |
| **Total**                   | **83/100** | **94/100** |

Hallazgos corregidos: desbordamiento de órbitas decorativas en 360/390/768 px,
opacidad del contador seleccionado que reducía el contraste en tema claro,
nombre del frente accesible antes de revelar, bloqueo de scroll entre modales
anidados, validación de caché y fechas corruptas, y duplicados del manifiesto de
precache. Las pruebas verifican seis rutas en cinco tamaños, ambos temas,
objetivos táctiles y reglas AA de axe en 360 y 430 px.

Los puntos restantes reflejan límites de validación: no se ha probado en hardware
iOS/Android real ni con una persona usuaria de tecnología asistiva. El escáner es
heurístico y requiere confirmar siempre la carta.

## Refinamiento con la distribución oficial de Impeccable

La revisión de diciembre de 2026 instala la skill oficial sin modificarla y
separa dos evaluaciones independientes: diseño visual y evidencia técnica.
El detalle y las puntuaciones están en `VERIFICACION-IMPECCABLE.md`; la
«autoevaluación histórica» anterior corresponde a otra metodología y no es
comparable con las diez heurísticas de esta revisión.

La escala se centraliza en `--text-body`, `--text-label` y `--text-eyebrow`.
`--control-border` da contraste a los límites funcionales en ambos temas;
`--border` conserva la sutileza de los marcos decorativos. La guía móvil usa dos
columnas para mantener el arte y las etiquetas legibles. Los diálogos mantienen
su cabecera al desplazar y el visor de referencias conserva su estructura propia.

La instrucción existente de Inicio precede al reverso en móvil. La acción de
activar la cámara precede al marco únicamente cuando está inactiva. La captura,
los permisos y el procesamiento no cambian. El mismo aviso de guardado se
presenta en un espacio del resultado, con un solo anuncio y el mismo cierre.
Los nombres accesibles incorporan las etiquetas visibles y los números del mapa.
La ampliación de texto al 200 % y los colores forzados conservan los controles.
