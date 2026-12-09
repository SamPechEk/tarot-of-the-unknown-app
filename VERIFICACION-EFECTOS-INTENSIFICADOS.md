# Efectos intensificados — Tarot of the Unknown

La atmósfera ahora contiene un bosque reconocible en una imagen fija, con
troncos y ramas en tres planos, niebla y luciérnagas. Se intensifica la capa
visual existente; las cartas reales siguen siendo el centro de la lectura.

Base: `11e4bc9`, que conserva la pasada de efectos de `adfa516` y los ajustes
posteriores de compatibilidad móvil. No se modificaron los textos de la app,
las cartas, las tiradas, el reconocimiento, la IA, el historial ni las rutas.
No hay dependencias nuevas ni archivos nuevos en `public/`.

## Valores aplicados

| Efecto | Valor nuevo | Técnica |
|---|---|---|
| Bosque | 3 planos y 14 árboles con troncos y bifurcaciones | SVG inline, sin archivos externos |
| Profundidad | Plano lejano 0,50; medio 0,80; cercano 0,95 | Opacidad de cada plano |
| Parallax | Hasta 6 / 13,2 / 24 px según la profundidad | CSS 3D ligado al desplazamiento; sin permisos de sensores |
| Partículas | 96: 72 luciérnagas y 24 hojas; piso adaptativo 60 | Canvas 2D, un píxel por CSS px |
| Tamaños | Radio 2–4 px; hojas con semieje largo 4,2–8,4 px | Círculos y hojas elípticas |
| Partículas: presencia | Opacidad 0,35–0,70; 24 luciérnagas con resplandor | Sprite radial de 32×32 calculado una sola vez |
| Trayectorias | Luciérnagas 0,005–0,016 alturas/s; hojas 0,018–0,036; zigzag de 32 px | Canvas 2D |
| Niebla | Dos capas: alfa 0,16–0,22; tramos de 18 y 23 s en direcciones opuestas | Gradientes y transformaciones CSS |
| Viñeta | Transparente en el centro; alfa máximo 0,50 en los bordes | Fondo detrás del contenido, sin oscurecer las imágenes |
| Tema claro | Atmósfera 0,92 y colores propios de papel/bosque | Variables CSS; conserva las tres siluetas |
| Reparto | 850 ms desde (-60, 90, -120 px), Y −30° y Z −10° | Web Animations API + CSS 3D |
| Cascada | 180 ms entre cartas en tiradas cortas; hasta 600 ms totales en diez cartas | Escalonado repartido entre las posiciones |
| Volteo | 950 ms; pausa central conservada; intercambio de caras a 500 ms | CSS 3D, incluido el respaldo para WebKit |
| Brillo del reverso | 900 ms, pico de opacidad 0,70 | Pseudoelemento CSS |
| Confirmación | 28 motas de 4–6 px, 900 ms, radios de 120–160 px | Web Animations API; se eliminan al terminar |
| Pulso de lectura completa | 900 ms, pico de opacidad 0,30 | Gradiente ámbar sobre la rejilla |
| Tilt | Hasta 9° en cada eje; responde al dedo aunque `buttons` sea 0 | Pointer Events y un solo RAF pendiente |
| Balanceo en reposo | ±1,4° cada 5 s; pausado al tocar o quedar fuera de pantalla | Propiedad CSS `rotate`; conserva las invertidas de las imágenes |
| Entrada de ruta | 300 ms, opacidad 0→1, desplazamiento de 8 px | Web Animations API |
| Halo diario | Ciclo completo de 4 s, opacidad 0,55–1 y escala 0,94–1,06 | CSS |
| Marco de cámara | Bordes de 3 px, opacidad 0,35–1 y escala 0,96–1,08 | CSS; no cambia el recorte de captura |
| Anillo del escáner | Trazo de 5 px y fondo de 3 px | SVG existente; progreso real de estabilidad |
| Botones | Escala 0,96 al pulsar, retorno de 260 ms con rebote pequeño | CSS; sin retrasar la acción |

El reparto no se marca como realizado hasta que su animación arranca. Las cartas
que estaban fuera de pantalla se observan al entrar en vista: antes podían quedar
marcadas prematuramente y no llegar a volar. Esto corrige la presentación, sin
cambiar el reparto de cartas ni su momento de guardado. El relleno previo de la
animación evita que una carta aparezca asentada y salte después a su origen.

## Capturas a 390 px

Las tres vistas de referencia se capturaron antes de editar los efectos. Las
vistas nuevas usan el mismo ancho y altura (390×900). Se conservaron las imágenes
y los datos reales de cada ejecución; la fecha diaria y el barajado no se alteran
para la fotografía.

