# Assessment A independiente — Tarot of the Unknown

Método: revisión de diseño independiente, sólo lectura del producto. Agente A `/root/impeccable_visual`. Apliqué la rúbrica local y las instrucciones de ejecución de Assessment A; no ejecuté detector ni leí resultados de Assessment B. Contexto inicial, anterior a cualquier refinamiento de root. No modifiqué producto, datos, imágenes, lógica ni rutas.

## Veredicto de identidad

El resultado se siente escrito y compuesto para Tarot of the Unknown. El bosque oscuro, ámbar, crema, Cormorant Garamond e Inter producen un refugio cálido; el reverso real, las ilustraciones amarillas del mazo y los nombres/personajes específicos impiden que se confunda con una plantilla genérica. La composición de escritorio de Inicio es especialmente convincente. La mejora con mayor rendimiento consiste en dar a las decisiones prácticas la misma calidad que a la atmósfera: textos auxiliares legibles y acciones móviles mejor situadas. No hace falta cambiar la identidad, añadir colores, sustituir imágenes ni modificar el contenido.

## Puntuación general

34/40 · Good, de acuerdo con las bandas de la rúbrica. Esta evaluación conjunta considera las debilidades de todos los recorridos; las superficies individuales pueden puntuar más alto. H9 se valora por los mensajes y recuperaciones existentes en el código revisado; no se hizo una auditoría funcional de fallos de red ni llamadas reales a Gemini.

| H   | Heurística                        | Puntos | Ajustes que ganan el siguiente punto                                   |
| --- | --------------------------------- | -----: | ---------------------------------------------------------------------- |
| 1   | Visibilidad del estado            |      3 | F2, F6, F9: etiquetas de ubicación y contexto legibles →4              |
| 2   | Correspondencia con el mundo real |      4 | Sin defecto concreto observado                                         |
| 3   | Control y libertad                |      3 | F8: cierre siempre disponible en hojas largas →4                       |
| 4   | Consistencia y estándares         |      3 | F7: agrupar los enlaces de Aprende como acciones independientes →4     |
| 5   | Prevención de errores             |      4 | Confirmación de carta y borrado explícitos; estados ocupados presentes |
| 6   | Reconocer antes que recordar      |      3 | F1, F2, F3, F5, F6, F9: acciones y contexto reconocibles →4            |
| 7   | Flexibilidad y eficiencia         |      3 | F1, F5, F8: acortar el desplazamiento para actuar/salir →4             |
| 8   | Estética y minimalismo            |      3 | F1, F3, F4, F6, F7, F9, F10: redistribución y legibilidad →4           |
| 9   | Recuperación ante errores         |      4 | Mensajes llanos con alternativas locales/manuales en las fuentes       |
| 10  | Ayuda y documentación             |      4 | Aprende, referencias ampliables y Manual orientado a tareas            |

## Puntuación por pantalla

Las columnas H1–H10 tienen el mismo orden que la tabla anterior. Todos los números están en escala0–4. N/A se usa únicamente en H5 en superficies de lectura sin entradas ni decisiones destructivas; no se fuerza un4 por ausencia de errores posibles. Máximo ajustado36 cuando H5 es N/A.

| Pantalla/estado             |  H1 |  H2 |  H3 |  H4 |  H5 |  H6 |  H7 |  H8 |  H9 | H10 | Total |
| --------------------------- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: | ----: |
| Inicio                      |   3 |   4 |   4 |   4 |   4 |   3 |   3 |   3 |   4 |   4 | 36/40 |
| Guía                        |   3 |   4 |   3 |   4 |   4 |   3 |   4 |   3 |   4 |   4 | 36/40 |
| Tiradas                     |   3 |   4 |   4 |   4 |   4 |   3 |   3 |   3 |   4 |   4 | 36/40 |
| Escanear · foto             |   3 |   4 |   4 |   4 |   4 |   3 |   3 |   3 |   4 |   4 | 36/40 |
| Escanear · Otro mazo IA     |   3 |   4 |   4 |   4 |   4 |   3 |   3 |   3 |   4 |   4 | 36/40 |
| Escanear · selección manual |   3 |   4 |   4 |   4 |   4 |   3 |   4 |   3 |   4 |   4 | 37/40 |
| Historial vacío             |   3 |   4 |   4 |   4 | N/A |   3 |   4 |   4 |   4 |   4 | 34/36 |
| Historial con lectura       |   3 |   4 |   3 |   4 |   4 |   3 |   3 |   3 |   4 |   4 | 35/40 |
| Aprende                     |   3 |   4 |   4 |   3 | N/A |   3 |   3 |   3 |   4 |   4 | 31/36 |
| Referencias · visor abierto |   4 |   4 |   4 |   4 | N/A |   4 |   4 |   4 |   4 |   4 | 36/36 |
| Créditos                    |   3 |   4 |   4 |   4 | N/A |   4 |   4 |   4 |   4 |   4 | 35/36 |
| Manual                      |   3 |   4 |   4 |   4 | N/A |   4 |   4 |   4 |   4 |   4 | 35/36 |
| Lectura e interpretación    |   3 |   4 |   3 |   4 |   4 |   3 |   3 |   3 |   4 |   4 | 35/40 |
| Compartir                   |   4 |   4 |   3 |   4 |   4 |   4 |   3 |   4 |   4 |   4 | 38/40 |

