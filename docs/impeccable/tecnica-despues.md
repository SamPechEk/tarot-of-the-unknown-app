# Addendum de cierre — 2026-12-08 17:39:15 UTC

**BF1 y BF2 cerrados tras medición focal nueva.** No aparecen fallos nuevos en este alcance. Este addendum es el estado vigente; el informe de 48 estados que se conserva debajo es la pasada anterior inmediata. Sus apartados «pendientes» describen el estado antes de estas últimas correcciones.

SHA-256 de `src/index.css` evaluado: **`6a3b303de4850e8f141cb3b37b9564b8cf468abea8a78a09cb73b827d9dd97c3`**. Los SHA de los cuatro CSS están en `/tmp/totu-impeccable-cierre-focal.json`.

Se comprobaron Guía y Tiradas a **360 y 430 px, oscuro y claro**, mediante estilos computados y composición de color/opacidad. Se contrastó también el estado seleccionado de Clásica en una Cruz Celta local de diez cartas. No se repitieron los 48 estados axe, ni `context`, detector CLI, overlay o auditoría general. La matriz completa anterior se conserva con **48 estados / 0 violaciones axe / 0 errores instrumentales**; esta pasada añade comprobaciones focales posteriores a los últimos cambios.

## BF1 cerrado — placeholders

En las cuatro configuraciones, `opacity` computada es **1**. Guía mide **14 px** y la pregunta de Tiradas **16 px**.

| Placeholder         | Contraste oscuro | Contraste claro | Anchos probados |
| ------------------- | ---------------: | --------------: | --------------- |
| Guía                |      **8.095:1** |     **5.478:1** | 360 y 430       |
| Pregunta de Tiradas |      **9.224:1** |     **5.996:1** | 360 y 430       |

Todos superan **4.5:1**. Se usaron los fondos y colores computados de cada elemento, con la opacidad real del pseudoelemento.

## BF2 cerrado — pestaña seleccionada

El borde computado ahora es `rgb(230,185,111)` en oscuro y `rgb(119,80,28)` en claro. El selector de origen de Tiradas y Clásica en la lectura dan:

| Medida                               |      Oscuro |       Claro |
| ------------------------------------ | ----------: | ----------: |
| Borde seleccionado contra su relleno | **6.046:1** | **5.008:1** |
| Texto seleccionado contra su relleno | **6.046:1** | **5.008:1** |

Se verifica en 360 y 430. El selector de origen tiene además **peso computado 600**, que refuerza la selección junto al borde. Captura revisada: `/tmp/totu-impeccable-b-cierre/Tiradas-contraste.png`. Ambos hallazgos quedan cerrados sin sustituir las fuentes del brief.

## Repetición focal con texto al 200 %

Método idéntico a la regresión del proyecto: `document.documentElement.style.fontSize = '200%'`, tamaño raíz computado **32 px**. Esto prueba ampliación del texto; no se presenta como zoom físico del navegador ni prueba de hardware móvil.

- Guía y lectura Cruz Celta local en **360/430 × oscuro/claro = 8 estados ampliados**: **0 documentos con scroll horizontal**, **0 controles visibles menores de 44×44** y **0 overflow horizontal en los diálogos**.
- «La Sacerdotisa» y los cuatro «Caballero…» usan `overflow-wrap: anywhere`. A 360, tarjetas con `scrollWidth = clientWidth = 154 px`; ancho máximo de línea de La Sacerdotisa **153.828 px**, y de Caballero **138.844 px**. A 430, tarjetas **184 px**, líneas máximas **163.969 / 182.703 px**. El texto envuelve dentro de su tarjeta.
- Cruz Celta al 200 %: diálogo con `scrollWidth = clientWidth` **358 px** a 360 y **428 px** a 430. Diagrama con ancho/scrollWidth/clientWidth **308 px** y **340 px** respectivamente. Los diez controles se conservan sin desbordamiento horizontal.

Esta prueba focal no amplía la afirmación de conformidad AA: se mantienen las limitaciones de `color-contrast incomplete`, safe areas físicas y hardware documentadas en la pasada anterior.

## Bytes definitivos tras el build del agente principal