| Pantalla | Antes | Después |
|---|---|---|
| Inicio oscuro | [Antes](docs/efectos/intensidad/antes/inicio-390.png) | [Bosque visible](docs/efectos/intensidad/despues/inicio-390.png) |
| Tiradas | [Antes](docs/efectos/intensidad/antes/tiradas-390.png) | [Después](docs/efectos/intensidad/despues/tiradas-390.png) |
| Escanear | [Antes](docs/efectos/intensidad/antes/escanear-390.png) | [Después](docs/efectos/intensidad/despues/escanear-390.png) |

Además: [Inicio claro](docs/efectos/intensidad/despues/inicio-claro-390.png),
[reparto intermedio](docs/efectos/intensidad/despues/reparto-intermedio-390.png),
[marco y anillo activos](docs/efectos/intensidad/despues/escanear-camara-390.png),
[tilt a 360 px](docs/efectos/intensidad/despues/tilt-tactil-360.png) y
[tilt a 430 px](docs/efectos/intensidad/despues/tilt-tactil-430.png).

La cámara usa un vídeo controlado de una imagen real del mazo para revisar la
interfaz. El [registro](docs/efectos/intensidad/despues/escanear-camara.json)
confirma progreso de estabilidad, trazo de 5 px y ausencia de vista previa en
ese momento. No se presenta como una prueba de hardware de cámara.

### Fases de movimiento

[Volteo normal](docs/efectos/intensidad/normal/filmstrip.png) y
[volteo reducido](docs/efectos/intensidad/reducido/filmstrip.png).
Las carpetas incluyen siete fases del giro y seis del reparto de Cruz Celta,
con tiempos, matrices, opacidades y retrasos reales en
[normal](docs/efectos/intensidad/normal/report.json),
[reparto normal](docs/efectos/intensidad/normal/reparto.json),
[reducido](docs/efectos/intensidad/reducido/report.json) y
[reparto reducido](docs/efectos/intensidad/reducido/reparto.json).

El capturador de la skill no pudo iniciar Chromium por la configuración del
sandbox de este entorno. Se sustituyó por Playwright: las transiciones y WAAPI
se pausan y se recorren en tiempos explícitos, en el mismo encuadre. Sirve para
verificar fases y continuidad espacial; no es un vídeo ni una prueba de fluidez
en tiempo real. El recorte móvil documenta las cuatro cartas que caben en vista,
no las diez simultáneamente.

La revisión independiente de Impeccable dio **ship**, limitada a esta evidencia:
[revisión de movimiento](docs/efectos/intensidad/revision-movimiento.md).
Confirma bosque reconocible, cartas protagonistas, canto limpio y movimiento
reducido estático. No certifica rendimiento en un teléfono físico.

## Rendimiento, pausa y accesibilidad

- Canvas limitado a resolución CSS incluso con DPR 2/3; no se crean gradientes
  por partícula y por fotograma. El resplandor se reutiliza.
- Si se acumulan 20 fotogramas lentos, la densidad pasa de 96 a 60 y no baja más.
- Canvas y animaciones se pausan con la pestaña oculta. El canvas se limpia al
  abrir un diálogo; la niebla queda pausada detrás del modal.
- Balanceo fuera de pantalla pausado mediante IntersectionObserver. Se limpian
  listeners, observadores, RAF y motas al desmontar o cambiar la preferencia.
- Movimiento reducido: escena oculta, sin partículas, parallax, balanceo,
  transiciones de giro/ruta ni estallidos. Las siete muestras reducidas registran
  cero animaciones en marcha y el reparto se presenta asentado desde el inicio.
- Los controles mantienen sus dimensiones y foco. El tilt no usa preventDefault
  ni captura el gesto vertical: las pruebas envían gestos táctiles reales del
  motor Chromium y comprueban que se puede seguir desplazando y abrir una ficha.

El detector registra una advertencia **asesora** por el rebote del botón. Se
conserva porque el encargo pide expresamente «rebote suave al soltar»; no se
modificó la skill ni su configuración para ocultarla:
[resultado del detector](docs/efectos/intensidad/detector.json).

## Tamaño del build

[Medición del bundle](docs/efectos/intensidad/bundle.json), JS + CSS incluyendo
Worker y service worker, gzip nivel 9 en ambos builds:

| | Antes | Después |
|---|---:|---:|
| Sin comprimir | 1.705.667 bytes | 1.710.852 bytes |
| Gzip | 358.152 bytes | 360.112 bytes |

