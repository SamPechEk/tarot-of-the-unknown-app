Method: dual-agent (A: /root/impeccable_visual · B: /root/impeccable_tecnico)

# Refinamiento de Tarot of the Unknown con Impeccable

Fecha: 8 de diciembre de 2026. Refinamiento del proyecto existente, sin rediseño.
La evaluación visual pasó de **34/40 a 40/40** dentro de los recorridos observados.
Es una evaluación heurística propia, no una certificación externa de accesibilidad
ni una afirmación sobre todos los dispositivos posibles.

La identidad permanece: bosque/ámbar/crema, modo oscuro inicial, Cormorant Garamond
e Inter, marcos y textura existentes e imágenes auténticas. Se conservaron los
textos de producto, significados, personajes, navegación y acciones. Las únicas
variaciones de texto son los nombres para accesibilidad y espacios entre etiquetas;
no se cambiaron los textos visibles de los botones.

## Instalación y método

- Instalador oficial: `npx impeccable@4.13.1 install --providers=codex --scope=project --no-hooks --yes`.
  Descargó la distribución oficial **4.13.2**, motor **0.1.36**, en
  `.agents/skills/impeccable/`. No se editaron sus 69 archivos; sus SHA-256 se
  comprobaron al terminar. Licencia Apache 2.0 en `.agents/IMPECCABLE-LICENSE`.
- Se ejecutó `.agents/skills/impeccable/scripts/impeccable context` **una vez**,
  desde la raíz del proyecto. Permitió el refinamiento sobre el diseño existente
  sin crear un PRODUCT.md ni convertir el trabajo en un rediseño.
- `critique`: A revisó composición, estados y diez heurísticas sin ver el detector;
  B revisó código, axe y navegador sin ver A. Se leyeron primero sus conclusiones
  visuales y después las técnicas. No hubo anclaje del juicio visual al detector.
- `layout` y `typeset`: escala compartida, medida de lectura, agrupación de acciones,
  dos columnas móviles y jerarquía de los controles. `adapt` y `harden`: foco,
  hojas largas, texto al 200 %, contraste, nombres accesibles y colores forzados.
  `audit` y `polish`: nueva inspección visual, geometría, contraste calculado,
  regresión de flujos, detector final y revisión del diff.
- Estos nombres son los playbooks de la skill, leídos y aplicados; el ejecutable
  proporciona `context`, `detect`, `shot` y los helpers de persistencia.
  No se fingió que `layout` o `typeset` fueran compiladores de interfaz.
- `shot` se intentó realmente. El Chromium de la herramienta abortó por crashpad
  y sandbox SUID de este entorno. Se usó Playwright con `/usr/bin/chromium` y
  `--no-sandbox` para las capturas y verificaciones. No se abrió una vista previa
  pública ni una ventana para el usuario.
- B inyectó y ejecutó el detector visual en cinco páginas headless. Cerró su
  `live-server` con `stop --keep-inject`; no quedó inyección en el HTML del producto.
  El servidor de desarrollo de la app ya existía y se conservó.

Dos prioridades: **legibilidad y reconocimiento**, y **salidas/estados de las
acciones**. El alcance, las restricciones y el orden por impacto ya estaban
fijados por la solicitud; no se necesitó otra decisión sobre identidad o funciones.

Questions skipped: fewer than 3 Priority Issues (two prioritized improvement areas).

## Puntuación por heurística

| Heurística de Nielsen                |     Antes |   Después | Evidencia principal                                      |
| ------------------------------------ | --------: | --------: | -------------------------------------------------------- |
| 1. Visibilidad del estado            |         3 |         4 | Navegación, fecha, posiciones y orientación legibles     |
| 2. Correspondencia con el mundo real |         4 |         4 | Español y contenido del mazo conservados                 |
| 3. Control y libertad                |         3 |         4 | Cierre de hojas siempre disponible                       |
| 4. Consistencia y estándares         |         3 |         4 | Acciones de Aprende separadas y escala común             |
| 5. Prevención de errores             |         4 |         4 | Confirmaciones, bloqueo y estados ocupados conservados   |
| 6. Reconocimiento                    |         3 |         4 | Instrucción de Inicio y activación de cámara visibles    |
| 7. Flexibilidad y eficiencia         |         3 |         4 | Menos búsqueda de controles y salidas                    |
| 8. Estética y minimalismo            |         3 |         4 | Ritmo, etiquetas, estado en flujo y divisores corregidos |
| 9. Recuperación de errores           |         4 |         4 | Alternativas existentes conservadas y verificadas        |
| 10. Ayuda y documentación            |         4 |         4 | Aprende, referencias y Manual legibles                   |
| **Total**                            | **34/40** | **40/40** | Alcance visual observado                                 |

