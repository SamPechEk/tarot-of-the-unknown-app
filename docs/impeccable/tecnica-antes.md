# Assessment B — evidencia técnica inicial, independiente y de solo lectura

Target: `/workspace/tarot-of-the-unknown-app/src/`, servido por la app existente `http://localhost:3000` (API 3001). Assessment B no leyó ni recibió hallazgos de Assessment A. No se ejecutó `context` ni un segundo `detect` de código. No hubo cambios en código de producto, `public/`, `cartas.json` ni lógica. Las mediciones terminaron antes de autorizar al agente principal a editar CSS; este documento describe únicamente el estado inicial.

## Detector CLI

Comando real, una vez:

```sh
IMPECCABLE_HOME=/tmp/totu-impeccable DO_NOT_TRACK=1 .agents/skills/impeccable/scripts/impeccable detect --json src/ > /tmp/totu-impeccable-detect-inicial.json
```

Exit **2**, que significa hallazgos y no fallo de ejecución. **2 hallazgos**, una regla, un archivo, ambos `warning` / `slop`:

| Regla           | Archivo absoluto                                    | Línea inicial | Fragmento            |
| --------------- | --------------------------------------------------- | ------------: | -------------------- |
| `overused-font` | `/workspace/tarot-of-the-unknown-app/src/index.css` |            31 | `font-family: Inter` |
| `overused-font` | `/workspace/tarot-of-the-unknown-app/src/index.css` |          3076 | `font-family: Inter` |

**Falsos positivos frente al brief: ambos.** DESIGN.md exige Cormorant Garamond para títulos e Inter para lectura y controles. Sustituir Inter o la serif editorial por seguir el detector violaría la dirección aprobada. El detector estático no halló otras reglas, pero esto no evalúa composición ni declara la UI limpia.

## Cobertura real de navegador

Playwright headless con `/usr/bin/chromium`, viewport móvil táctil, movimiento reducido y contextos locales aislados. Se creó una página nueva para cada ruta/target. No se abrió una ventana visible, preview ni pestaña para el usuario. Se bloquearon service workers de estos contextos de prueba para observar la app local actual.

Se completaron **47 estados con axe + geometría**:

| Estado                                                                       |                       Combinaciones | Resultado                    |
| ---------------------------------------------------------------------------- | ----------------------------------: | ---------------------------- |
| Inicio, Guía, Tiradas, Escanear, Historial vacío, Aprende, Créditos y Manual | 8 × 360/430 × oscuro/claro = **32** | Todas medidas                |
| Historial con lectura local de tres cartas                                   |                               **4** | Todas medidas                |
| Lectura reabierta desde Historial, tres cartas                               |                               **4** | Todas medidas                |
| Compartir desde Historial, tres cartas                                       |                               **3** | 360 oscuro/claro y 430 claro |
| Lectura Cruz Celta local de diez cartas y pregunta de 300 caracteres         |                               **2** | 360 oscuro, 430 claro        |
| Compartir esa Cruz Celta                                                     |                               **2** | 360 oscuro, 430 claro        |

La cuarta configuración de compartir, **430 oscuro**, tuvo un timeout instrumental al localizar el botón después de una secuencia de Tab. Se repitió el flujo aisladamente en la misma configuración y se abrió/generó la imagen con éxito; el problema **no se reprodujo**. Esa repetición conserva evidencia de foco y éxito, pero **no se debe contar como un escaneo axe adicional de la vista Compartir**. No se atribuye este timeout al producto.

Las lecturas de prueba usaron IDs/imágenes reales de `src/data/cartas.json`, almacenadas únicamente en localStorage de los contextos efímeros. `/api/interpretar` fue interceptada con una respuesta local identificada como `assessment-b-local`: no se enviaron preguntas o cartas a Gemini. Se verificó la descarga de PNG en las tres combinaciones principales que completaron el flujo. Esas imágenes y capturas están en `/tmp/totu-impeccable-b/`.

## axe: resultados exactos y límites

Tags usados: **`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`**. La cobertura AA incluye los criterios de nivel A. Esto es más amplio que la selección de tags de las pruebas e2e existentes, que omiten `wcag21a`.