Medidos sin regenerar assets por B el **2026-12-08 17:38:54 UTC**. El build existente es de **17:37:44–17:37:46 UTC**, posterior al último CSS fuente (**17:36:52 UTC**); `distCSSOlderThanSource` es **false**.

| Artefacto final existente                         |         Bytes | Gzip nivel 9 |
| ------------------------------------------------- | ------------: | -----------: |
| `dist/assets/index-qKo5YEtf.css`                  |    **76,658** |   **16,053** |
| `dist/assets/index-BoD27Hcz.js`                   |   **423,842** |  **127,249** |
| `dist/assets/scanner.worker-DsCayCoh.js`          | **1,159,467** |  **199,837** |
| `dist/assets/workbox-window.prod.es5-Bd17z0YL.js` |     **5,653** |    **2,199** |
| `dist/sw.js`                                      |     **9,461** |    **3,732** |
| `dist/workbox-dcde9eb3.js`                        |    **21,434** |    **7,308** |
| **Total JS**                                      | **1,619,857** |  **340,325** |

CSS fuente total: **78,603 bytes**; `src/index.css` **62,914**. La medición anterior de bytes se conserva como intermedia, no se sobrescribió.

Evidencia nueva: `/tmp/totu-impeccable-cierre-focal.json`, `/tmp/totu-impeccable-cierre-resumen.json`, `/tmp/totu-impeccable-bytes-cierre.json`, capturas en `/tmp/totu-impeccable-b-cierre/`, scripts `/tmp/totu-b-cierre-focal.mjs` y `/tmp/totu-b-bytes-cierre.mjs`. **0 errores instrumentales**. Todos los navegadores finalizaron. No se modificó UI, pruebas, assets ni otros archivos del repo.

Questions skipped: delegated read-only run.

---

# Pasada anterior inmediata — conservada como evidencia

# Assessment B final — auditoría independiente de solo lectura

Evaluación realizada sin leer Assessment A final ni modificar producto/assets. App existente `http://localhost:3000`, API 3001; Chromium `/usr/bin/chromium`, `headless: true`, `--no-sandbox`. No se ejecutó `context`, `detect` CLI ni `--changed`; este último corresponde al agente principal. Los archivos iniciales no se sobrescribieron.

**Resultado:** la matriz completa termina con **0 violaciones axe en 48 estados**, **0 controles menores de 44×44**, **0 desbordamientos horizontales** y **0 errores instrumentales**. Los desajustes de nombres accesibles del estado inicial quedaron resueltos. La comprobación manual de color encuentra **dos ajustes de contraste pendientes** (placeholders en claro y delimitación de pestaña seleccionada); por ello este resultado **no debe presentarse como conformidad AA completa**.

## Matriz y resultados exactos