### Antes/después por pantalla

Las diez puntuaciones individuales por pantalla están en los informes
[antes](docs/impeccable/critique-antes.md) y
[después](docs/impeccable/critique-despues.md). Los máximos de 36 excluyen H5 cuando
no hay entradas ni decisiones destructivas; no deben compararse como si fueran /40.

| Pantalla/estado          | Antes → después | Cambio                                                      | Capturas                                                                                                                                                |
| ------------------------ | --------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inicio                   | 36/40 → 40/40   | Instrucción existente antes del reverso; lectura legible    | [Antes](docs/impeccable/antes/inicio-360.png) · [Después](docs/impeccable/despues/inicio-360.png)                                                       |
| Guía                     | 36/40 → 40/40   | Metadatos y filtros legibles, dos columnas                  | [Antes](docs/impeccable/antes/guia-430.png) · [Después](docs/impeccable/despues/guia-430.png) · [Detalle](docs/impeccable/despues/guia-detalle-430.png) |
| Tiradas                  | 36/40 → 40/40   | Descripciones, origen e invertidas con escala común         | [Antes](docs/impeccable/antes/tiradas-360.png) · [Después](docs/impeccable/despues/tiradas-360.png)                                                     |
| Escanear: foto           | 36/40 → 40/40   | Activar antes del marco apagado; avisos legibles            | [Antes](docs/impeccable/antes/escanear-360.png) · [Después](docs/impeccable/despues/escanear-360.png)                                                   |
| Escanear: Otro mazo (IA) | 36/40 → 40/40   | Privacidad visible y primera acción accesible               | [Antes](docs/impeccable/antes/otro-mazo-360.png) · [Después](docs/impeccable/despues/otro-mazo-360.png)                                                 |
| Selección manual         | 37/40 → 40/40   | Imágenes, nombres y metadatos legibles                      | [Antes](docs/impeccable/antes/seleccion-manual-360.png) · [Después](docs/impeccable/despues/seleccion-manual-360.png)                                   |
| Historial vacío          | 34/36 → 36/36   | Navegación y lectura del estado vacío                       | Incluido en la matriz y capturas completas locales                                                                                                      |
| Historial con lectura    | 35/40 → 40/40   | Fecha, contexto e insignias; nombre accesible nativo        | [Antes](docs/impeccable/antes/historial-360.png) · [Después](docs/impeccable/despues/historial-360.png)                                                 |
| Aprende                  | 31/36 → 36/36   | Enlaces separados y texto de lecciones legible              | [Antes](docs/impeccable/antes/aprende-360.png) · [Después](docs/impeccable/despues/aprende-360.png)                                                     |
| Referencias abiertas     | 36/36 → 36/36   | Visor preservado, ayudas y nombre accesible ajustados       | [Antes](docs/impeccable/antes/referencia-360.png) · [Después](docs/impeccable/despues/referencia-360.png)                                               |
| Créditos                 | 35/36 → 36/36   | Prosa, enlaces e ilustraciones conservados                  | [Antes](docs/impeccable/antes/creditos-360.png) · [Después](docs/impeccable/despues/creditos-360.png)                                                   |
| Manual                   | 35/36 → 36/36   | Prosa de 16 px, índice y pasos conservados                  | [Antes](docs/impeccable/antes/manual-360.png) · [Después](docs/impeccable/despues/manual-360.png)                                                       |
| Lectura e interpretación | 35/40 → 40/40   | Posiciones y modos legibles; guardado sin superposición     | [Antes](docs/impeccable/antes/lectura-360.png) · [Después](docs/impeccable/despues/lectura-360.png)                                                     |
| Compartir                | 38/40 → 40/40   | Privacidad legible, acciones separadas y cierre persistente | [Antes](docs/impeccable/antes/compartir-360.png) · [Después](docs/impeccable/despues/compartir-360.png)                                                 |