Siguiente punto por pantalla (cada celda inferior a4):

- Inicio: H1 F2; H6 F1/F2; H7 F1; H8 F1.
- Guía: H1 F2; H3 F8; H6 F3; H8 F3.
- Tiradas: H1 F2; H6 F4; H7 F4; H8 F4.
- Escanear foto e IA: H1 F2; H6 F5; H7 F5; H8 F5.
- Escanear manual: H1 F2; H6 F3; H8 F3.
- Historial vacío: H1/H6 F2.
- Historial con lectura: H1/H6/H8 F6; H3/H7 F8.
- Aprende: H1 F2; H4/H6/H7/H8 F7.
- Referencias abiertas: sin puntuaciones inferiores a4.
- Créditos y Manual: H1 F2, por navegación compartida; sin defecto propio que amerite cambiar su composición.
- Lectura: H1/H6 F9; H3/H7 F8; H8 F9/F10.
- Compartir: H3/H7 F8, por heredar la hoja larga sin cabecera persistente al desplazarse.

## Carga cognitiva

Checklist: foco único, bloques≤4, agrupación, jerarquía, una decisión a la vez, pocas opciones, memoria y revelación progresiva.

| Superficie            | Fallos concretos                                                                                                                                                 | Carga        |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| Inicio                | Jerarquía práctica: el botón explicativo llega después de la gran carta en móvil                                                                                 | Baja:1/8     |
| Guía                  | Opciones: seis filtros simultáneos; los metadatos diminutos debilitan el reconocimiento, aunque las imágenes guían bien                                          | Moderada:2/8 |
| Tiradas               | Una cosa a la vez: modo, cuatro tipos, pregunta y switch forman un bloque largo; jerarquía: acción final fuera del primer viewport                               | Moderada:2/8 |
| Escanear foto/IA      | Jerarquía: controles reales bajo el marco vacío; en IA se añaden dos avisos antes del encuadre                                                                   | Baja:1/8     |
| Selección manual      | Seis categorías además de búsqueda; metadatos muy pequeños                                                                                                       | Moderada:2/8 |
| Historial vacío       | Sin fallo: una explicación y una acción                                                                                                                          | Baja:0/8     |
| Historial con lectura | Contexto de fecha/pregunta demasiado pequeño                                                                                                                     | Baja:1/8     |
| Aprende               | Agrupación: dos enlaces pegados parecen una sola acción; seis lecciones son manejables por acordeón                                                              | Baja:1/8     |
| Referencias           | Seis tarjetas, pero una sola decisión repetida y ampliación disponible                                                                                           | Baja:0/8     |
| Créditos              | Agrupación clara por fuente; la longitud se justifica por atribución y fotos                                                                                     | Baja:0/8     |
| Manual                | Catorce enlaces del mapa superan4; la numeración y el retorno por capítulo reducen el esfuerzo                                                                   | Baja:1/8     |
| Lectura               | Mucha información necesaria, pero con separación entre cartas, significado y IA; los metadatos pequeños y el toast transitorio compiten con el inicio de lectura | Moderada:2/8 |
| Compartir             | Vista previa, descarga y volver: decisión limpia                                                                                                                 | Baja:0/8     |

Los recuentos de opciones no implican por sí solos que deban eliminarse filtros o capítulos. Mantener su contenido y aumentar reconocimiento/agrupación es suficiente.

## Viaje emocional

La entrada ofrece calma y curiosidad. El pico es el reverso auténtico y su revelado: el producto no trata la carta como un simple dato. El pequeño valle móvil aparece entre la contemplación y la acción, al tener que buscar el botón bajo un bloque alto; sucede de nuevo al activar la cámara. La lectura se siente cuidada y admite una perspectiva adicional de IA sin quitar la guía local. El guardado confirma que el momento no se pierde, aunque su toast tapa texto temporalmente. Historial vacío invita a continuar con una acción concreta y sin culpa; el diario con lecturas cierra el recorrido con continuidad. Compartir remata bien con una imagen personal y acciones inequívocas. Mantener este arco y reducir únicamente la fricción visual.