Tags axe: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`.

| Estados                                                                                              | Cantidad | axe violations |
| ---------------------------------------------------------------------------------------------------- | -------: | -------------: |
| Inicio, Guía, Tiradas, Escanear, Historial vacío, Aprende, Créditos, Manual × 360/430 × oscuro/claro |   **32** |          **0** |
| Historial con lectura local de tres cartas × cuatro configuraciones                                  |    **4** |          **0** |
| Lectura reabierta desde Historial × cuatro configuraciones                                           |    **4** |          **0** |
| Compartir desde Historial × cuatro configuraciones                                                   |    **4** |          **0** |
| Lectura local de diez cartas / Cruz Celta, 360 oscuro y 430 claro                                    |    **2** |          **0** |
| Compartir esa Cruz Celta, 360 oscuro y 430 claro                                                     |    **2** |          **0** |
| **Total**                                                                                            |   **48** |          **0** |

Se usaron páginas/contextos nuevos, datos locales efímeros de cartas reales y respuesta interceptada de `/api/interpretar`; no se mandaron preguntas o cartas a Gemini. Los selectores `.history-open` y `.share-reading button` completaron **4/4** flujos principales de compartir, con descarga real del PNG. El timeout instrumental anterior no se repitió.

**592 instancias de botones**, **1186 instancias de controles/enlaces**, **0 menores de 44×44 px**. Se excluyeron controles ocultos y el skip-link cuando está oculto; en modales se evaluó el diálogo superior. **0/48 documentos** con `scrollWidth > innerWidth`, **0 diálogos** con desbordamiento horizontal, **0 marcos/tablas/contenedores medidos** con `scrollWidth > clientWidth + 1`. La revisión incluye tablas del Manual, `.camera-viewport`, `.celtic-diagram` y `.sheet-inner`.

## Correcciones confirmadas

- `label-content-name-mismatch`: **18 ocurrencias de regla / 368 ocurrencias de nodos inicialmente → 0 / 0**. Guía (78 tarjetas por configuración), seis referencias de Aprende, dos tarjetas de Créditos, botón de Historial y diez posiciones de Cruz Celta quedan sin esa violación.
- `aria-prohibited-attr` de `.celtic-diagram`: el aviso inicial desaparece con el rol de grupo. No aparece en `violations` ni en `incomplete` final.
- Controles y texto seleccionado: los bordes exteriores de los controles muestreados alcanzan como mínimo **3.245:1** contra su fondo exterior. El texto de estados seleccionados medidos tiene mínimo **5.008:1**. La advertencia sobre el borde interior de la pestaña seleccionada se describe separadamente abajo.
- Ficha de Guía: foco restaurado en **4/4** configuraciones.
- Historial → Compartir → volver → cerrar: foco restaurado primero en Compartir y después en `.history-open` en **4/4** configuraciones. El resultado de compartir recibe foco con señal visual.
- En **108 pasos Tab** muestreados en Inicio, Manual y Escanear, los controles enfocados tienen outline sólido. Manual enfoca mapa/capítulo y la carta diaria enfoca el contenido revelado.
- Prueba focal adicional tras congelar CSS: el botón de cerrar se mantiene visible al llevar el diálogo de lectura hasta su final en **4/4** configuraciones. Cierre **44×48 px**; diálogo sin scroll horizontal.
- Aviso real de guardado: **un toast / un host**, situado en `.reading-status` con `position: static`, después de las cartas y antes de Compartir, **4/4**. El historial contiene una sola lectura. No duplica avisos ni se superpone a las cartas.
- Cámara apagada: el control para abrir cámara aparece antes del marco, **4/4**. Marcos de **286 px** de ancho a 360 y **348 px** a 430, sin overflow. La última posición de `.camera-instruction` (`top: 43%`) se midió después de congelar CSS. Las cajas rectangulares de instrucción y esquinas se intersecan parcialmente, pero la captura centrada muestra los glifos separados de las líneas del marco: **no se eleva esa intersección de cajas a un defecto visual**. Véase `/tmp/totu-impeccable-b-final/camera-marco-detalle-centrado.png`.

El último ajuste de CSS durante la matriz solo movía esa instrucción de cámara; se volvió a medir la cámara en las cuatro configuraciones tras congelarlo. El ajuste ARIA adicional para cartas usadas no cambió los handlers ni las geometrías. Esta evaluación no ensaya la cámara real ni todos los estados de cartas duplicadas.

## Dos hallazgos manuales de contraste pendientes

### BF1 · P2 — placeholders en tema claro por debajo de 4.5:1

Fuente: `/workspace/tarot-of-the-unknown-app/src/index.css:748`–751 (`input::placeholder, textarea::placeholder`, `color: var(--muted); opacity: 0.8`).

| Placeholder / claro                                 | Tamaño computado | Fondo computado    | Texto nominal   | Opacidad | Contraste efectivo |
| --------------------------------------------------- | ---------------: | ------------------ | --------------- | -------: | -----------------: |
| Guía: «Busca una carta, un personaje, una palabra…» |     **12.48 px** | `rgb(238,231,214)` | `rgb(78,96,79)` |  **0.8** |        **3.622:1** |
| Tiradas: «¿Qué me gustaría comprender hoy?»         |        **16 px** | `rgb(247,241,227)` | `rgb(78,96,79)` |  **0.8** |        **3.853:1** |

Se reproduce a **360 y 430** en claro. El cálculo compone realmente la opacidad del pseudoelemento sobre el fondo plano medido y aplica luminancia WCAG. No se usa solo el token nominal. El placeholder de Guía en oscuro da **5.726:1**.

**Corrección concreta:** usar `opacity: 1` para placeholders conservando `--muted`, o un color que garantice 4.5:1 después de componer su opacidad. La opacidad 1 conserva el sistema de color y supera el umbral en ambos fondos claros. Los 12.48 px de Guía proceden además de la regla móvil específica de placeholder; no son 14 px aunque la escala general de etiquetas sí lo sea.

### BF2 · P2 — señal visual débil de pestaña seleccionada

Fuente: `/workspace/tarot-of-the-unknown-app/src/index.css:967` (`.tabs [aria-pressed='true']`). Afecta al selector de origen de Tiradas, métodos de Escanear y enfoque de interpretación en la lectura.

El texto seleccionado sí tiene buen contraste, pero el borde de la pestaña seleccionada conserva `--border` translúcido:

| Tema   | Borde seleccionado computado | Borde contra relleno | Relleno seleccionado contra contenedor |
| ------ | ---------------------------- | -------------------: | -------------------------------------: |
| Oscuro | `rgba(124,142,107,0.333)`    |          **1.482:1** |                            **1.359:1** |
| Claro  | `rgba(97,116,82,0.333)`      |          **1.446:1** |                            **1.154:1** |

El foco no es la señal de selección permanente. En reposo, ambos botones tienen peso **400**, sin subrayado; la selección depende de esos cambios de color/relleno. `aria-pressed` informa a tecnología asistiva, pero la diferencia visual sigue siendo tenue. **Corrección concreta:** borde o indicador permanente con `var(--accent)` (su contraste con el relleno medido sería **6.046:1 oscuro / 5.008:1 claro**) y, de ser necesario, una marca de selección además del color. Es una observación manual sobre la identificación visual del estado, no una nueva violación emitida por axe.

## Contraste: lo que sí se pudo resolver y lo pendiente

Los pares planos de tokens conservan ratios altos: tinta oscura/fondo **15.13:1**, secundario oscuro/superficie **7.32:1**, tinta clara/fondo **10.96:1**, secundario claro/superficie **5.27:1**, acento oscuro/superficie **7.43:1**, acento claro/superficie **5.56:1**, tinta de botón/ámbar **6.57:1**. Las medidas de placeholders arriba muestran por qué no basta comparar tokens sin opacidad.

axe deja estos `incomplete`:

| Regla            | Ocurrencias de regla | Ocurrencias de nodos | Motivo                                                                                                                                      |
| ---------------- | -------------------: | -------------------: | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `color-contrast` |               **42** |             **2278** | Gradientes, pseudoelementos, elementos superpuestos y ornamentos impiden resolver el fondo automáticamente. No son 2278 fallos confirmados. |
| `video-caption`  |                **4** |                **4** | Preview de cámara sin audio narrativo; el aviso de subtítulos no aplica a ese uso.                                                          |

No hay `aria-prohibited-attr` pendiente final. Los datos completos de cada nodo están en el JSON. No se afirma que todos los contrastes compuestos, el hardware con notch o toda la aplicación cumplan AA.

## Overlay visual final

Preflight mutable repetido con éxito: título cambiado/restaurado y script añadido/ejecutado. Inyección real de `detect.js` en cinco páginas headless, con espera de ~3 s. Conteos exactos de consola a 360 oscuro:

| Ruta                 | Inicial |  Final |
| -------------------- | ------: | -----: |
| Inicio               |      18 |  **6** |
| Guía                 |     104 |  **3** |
| Tiradas              |      23 |  **7** |
| Escanear             |      19 |  **3** |
| Manual               |      70 | **49** |
| Total bruto repetido |     234 | **68** |

Estos son conteos de advertencias por página, no defectos únicos ni puntuación de calidad. Las etiquetas finales incluyen `italic serif display headline`, `hero eyebrow / pill chip`, `kicker / eyebrow label above heading`, `straggler`, `unbalanced heading`, `wide letter spacing on body text`, `nested cards`, `cramped padding` y algunas `undersized functional text`.

Las serif/cursivas editoriales e Inter siguen siendo compromisos del brief, por lo que sus avisos no justifican sustituir las fuentes. Eyebrows, anchos y saltos requieren juicio de composición; no son automáticamente incumplimientos. Las etiquetas y mensajes crudos se conservan para contrastarlos con A sin atribuirles gravedad inventada.

**No hay overlay visible para el usuario:** no se abrió ventana, preview ni pestaña `[Human]`. El detector se ejecutó en headless. Live server 8400 terminado con `live-server stop --keep-inject`; la app/API existentes no se arrancaron ni detuvieron.

## Bytes medidos sin regenerar assets

Medición: **2026-12-08 17:34:07 UTC**. `gzip` nivel 9 para comparación reproducible.

| Archivo existente                                 |         Bytes |  Gzip bytes |
| ------------------------------------------------- | ------------: | ----------: |
| `dist/assets/index-dNjWoJ5F.css`                  |    **76,523** |  **16,029** |
| `dist/assets/index-BJ74nnTE.js`                   |   **423,801** | **127,229** |
| `dist/assets/scanner.worker-DsCayCoh.js`          | **1,159,467** | **199,837** |
| `dist/assets/workbox-window.prod.es5-Bd17z0YL.js` |     **5,653** |   **2,199** |
| `dist/sw.js`                                      |     **9,461** |   **3,730** |
| `dist/workbox-dcde9eb3.js`                        |    **21,434** |   **7,308** |
| **Todos los JS anteriores**                       | **1,619,816** | **340,303** |

CSS fuente total: **78,511 bytes** en cuatro archivos (index **62,822**, compartir **1,541**, tarjetasMazo **3,363**, manual **10,785**).

**Proveniencia:** el `dist` existente se generó a las 17:30, antes del último movimiento de cámara y del ajuste ARIA de cartas usadas. Es una medición del artefacto existente, no una afirmación de que ese bundle contiene el último source. B no ejecutó build ni regeneró imágenes/datos/assets. `/tmp/totu-b-bytes-final.mjs` permite volver a medir tras el build autorizado del agente principal.

## Evidencia y cierre

- `/tmp/totu-impeccable-browser-final.json`: los 48 estados, axe, geometría, contrastes calculados, foco y descargas.
- `/tmp/totu-impeccable-b-summary-final.json`: totales derivados, fronteras de controles, placeholders, selección y flujos.
- `/tmp/totu-impeccable-focused-final.json`: cámara congelada, guardado con un aviso y cierre sticky en cuatro configuraciones; incluye SHA-256 del CSS usado.
- `/tmp/totu-impeccable-overlay-final.json`: mensajes y etiquetas de detector visual.
- `/tmp/totu-impeccable-preflight-final.json`: preflight mutable real.
- `/tmp/totu-impeccable-live-cleanup-final.log`: live server detenido.
- `/tmp/totu-impeccable-bytes-final.json`: bytes, gzip y timestamps sin rebuild.
- `/tmp/totu-impeccable-b-final/`: capturas y cuatro PNG descargados desde la app.
- Scripts reproducibles en `/tmp/totu-b-audit-final.mjs`, `/tmp/totu-b-focused-final.mjs`, `/tmp/totu-b-overlay-final.mjs`, `/tmp/totu-b-bytes-final.mjs`.

Todos los navegadores de B finalizaron. No se creó script ni snapshot dentro del repo. Se retuvieron las evidencias `/tmp` solicitadas. La prueba de safe areas físicas sigue limitada por Chromium headless: los insets efectivos son cero y el intento inicial de emulación CDP no estaba soportado; el código mantiene `viewport-fit=cover` y padding con `env(safe-area-inset-*)`.

Questions skipped: delegated read-only run.

## Cierre de la integración y regresión completa

Después del addendum independiente se corrigió también la atenuación de hover
que dejaba «Abandonar tirada» en 4.39:1 sobre crema; el mismo recorrido se
comprobó con axe sin violaciones. La prueba de texto ampliado de las ocho rutas
detectó y verificó el símbolo girado de Aprende y el mínimo intrínseco de la
rejilla del Manual. Ninguna corrección cambia una acción, ruta o texto visible.

La ejecución completa posterior terminó con **95 e2e pasadas, 1 omitida y 0
fallidas**. El registro vigente es `e2e-entrega.log`; `bytes-finales.json` identifica
los artefactos posteriores a todas las correcciones. Los hashes anteriores de
este documento conservan su fecha y sirven como evidencia de aquella medición.