Hay 13 pares seleccionados versionados y una captura adicional de detalle. Las
capturas de estados desplazados muestran el recorrido real; no todas representan
la misma coordenada de scroll. Los datos de las lecturas son locales de prueba,
con cartas del dataset; las respuestas de IA de las capturas son controladas.
La evidencia completa de A queda local en `evidencia/impeccable/`, fuera de Git.

## Hallazgos y correcciones

| ID  | Prioridad | Hallazgo                                                  | Estado final / cambio                                                 |
| --- | --------- | --------------------------------------------------------- | --------------------------------------------------------------------- |
| F1  | P2        | Cómo empezar en Inicio queda bajo el pliegue              | Cerrado: instrucción existente antes del reverso pulsable             |
| F2  | P2        | Navegación de 9.28 px                                     | Cerrado: etiquetas de 14 px, mismos cinco destinos                    |
| F3  | P2        | Metadatos de Guía de 6.88–8 px                            | Cerrado: 14 px y dos columnas móviles                                 |
| F4  | P2        | Descripciones de tiradas demasiado pequeñas               | Cerrado: escala de etiquetas y ajuste de numeral                      |
| F5  | P2        | Activar cámara queda después de un marco vacío alto       | Cerrado: acción antes del marco sólo en estado apagado                |
| F6  | P2        | Fecha/contexto del diario diminutos                       | Cerrado: 14 px, envoltura y resumen con límite de líneas              |
| F7  | P2        | Dos enlaces de Aprende parecen uno                        | Cerrado: líneas independientes con separación                         |
| F8  | P2        | Se pierde el cierre en hojas largas                       | Cerrado: cabecera sticky, foco y Escape conservados                   |
| F9  | P2        | Posición/orientación y metadatos de lectura pequeños      | Cerrado: etiquetas de 14 px                                           |
| F10 | P2        | Aviso de guardado tapa la interpretación                  | Cerrado: mismo toast en espacio del resultado, sin duplicarlo         |
| F11 | P2        | Divisor comprimido durante el refinamiento                | Cerrado: línea flexible con base cero; texto natural                  |
| F12 | P3        | Esquinas del marco apagado rozan la instrucción           | Cerrado: instrucción separada, sólo en estado apagado                 |
| B1  | P1        | Nombres accesibles no contienen etiquetas visibles        | Cerrado: Guía, referencias, Historial y mapa con nombres concordantes |
| B2  | P3        | Nombre del mapa sobre div sin rol                         | Cerrado: grupo de posiciones con nombre                               |
| BF1 | P1        | Placeholders claros con contraste 3.62–3.85:1             | Cerrado: opacidad 1; mismo color del sistema                          |
| BF2 | P2        | Estado seleccionado con señal tenue                       | Cerrado: borde ámbar y peso 600, además de aria-pressed               |
| Z1  | P2        | Nombres largos desbordan en Guía al 200 %                 | Cerrado: envoltura de palabras en las tarjetas                        |
| Z2  | P2        | El signo girado de Aprende desborda al 200 %              | Cerrado: caja cuadrada y line-height propio para el adorno            |
| Z3  | P2        | El ancho intrínseco expande capítulos del Manual al 200 % | Cerrado: columna minmax(0,1fr) y pies de imagen envolventes           |
| HOV | P1        | Hover atenúa texto sobre crema a 4.39:1                   | Cerrado: opacidad completa y estados con colores del sistema          |

No se cambiaron las reglas de tiradas, identificación, duplicados, historial ni
endpoints. El enrutado del toast es exclusivamente presentación: evento, momento
de guardado, deduplicación, duración, anuncio y cierre permanecen.

## Auditoría técnica final

**Veredicto de integridad: aprobado.** El diseño sigue siendo propio del mazo; los
recursos y las fuentes son los originales, y las correcciones se concentran en
componentes y estilos compartidos. No se introdujeron dependencias de producto.

| Dimensión Impeccable audit |    Puntos | Evidencia / límite                                                                         |
| -------------------------- | --------: | ------------------------------------------------------------------------------------------ |
| Accesibilidad              |       3/4 | 48 estados sin violaciones axe; contraste y foco medidos; parte de fondos queda incomplete |
| Rendimiento                |       3/4 | Fuentes locales, imágenes diferidas y Worker conservados; precarga HQ de ~8 MB exigida     |
| Temas                      |       4/4 | Tokens y contraste comprobados en oscuro/claro                                             |
| Responsive                 |       4/4 | 360/430, controles ≥44, sin scroll horizontal, texto al 200 %                              |
| Integridad                 |       4/4 | Identidad coherente; datos, imágenes y lógica protegida sin diferencias                    |
| **Total**                  | **18/20** | **Excellent según la banda de audit; límites explícitos**                                  |