**18 ocurrencias de reglas violadas / 368 ocurrencias de nodos**, todas de **`label-content-name-mismatch`**, WCAG **2.5.3 Label in Name, nivel A** (impacto reportado por axe: `serious`). Son cuatro patrones de componente repetidos por viewport/tema, no 368 defectos distintos:

| Superficie                      | Nodos por configuración | Configuraciones | Ocurrencias de nodo | Fuente inicial                                                      |
| ------------------------------- | ----------------------: | --------------: | ------------------: | ------------------------------------------------------------------- |
| Guía: tarjetas                  |                      78 |               4 |             **312** | `src/components/tarot/GaleriaCartas.tsx:56`, texto visible en 69–73 |
| Aprende: tarjetas de referencia |                       6 |               4 |              **24** | `src/components/tarot/TarjetaImagen.tsx:14`, texto visible en 18–20 |
| Créditos: tarjetas extra        |                       2 |               4 |               **8** | mismo `TarjetaImagen.tsx:14`                                        |
| Historial: botón de lectura     |                       1 |               4 |               **4** | `src/pages/HistorialPage.tsx:63`, texto visible en 80–96            |
| Cruz Celta: posiciones 1…10     |                      10 |               2 |              **20** | `src/components/tarot/LecturaView.tsx:130`, número visible en 142   |
| **Total**                       |                         |                 |             **368** |                                                                     |

**B1 · P2, nombres accesibles y texto visible.** Ejemplos: una posición muestra `1` pero se llama solamente `La situación`; el historial muestra `Volver a la lectura` y la pregunta pero se llama `Reabrir Pasado · Presente · Futuro del 8/12/2026`. Las tarjetas de referencia muestran además `Toca para ampliar`, omitido por el `aria-label`. La galería sí conserva el título principal de la carta en su nombre, por lo que no debe describirse como ausencia total de nombre; axe detecta que el resto del texto visible del botón no forma parte de ese nombre. El desajuste es claro en Cruz Celta y en la llamada visible de Historial; el impacto de los metadatos de las tarjetas debe revisarse con criterio de etiquetado, sin repetir mecánicamente toda su prosa. Corregir vinculando los textos que constituyen la etiqueta mediante `aria-labelledby` o usando el nombre nativo del contenido; conservar la función y la descripción de cada control. En Cruz Celta incluir el número visible, p. ej. `1. La situación`.

No hubo otras reglas marcadas como violación. **Esto no certifica contraste ni conformidad AA completa.** Hubo además **47 resultados de regla `incomplete`**, con esta distribución:

| Regla que requiere revisión | Ocurrencias de regla | Ocurrencias de nodos | Tratamiento                                                                                                                                                              |
| --------------------------- | -------------------: | -------------------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `color-contrast`            |               **41** |             **2268** | Gradientes, pseudoelementos, solapamientos y ornamentos impiden resolver automáticamente el fondo. No convertir en 2268 fallos, ni afirmar que todos los textos pasaron. |
| `video-caption`             |                **4** |                **4** | Vista previa de cámara sin contenido audiovisual hablado; aviso no aplicable a este uso. No es un vídeo editorial al que falten subtítulos.                              |
| `aria-prohibited-attr`      |                **2** |                **2** | `.celtic-diagram` usa `aria-label` en un `div` genérico sin rol; revisión técnica válida, no fallo de axe confirmado.                                                    |

**B2 · P3, agrupación de Cruz Celta.** En `src/components/tarot/LecturaView.tsx:124`, dar a `.celtic-diagram` un rol apropiado de grupo si se quiere conservar el nombre `Posiciones de la Cruz Celta`. Es un hallazgo manual respaldado por `incomplete`, no una regla fallida adicional.

Los pares planos de tokens del DESIGN inicial sí superan 4.5:1: texto oscuro/fondo **15.13:1**, texto secundario oscuro/superficie **7.32:1**, texto claro/fondo **10.96:1**, secundario claro/superficie **5.27:1**, acento oscuro/superficie **7.43:1**, acento claro/superficie **5.56:1** e ink/botón ámbar **6.57:1**. Estos cálculos apoyan la paleta, pero no reemplazan las composiciones reales que axe dejó pendientes.

## Ergonomía, overflow y foco