Incremento de **1.960 bytes comprimidos (0,55 %)**. El shell conserva 20 entradas
precargadas, aproximadamente 2.860,61 KiB. El mazo continúa descargándose en reposo
fuera del precache; las siluetas viajan dentro del JS, sin archivos públicos nuevos.

## Cómo repetir

```bash
npm run build
npm run dev
npm test
npm run lint
npm run test:e2e
npx playwright test --config playwright.mobile.config.ts
# Servir el build en otra terminal:
PORT=4174 npm start
# Con el build servido en 4174 o PLAYWRIGHT_BASE_URL:
node scripts/capturar-intensidad.mjs
PLAYWRIGHT_BASE_URL=http://localhost:4174 node scripts/medir-intensidad.mjs
```

La comparación de rendimiento usa como referencia la medición de producción de
la pasada móvil, anterior a esta intensificación. Se miden las mismas densidades
DPR 2/3 y CPU 4×; la referencia tiene 120 intervalos RAF y la nueva medición 240.
Se espera la descarga de las 78 imágenes antes de medir y se comprueba de nuevo
el conteo al terminar. Las cifras son de laboratorio; la meta de 60 fps y el
consumo de batería en un Android físico siguen pendientes de prueba física.

La [verificación de integridad](docs/efectos/intensidad/integridad.json) compara
los 189 archivos protegidos de la base: assets existentes, skill y dataset.

## Mediciones y resultado de las validaciones

[Rendimiento antes](docs/efectos/intensidad/rendimiento-antes.json) y
[rendimiento después, sin otras comprobaciones](docs/efectos/intensidad/rendimiento-despues.json).
430×900, CPU 4×, mazo completo descargado. El canvas mantiene 430 px físicos.
En todas las muestras nuevas se conservaron **96 partículas y tres planos**.

| DPR | Antes, efectos activos | Después, activos | Después, reducido | P95 activos | Máximo activo |
|---|---:|---:|---:|---:|---:|
| 2 | 60,00 fps | 59,75 fps | 60,00 fps | 16,8 ms | 33,3 ms |
| 3 | 60,00 fps | 59,26 fps | 60,00 fps | 16,7 ms | 50,0 ms |

En DPR 3 hubo un intervalo superior a 34 ms entre los 240 muestreados. No se afirma
una cadencia perfecta ni se atribuye ese intervalo a una causa no medida.
La [primera toma](docs/efectos/intensidad/rendimiento-con-comprobaciones.json)
coincidió con lint/formato/integridad y dio 50,89 / 59,51 fps activos en DPR 2/3,
y 56,47 / 59,75 fps reducidos. Se conserva, pero no aísla el coste de los efectos.
La repetición se hizo después de terminar esas tareas. No se cambió la intensidad
para obtener la segunda medición.

- **Build y TypeScript: pasan.** [Registro](docs/efectos/intensidad/build.txt).
- **Lint y formato: pasan.** [Lint](docs/efectos/intensidad/lint.txt) y
  [formato](docs/efectos/intensidad/formato.txt).
- **99 pruebas unitarias aprobadas.** [Registro](docs/efectos/intensidad/unitarias.txt).
- **104 casos E2E distintos verificados, 1 omitido** (Gemini real sin credenciales).
  La primera suite aprobó 103 y detectó una expectativa antigua de 800 ms.
  Se actualizó a 950 ms y [el caso repetido pasó](docs/efectos/intensidad/reverso-actualizado.txt);
  [registro inicial](docs/efectos/intensidad/regresion.txt). Se conserva la prueba
  de que el frente está oculto y el reverso original aparece en los cuatro tipos.
- **39 comprobaciones móviles aprobadas, 3 omitidas** por la limitación ya
  documentada de cámara simulada en WebKit WPE. [Registro](docs/efectos/intensidad/moviles.txt).
- 360/430 px: sin scroll horizontal y objetivos de 44 px; las pruebas existentes
  también revisan ambos temas, contraste automático, texto al 200 % y safe areas.
- Mazo completo y navegación/escáner local sin red: pasan en Chromium y WebKit.
  La instalabilidad se comprueba mediante manifiesto, iconos y service worker;
  la instalación y fluidez en hardware físico quedan pendientes.
- Degradación forzada: llega a 60 partículas y conserva ese piso. Gesto vertical
  táctil, cancelación, segundo puntero y posterior apertura de ficha: pasan.
- **Auditoría de secretos: pasa.** [Registro](docs/efectos/intensidad/secreto.txt).

[Resumen estructurado](docs/efectos/intensidad/validaciones.json).
La revisión visual dio **ship**; la medición de laboratorio queda cerca de 60 fps.
La meta de 60 fps sostenidos en Android de gama media requiere la prueba física.