Se cerraron **20 hallazgos** (3 P1, 15 P2, 2 P3), incluidos los descubiertos durante
la validación. **0 hallazgos confirmados pendientes**. Acciones aplicadas por
impacto: `harden`/`adapt`, `typeset`/`layout` y `polish` de cierre. La auditoría
recomienda mantener las regresiones de contraste, foco, texto ampliado y uso offline.

- **48 estados** con axe: **0 violaciones**, **0 errores instrumentales**.
- **592 instancias de botones / 1186 controles y enlaces** medidos: **0** menores de
  44×44 px. **0/48 documentos** y **0 diálogos** con desbordamiento horizontal.
- **108 pasos de Tab** con foco visible; restauración de ficha y compartir en 4/4
  configuraciones; cabecera/cierre y aviso único en flujo en 4/4.
- Placeholders después de corregir opacidad: **5.478:1 / 5.996:1** en claro,
  **8.095:1 / 9.224:1** en oscuro. Selección: **5.008:1** claro y **6.046:1** oscuro.
- Ampliación de texto mediante tamaño raíz al 200 %, no zoom físico. La suite
  recorre las ocho rutas a 360/430; B comprobó además ocho estados ampliados de
  Guía/Cruz Celta. Se corrigieron nombres largos, el signo girado y el ancho
  intrínseco de los capítulos. No se oculta overflow para hacer pasar las pruebas.
- El hover dejaba «Abandonar tirada» en **4.39:1** sobre crema: se eliminó la
  atenuación y se verificó el mismo recorrido con axe sin violaciones.
- **96 archivos de public/ más dataset contabilizados por el snapshot inicial:**
  sin diferencias de bytes. La comparación reúne 95 recursos públicos y el
  dataset fuente; los 69 archivos de la skill tampoco cambiaron.
- El build genera **109 entradas** de precache; los iconos y el reverso HQ se
  verifican por hashes y tamaño. La regresión cubre guía, tiradas, escaneo local,
  referencias y Manual sin conexión tras la primera carga.
- Frontend de desarrollo y proxy responden por `http://localhost:3000/` y
  `/api/health` a través de Vite (API en 3001). El entorno no tiene Gemini configurado.

| Comprobación de entrega           | Resultado                                                                |
| --------------------------------- | ------------------------------------------------------------------------ |
| `npm run build`                   | Pasa; frontend, Worker y precache generados sin error                    |
| `npm test`                        | **99/99 pruebas unitarias**                                              |
| `npm run test:e2e -- --workers=4` | **95 pasadas, 1 omitida, 0 fallidas (3.7 min)**                          |
| `npm run lint`                    | Pasa; distribución oficial excluida sin editarla                         |
| `npm run format:check`            | Pasa                                                                     |
| `npm run audit:security`          | Pasa; sin clave Gemini en src/ ni dist/                                  |
| `npm run dev`                     | Frontend y proxy existentes responden; `/api/health` indica `status: ok` |

La prueba omitida es `camara-gemini-real.spec.ts`: requiere proveedor real y
credenciales no configuradas. No se atribuye a esa prueba un resultado simulado.
La suite completa de entrega se ejecutó **después** de corregir los contrastes,
el selector accesible y las tres causas de desbordamiento con texto ampliado.
Los archivos de registro de entrega están en `docs/impeccable/`.

La pasada final no modifica el formato de las imágenes compartidas ni el envío
con Web Share: se verifican captura de PNG, descarga y cancelación con el archivo
real generado, usando la respuesta de IA controlada en las pruebas. Los errores de
cámara/red/cuota y las alternativas manuales/locales siguen cubiertos.

El [informe técnico inicial](docs/impeccable/tecnica-antes.md) y el
[informe final de B](docs/impeccable/tecnica-despues.md) conservan conteos, métodos,
limitaciones y resultados incompletos de axe. Los avisos automáticos de contraste
incompleto no se presentan como fallos confirmados ni como aprobaciones.