## Fortalezas

1. Las cartas y reversos reales son el foco visual. Los adornos orbitales de Inicio acompañan el ritual y no sustituyen el arte del mazo.
2. Cormorant expresa lo íntimo y narrativo; Inter mantiene la interfaz práctica. El bosque oscuro, los contornos suaves y el ámbar crean una identidad coherente en todas las rutas.
3. Buen contrato de confianza: confirmar antes de interpretar, borrar con confirmación, alternativas manuales/locales, IA opcional y visor de referencias completo con ampliación. Manual mantiene el mismo lenguaje visual y una buena medida de prosa.

## Hallazgos individuales

No encontré P0 ni P1 de diseño en los estados revisados. Todos los ajustes siguientes son exclusivamente de presentación; no requieren modificar el mazo, los significados ni la lógica de lectura.

| ID  | P   | H       | Archivo/localización                                                                                                                                               | Qué falla y efecto                                                                                                                                                                                                                                                                 | Ajuste concreto UI                                                                                                                                                                                                                                                     |
| --- | --- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F1  | P2  | 6,7,8   | `/workspace/tarot-of-the-unknown-app/src/index.css` `.home-hero`, `.daily-stage`, `.daily-reading` móviles                                                         | En360×800 el primer viewport termina dentro de la carta; el botón «Descubrir mi carta» está cerca de y960. La tarjeta es pulsable, pero el texto que lo explica llega después y a430 sólo asoma al final. Un primer uso puede contemplar sin descubrir cómo empezar.               | Reducir altura y separación vertical del escenario móvil, o colocar el bloque de acción explicativo antes del escenario manteniendo la carta protagonista. Conservar el giro y el arte. Hacer visible una instrucción/acción inequívoca antes del borde inferior útil. |
| F2  | P2  | 1,6,8   | `/workspace/tarot-of-the-unknown-app/src/index.css` `.bottom-nav a` móvil                                                                                          | Etiquetas de navegación a0.58rem≈9.3px, aunque el objetivo táctil es grande. Son la ubicación y el acceso persistentes de la app; cuesta distinguirlos con baja visión o al usar una mano.                                                                                         | Llevar las etiquetas a11–12px, interlineado estable y peso500 cuando activo. Mantener iconos y cinco destinos, sin aumentar innecesariamente la altura total.                                                                                                          |
| F3  | P2  | 6,8     | `/workspace/tarot-of-the-unknown-app/src/index.css` `.gallery-meta`, `.filter-chips button span`, `.result-count`                                                  | En430 la categoría/numero de cada carta se reduce a0.43rem≈6.9px; en360 a8px. El metadato que ayuda a aprender el mazo se vuelve casi ornamental. Recurre también en la selección manual del escáner.                                                                              | Definir un suelo legible para metadatos informativos, idealmente11–12px, dejar envolver la línea y ajustar ritmo de la tarjeta. Mantener los nombres serif y la imagen completa; cambiar el número de columnas sólo si el contenido ya no cabe.                        |
| F4  | P2  | 6,7,8   | `/workspace/tarot-of-the-unknown-app/src/index.css` `.spread-types`, `.spread-types > button > span:not(.type-number)`, `.type-number small`                       | Las descripciones que permiten elegir una tirada rondan10.2px y las unidades son aún menores; en360 el bloque de cuatro opciones ocupa casi toda la pantalla y es difícil comparar sin acercarse.                                                                                  | Subir la descripción a12–13px con interlineado1.5–1.6; compactar padding y el espacio del numeral para sostener la densidad. Mantener los cuatro tipos y el botón final, evitando que subir la letra alargue todavía más el formulario.                                |
| F5  | P2  | 6,7,8   | `/workspace/tarot-of-the-unknown-app/src/index.css` `.page-heading`, `.identification-modes`, `.scanner-notice`, `.camera-viewport`, `.scan-layout` móviles        | En Escanear360 la primera acción «Activar cámara» queda alrededor de y910, después de cabecera, modos, aviso y un marco vacío de300px. En430 tampoco aparece en el primer viewport útil; IA suma otro aviso. La pantalla promete acción inmediata pero empieza con desplazamiento. | Compactar espaciado previo y la altura del marco cuando la cámara está inactiva, manteniendo un objetivo táctil de44px y avisos legibles. Conservar un encuadre amplio cuando haya cámara activa; no ocultar privacidad ni confirmación.                               |
| F6  | P2  | 1,6,8   | `/workspace/tarot-of-the-unknown-app/src/index.css` `.history-copy time`, `.history-copy p`, `.history-copy > span`, `.history-toolbar` móviles                    | Fecha de lectura8px; pregunta≈10.2px y «Volver a la lectura»≈9.3px. El título domina pero el contexto que distingue entradas del diario es pequeño.                                                                                                                                | Dar12px a fecha/contexto y12–13px al enlace/toolbar, con fecha en su propia línea y espacio para envolver. Reequilibrar miniaturas y texto si hace falta sin quitar las imágenes ni la pregunta.                                                                       |
| F7  | P2  | 4,6,7,8 | `/workspace/tarot-of-the-unknown-app/src/index.css` `.learn-aside .text-link` y `/workspace/tarot-of-the-unknown-app/src/pages/AprendePage.tsx` enlaces existentes | «Mi primera tirada →Manual de la app →» se presenta sin separación real a360,430 y escritorio. Parecen un enlace largo o una etiqueta partida; dificulta reconocer dos destinos distintos.                                                                                         | Agrupar los dos enlaces en columna o flex con wrap y gap explícito12–16px, conservando min-height44px. Mantener textos y destinos existentes.                                                                                                                          |
| F8  | P2  | 3,7     | `/workspace/tarot-of-the-unknown-app/src/index.css` `.sheet-header`, `.sheet`, `.sheet-inner`                                                                      | Las hojas de ficha y lecturas son largas y la cabecera con «Cerrar» sale del área visible al desplazarse. Escape existe y compartir tiene «Volver», pero el usuario táctil pierde la salida visual constante dentro de un overlay.                                                 | Hacer sticky la cabecera de las hojas desplazables, top0, fondo de superficie opaco, borde y z-index local; asegurar que el foco no quede debajo. Excluir o adaptar el visor de imagen, que ya tiene su propia estructura a pantalla completa.                         |
| F9  | P2  | 1,6,8   | `/workspace/tarot-of-the-unknown-app/src/index.css` `.spread-position`, `.orientation`, `.reading-meta`, `.reading-origin`, `.keyword-path small`                  | En lecturas, las posiciones y metadatos significativos caen al rango8–10px; las tres imágenes se entienden, pero cuesta conectar posición, orientación y texto al recorrerlas en móvil.                                                                                            | Usar11–12px para posiciones/origen/metadatos, contraste existente y una pauta consistente de espaciado. No aumentar la imagen ni añadir contenido; dejar que nombres y etiquetas envuelvan sin colisiones.                                                             |
| F10 | P2  | 8       | `/workspace/tarot-of-the-unknown-app/src/index.css` `.toast-host`, `.toast` con resultados de lectura                                                              | Tras revelar/confirmar, la notificación de guardado se superpone al texto de interpretación que acaba de recibir foco; en360 tapa parte del primer significado o de los modos. Es temporal, pero interrumpe el momento de lectura.                                                 | Presentar la confirmación en un hueco de estado del resultado, o compactar/reservar su espacio para que no tape el bloque recién revelado. Mantener una sola notificación, su cierre y anuncio accesible. No cambiar cuándo se guarda la lectura.                      |