- **589 instancias de botones** y **1183 instancias de controles/enlaces** medidos en los 47 estados. **0 botones menores de 44×44**, **0 controles/enlaces visibles menores de 44×44**. Se excluyeron el skip-link oculto y los campos file ocultos, y se midió solo el diálogo activo cuando existía uno. No se midieron todos los estados posibles del escáner/cámara.
- **0/47 documentos con scroll horizontal** y **0 diálogos con scrollWidth mayor que clientWidth**. Los anchos de documento fueron exactamente 360/430 px según viewport. Esto cubre Manual completo en el DOM, no solo su portada, e incluye los diálogos de lectura/compartir y las diez posiciones.
- **108 pasos Tab** en Inicio, Escanear y Manual (9 × 3 rutas × 4 configuraciones): todos los focos muestreados tuvieron outline sólido. El skip-link funciona como primer control visible al enfocarlo.
- La carta diaria recibió foco en `.daily-reading` tras descubrirla en las cuatro configuraciones. Su señal visual es el borde ámbar, no un outline; no debe contarse como foco ausente porque `outline` sea `none`.
- La ficha de Guía restauró el foco al botón de carta en **4/4** configuraciones.
- Los tres flujos principales completos de Historial → Compartir → volver → cerrar restauraron el foco a **Compartir lectura** y después a **`.history-open` en 3/3**. El resultado de compartir recibió foco en `.share-result` y mostró outline sólido de 1 px.
- Se recorrieron controles de los diálogos con Tab. No se alcanzaron controles interactivos del fondo. Chromium pasa temporalmente por `document.body` al transferir foco a sus controles de navegador; no se interpreta ese estado por sí solo como escape interactivo del modal.
- Manual dirigió el foco a `#mapa` y después al primer capítulo en cuatro configuraciones, con outline ámbar sólido. Que una sección larga no quepa entera en el viewport no es pérdida de foco.

### Safe areas

El HTML inicial tiene `viewport-fit=cover`. El CSS inicial usa `env(safe-area-inset-top)` en `.topbar`, `env(safe-area-inset-bottom)` en `.bottom-nav`, padding adicional del footer y del sheet móvil. En Chromium headless los insets efectivos fueron **0 px**. La barra inferior tuvo **71 px de alto** y cada destino **70 px de alto**, anchos aproximados **70.4 px** a 360 y **84.4 px** a 430; no dejó separación accidental respecto al borde inferior.

Se intentó emular top 24 / bottom 34 con CDP `Emulation.setSafeAreaInsets`, pero este Chromium respondió **“wasn't found”**. Por tanto, safe areas están respaldadas por el código y el comportamiento con insets cero; **no se verificaron físicamente un notch ni el home indicator iOS**. No existe evidencia de un fallo actual de safe area.

## Detector visual / overlay

Preflight mutable real aprobado: se cambió/restauró temporalmente `document.title`, se añadió un `<script>` y se comprobó su ejecución. Posteriormente se inició un live server separado en 8400, se inyectó `http://localhost:8400/detect.js` en páginas headless nuevas y se esperó ~3 s.

La inyección fue exitosa y el detector **sí corrió dentro de las cinco páginas**. Los mensajes reales de consola fueron:

| Ruta (360 oscuro) | Consola `[impeccable] … anti-patterns found` | Elementos de etiqueta de overlay |
| ----------------- | -------------------------------------------: | -------------------------------: |
| `/`               |                                       **18** |                               17 |
| `/guia`           |                                      **104** |                              103 |
| `/tiradas`        |                                       **23** |                               22 |
| `/escanear`       |                                       **19** |                               18 |
| `/manual`         |                                       **70** |                               69 |

Total bruto de consola **234**, con controles compartidos y repeticiones por ruta. **No son 234 defectos únicos.** Algunas etiquetas agrupan reglas y los números de elementos de overlay no son intercambiables con los conteos de consola. Los JSON conservan ambos valores en bruto.

Etiquetas observadas, por nombre de regla visual:

| Ruta     | Etiquetas/reglas observadas                                                                                                                                                   |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inicio   | `undersized functional text` ×14; `italic serif display headline` ×1; `unbalanced heading` ×1; `tiny body text` ×1                                                            |
| Guía     | `undersized functional text` ×101; `straggler` ×1; `tiny body text` ×1                                                                                                        |
| Tiradas  | `undersized functional text` ×21; `tiny body text` ×1                                                                                                                         |
| Escanear | `undersized functional text` ×13; `tiny body text` ×4; `straggler` ×2                                                                                                         |
| Manual   | `undersized functional text` ×12; `italic serif display headline` ×1; `tiny body text` ×15; `straggler` ×33; `unbalanced heading` ×7; `cramped padding` ×1; `nested cards` ×1 |

Esta tabla enumera textos de etiquetas renderizadas; no pretende reconstruir todos los objetos internos del detector visual ni asignarles ubicaciones de fuente que el runtime no proporciona.

**B3 · P2, texto funcional pequeño confirmado en el render inicial.** El volumen de `undersized functional text` tiene apoyo concreto: navegación móvil a **0.58rem / 9.28 px**, metadatos de Guía a **0.43rem / 6.88 px**, chips de filtro a **0.64rem / 10.24 px**, y aviso de privacidad de Compartir a **9.76 px** (este último tamaño también aparece en el JSON de axe). No confundir tamaño del hit target con legibilidad del texto: los botones superan 44 px pero estas etiquetas siguen siendo pequeñas. Aumentar lectura/etiquetas funcionales, conservando Inter y Cormorant Garamond, es una mejora compatible con el brief. Las capturas iniciales están conservadas.

**Falsos positivos/juicio visual:** `italic serif display headline` contradice directamente la serif editorial aprobada y no justifica reemplazarla. `straggler` y `unbalanced heading` son señales de composición que requieren valoración humana, no errores AA ni motivos suficientes para cambiar los títulos. `nested cards` y `cramped padding` sin evidencia de una tarea bloqueada no se elevan a hallazgos de producto por la etiqueta sola.

**No hay overlay visible para el usuario.** Por instrucción explícita, todo se ejecutó headless, sin pestaña `[Human]`, ventana visible ni preview. Sería incorrecto decir que el usuario puede revisar ahora marcas en su navegador.

## Archivos de evidencia

- `/tmp/totu-impeccable-detect-inicial.json` — dos hallazgos CLI completos, con reglas y ubicaciones.
- `/tmp/totu-impeccable-browser-inicial.json` — 47 estados, axe completo de violations/incomplete, geometría, foco y un timeout instrumental.
- `/tmp/totu-impeccable-b-summary-inicial.json` — conteos derivados y matriz compacta.
- `/tmp/totu-impeccable-preflight.json` — mutación y ejecución de script verificadas.
- `/tmp/totu-impeccable-overlay-inicial.json` — inyección, globals, elementos, respuestas y conteos de consola en cinco rutas.
- `/tmp/totu-impeccable-overlay-details-inicial.json` — etiquetas visuales completas y mensajes conservados.
- `/tmp/totu-impeccable-safeareas-inicial.json` — geometría y limitación CDP observada.
- `/tmp/totu-impeccable-focus-repro-inicial.json` — repetición aislada 430 oscuro del flujo local, exitosa.
- `/tmp/totu-impeccable-b/` — capturas iniciales y tres descargas de PNG de la app.
- `/tmp/totu-impeccable-live-cleanup.log` — cierre de live-server.
- `/tmp/totu-b-audit.mjs` y scripts `/tmp/totu-b-*.mjs` — conservados como evidencia reproducible; no forman parte del repo.

## Cierre de ejecución

Todos los procesos de navegador de esta evaluación terminaron. El live server se detuvo con **`live-server stop --keep-inject`**; nunca se usó el stop que elimina inyección del HTML. No se arrancó ni se detuvo la app de 3000 o la API 3001. No se escribieron snapshots de critique ni estado de producto en el repo. Los JSON, capturas y scripts `/tmp` se conservan deliberadamente como evidencia solicitada. El agente principal ejecutará su detector `--changed` final; B no lo duplicó.

Limitaciones concretas: hardware iOS/Android no probado, safe-area CDP no disponible, contraste real parcialmente `incomplete`, un estado Compartir 430 oscuro sin axe persistido aunque el flujo se reprodujo exitosamente, y cámara/servicio Gemini reales fuera de esta prueba local. No hay reclamación de certificación AA.

Questions skipped: delegated read-only run.