El detector estático inicial encontró dos avisos `overused-font` para Inter.
Son falsos positivos frente al encargo: cambiar la fuente violaría la identidad.
Se registró una excepción **sólo para Inter en src/index.css**, con motivo explícito.
También se excluye la distribución oficial de la propia herramienta del escaneo
para no tratarla como código del producto. El detector final de cambios devuelve
cero hallazgos; no se atribuye esa reducción a cambiar la fuente.

Los overlays visuales de cinco páginas pasaron de 234 a 68 avisos repetidos,
principalmente por el tamaño del texto. Esos totales no son defectos únicos ni
puntuaciones. Los avisos residuales de serif/cursiva, rótulos editoriales y saltos
de línea se valoraron contra la identidad y el render real; no se eliminó contenido
para silenciarlos. No hay overlay visible en el navegador del usuario.

## Personas, carga y cierre visual

Jordan encuentra una instrucción antes de tocar la carta y la activación antes del
marco; Sam lee fechas y posiciones y conserva salidas con teclado y foco; Casey
recibe el guardado sin perder el texto. Los seis filtros de Guía y catorce enlaces
del Manual se conservan porque expresan opciones útiles. Las imágenes y el momento
de revelar siguen siendo el centro del recorrido. Los informes A detallan el
recorrido emocional y las fortalezas; el refinamiento reduce su fricción práctica.

## Reproducir la comprobación

```sh
npm install
npm run build
npm test
npm run test:e2e
npm run lint
npm run audit:security
npm run dev
```

En 360 y 430 px, recorrer las ocho rutas y ambos temas. Revelar una lectura,
verificar su aviso único, abrirla desde Historial, desplazar hasta el final y
cerrar sin volver arriba. Abrir Compartir y descargar; revisar orientación y
re-escaneo manual en tiradas físicas. En Escanear la cámara sólo se solicita al
pulsar «Activar cámara». Ampliar texto al 200 % y repetir Guía/Manual/Tiradas.
Tras una primera carga completa, desconectar y abrir Guía, Manual, tiradas e
Historial. No hace falta una clave de IA para estas comprobaciones locales.

## Límites y pendientes

- No quedan hallazgos de interfaz confirmados sin corregir en esta revisión.
- No se hizo una prueba en hardware iOS/Android físico ni con una persona que use
  lector de pantalla. Chromium emula tamaños y tacto; no equivale a esos dispositivos.
- Safe areas: `viewport-fit=cover` y `env(safe-area-inset-*)` permanecen. Los insets
  efectivos de headless son cero; el Chromium disponible no admite la emulación
  CDP de notch. No se afirma haber probado un home indicator real.
- La cámara usa stream controlado en las regresiones. La llamada real a Gemini
  requiere credenciales/foto que no están configuradas en este entorno; se informa
  como prueba opcional omitida, no como acierto real del proveedor.
- Parte del contraste con texturas/solapamientos queda `incomplete` en axe. Se
  comprobaron pares de color, opacidad y estados medibles; no hay certificación AA.
- La primera precarga conserva las imágenes HQ exigidas por el encargo; no se
  recomprimieron para mejorar una cifra de rendimiento. La guía las carga de forma
  diferida y el escáner sigue en su Worker.

## Notas de ejecución

Los targets se resuelven a archivos estables de `src/pages/` y
`src/components/tarot/`; los snapshots por pantalla se guardan en
`.impeccable/critique/`. No existía lista anterior `critique/ignore.md`. A y B
trabajaron separados y no compartieron sus hallazgos durante las evaluaciones.
El launcher funcionó y su motor se verificó con el manifiesto de checksums original.
Los informes y metadatos temporales de los helpers se eliminan después de escribir;
las evidencias de navegador `/tmp` se retienen intencionadamente para revisión.
No se inició un servidor visual permanente ni se modificó el HTML para inyectar
la revisión. Las restricciones de identidad prevalecen sobre recomendaciones
estéticas genéricas. El diff final y los hashes comprueban el alcance conservado.

Guardado externo desactivado intencionadamente; los snapshots y el reporte sí están en el repositorio. Mensaje literal del helper:

> Not saved to Impeccable: DO_NOT_TRACK is set. Unset DO_NOT_TRACK to enable saving.

La comprobación de espacios del código propio excluye la distribución oficial, que conserva sus saltos de línea y espacios originales. No se reformateó para silenciar advertencias de Git.