## Roles tipográficos y layout

Conservar: Cormorant para títulos y nombres, Inter para lectura y controles; crema como texto, ámbar como acento, bosque para superficies. Evitar uniformar todo a una escala grande: los adornos pueden seguir pequeños; navegación, fechas, posiciones y descripciones de elección son información y necesitan suelo legible. El cuerpo de Manual (≈13.8px móvil, line-height1.8, medida interior contenida) ya permite lectura sostenida. Los títulos son expresivos sin necesidad de hacerlos más grandes. Los ajustes de densidad deberían recuperar espacio de padding y alturas vacías antes de reducir letras.

La agrupación general de tarjetas y secciones funciona. El problema de agrupación más concreto está en los enlaces de Aprende. El problema de ritmo se concentra en la acumulación cabecera→controles→marco vacío del escáner y la entrada de Inicio. Los overlays necesitan persistencia de salida y un hueco de confirmación que no tape la lectura; el visor de referencia es un ejemplo positivo que conviene conservar.

## Personas y recorrido

**Jordan, primer uso.** Entra por Inicio, lee el título y ve un reverso auténtico. A360 no ve aún el botón explicativo: F1. En Tiradas puede comparar cuatro opciones, aunque sus descripciones pequeñas dificultan distinguirlas: F4. En Escanear vuelve a buscar la acción bajo el marco: F5. Aprende orienta con lecciones, pero las dos acciones adyacentes se confunden: F7. El estado vacío del diario sí dice exactamente qué ocurrirá y ofrece el siguiente paso.

**Sam, baja visión y teclado.** Navegación, búsqueda, botones, acordeones y diálogos tienen controles nativos, nombres y foco visible; existe salto al contenido y Escape devuelve de los diálogos. No encontré un bloqueo de teclado en el recorrido examinado. La barrera observada es visual: navegación9px, metadatos7–10px y fecha8px, F2/F3/F6/F9. La cabecera de hoja no persiste al leer, F8. No confundir esto con una auditoría completa de lector de pantalla, zoom200% o contraste instrumental: no se realizaron en A.

**Casey, móvil distraído.** El menú inferior es grande y estable; no hubo scroll horizontal en360/430 en los registros de captura. Las cartas se pueden tocar directamente. Las primeras acciones de Inicio/Escanear requieren desplazarse, F1/F5; el toast tapa la zona a la que se acaba de llegar, F10. El retorno de las hojas depende de recordar Escape o volver arriba, F8. Los flujos de confirmación y las alternativas manuales son tranquilizadores.

No encontré PRODUCT.md con una sección Users; no generé personas de producto inventadas.

## Preguntas de diseño

- ¿Podemos conservar el mismo silencio visual y hacer que «empieza aquí» sea visible en los primeros800px?
- ¿Qué textos pequeños están actuando como decoración aunque contienen la información necesaria para elegir o reconocer una lectura?
- ¿Puede la confirmación de guardado acompañar al resultado sin colocarse encima del significado que acabamos de revelar?

## Evidencia y límites

Directorio: `/workspace/tarot-of-the-unknown-app/evidencia/impeccable/antes/` (78PNG). Navegador Chromium headless `/usr/bin/chromium`, viewports360×800 y430×900, escala1, dark por defecto, motion reducido. Complementos escritorio1280×900. Se revisaron capturas completas para composición y capturas de viewport/visores para legibilidad con view_image. Las capturas completas muy largas se reducen al visualizar y algunas muestran imágenes lazy aún en carga; no se interpretó como defecto del producto. Los recortes de viewport confirman el arte y los visores reales.

Cobertura: Inicio inicial/revelado; Guía y ficha; Tiradas inicial, cartas boca abajo, interpretación e IA opcional, preparación física; Escanear foto/IA/manual/confirmación/lectura; Historial vacío y una lectura sembrada sólo en localStorage de contexto aislado; Aprende y referencias completas/visor; Créditos; Manual portada/mapa/capítulo; lectura reabierta y compartir. No se descargó ni compartió públicamente ninguna imagen. La vista compartir usó respuesta de IA interceptada localmente y texto de prueba visible; no se llamó a Gemini. Servidor3000/3001 preexistente, sin iniciarlo ni detenerlo.

Capturas útiles: `360-inicio-arriba.png`, `430-inicio-arriba.png`, `360-guia-arriba.png`, `430-guia-arriba.png`, `360-tiradas-completa.png`, `360-escanear-completa.png`, `430-escanear-ia-completa.png`, `360-escanear-manual-arriba.png`, `360-escanear-confirmacion.png`, `360-historial-vacio-completa.png`, `360-historial-con-lectura-completa.png`, `430-aprende-completa.png`, `360-referencia-abierta.png`, `360-creditos-completa.png`, `360-manual-arriba.png`, `360-manual-mapa.png`, `360-manual-capitulo.png`, `360-lectura-dialogo.png`, `360-lectura-interpretacion.png`, `360-compartir.png`, `430-compartir.png`, `1280-inicio-escritorio.png`.

Intento de herramienta de skill: `IMPECCABLE_HOME=/tmp/totu-impeccable DO_NOT_TRACK=1 .../impeccable shot http://localhost:3000/historial --viewport 360x800,430x900 --full --out .../antes/shot-historial` falló con Chromium SIGABRT, crashpad database y helper SUID sin configuración; no produjo evidencia fiable. Fallback Playwright con `--no-sandbox` produjo las capturas locales. Los scripts temporales `/tmp/totu-assessment-a.mjs` y `/tmp/totu-assessment-a-extra.mjs` no editaron producto. El complemento de escritorio terminó después de sus capturas esenciales al encontrar un re-render entre el click y scrollIntoView; no afecta a las capturas móviles ni al informe. No ejecuté context ni detect.
