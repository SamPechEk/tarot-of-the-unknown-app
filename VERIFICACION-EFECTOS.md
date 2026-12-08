# Efectos del Bosque — Tarot of the Unknown

Segunda pasada independiente del refinamiento anterior. Paleta, textos, cartas,
imágenes, rutas, datos y decisiones de lectura conservados. No se añadieron
librerías ni recursos a public/. Se aplicaron los playbooks animate, delight y
overdrive de la skill instalada, sin editarla; context se ejecutó una vez en esta
sesión. La dirección CSS primero estaba fijada por el encargo.

## Efectos por pantalla

| Momento          | Efecto                                                                         | Técnica y límites                                                                                                                                                    |
| ---------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Toda la app      | 24 motas/luciérnagas, cuatro hojas lentas, dos campos de niebla y viñeta       | Canvas 2D y gradientes CSS. DPR limitado a 1; ante presión sostenida baja a 12 partículas y DPR 1. No intercepta toques ni recibe foco.                              |
| Inicio           | Entrada de carta, después nombre y palabras clave; halo ámbar que respira      | Escala y opacidad CSS; halo de 7 s. No oculta contenido si falla JavaScript.                                                                                         |
| Tiradas          | Reparto 3D escalonado, giro con aceleración y pausa central, brillo en reverso | WAAPI + CSS perspective/rotateY. Entrada 540 ms, escalonado total limitado a 270 ms. Giro 800 ms con curva linear() por tramos; no es un motor de simulación física. |
| Lectura completa | Luz breve sobre el conjunto y motas doradas contenidas                         | Superposición CSS de opacidad máxima 0.07, 480 ms; diez motas de 650 ms. Observa el aviso real de guardado, no decide ni repite el guardado.                         |
| Escanear         | Pulso del marco, anillo de estabilidad y confirmación dorada                   | CSS/SVG con el mismo valor progreso del escáner; no inventa progreso, no cambia captura ni identificación. Confirmación con diez motas y desplazamiento de 2 px.     |
| Guía e Historial | Tilt de miniaturas siguiendo el puntero/dedo, máximo cuatro grados             | Transformaciones CSS 3D actualizadas como máximo una vez por frame. No captura el puntero ni impide desplazar. Se restablece en pointerup/cancel/out y blur.         |
| Navegación       | Cambio breve y tenue de superficie                                             | WAAPI, 160 ms, opacidad mínima 0.96. Conserva foco, rutas y scroll existentes.                                                                                       |
| Controles        | Respuesta al toque, estados de carga, pulso del icono de Historial al guardar  | CSS y WAAPI; mismos botones, mismos mensajes y una sola notificación.                                                                                                |

El cambio de CartaVisual mantiene estable el nodo que contiene ambas caras: antes
se sustituía el botón por un div al revelar y se perdía la transición. Los mismos
callbacks siguen decidiendo revelar o abrir ficha. Una carta revelada sin acción
es un control deshabilitado, sin atenuar el arte ni añadir otro paso.

## Rendimiento y accesibilidad

- El canvas usa un único requestAnimationFrame y se detiene al ocultar la pestaña,
  al reducir movimiento y mientras un diálogo lo cubre. La niebla también se pausa.
- IntersectionObserver pausa los bucles decorativos locales fuera de pantalla.
  Los efectos finitos no dejan bucles permanentes; las motas se eliminan al terminar.
- Al desmontar se cancelan frames/animaciones, observadores y listeners. Reducir
  movimiento durante una animación cancela también el tilt y la transición de ruta.
- Con prefers-reduced-motion se apagan TODOS los efectos decorativos, no sólo se
  aceleran. El frente/invertida sigue siendo una orientación estática funcional.
- Sin audio, permisos nuevos, flashes blancos de pantalla completa ni confeti.
- El marco activo y la región de captura no cambian. El anillo es decorativo y el
  progress accesible existente conserva su valor y su nombre.

## Validación y evidencia

- Build final y lint pasan; auditoría de secretos correcta. La guía y los assets
  siguen en el precache de Workbox.
- 99/99 pruebas unitarias pasadas. La pasada completa inicial tuvo 96 e2e pasadas,
  una omitida de Gemini real y una falla de reloj de la prueba diaria: el reloj
  corría los dos segundos previos a medianoche durante la carga. Se pausó el reloj
  de esa prueba (sin cambiar el reloj de la app).
- Tras cerrar la implementación, **7/7 regresiones focales pasaron**: efectos en
  360/430, fecha diaria/medianoche, giro/reverso, Worker real, cámara automática y
  uso PWA sin conexión. Incluyen también la pausa ambiental al abrir/cerrar ficha.
  Los cambios finales de presentación se verificaron en esta pasada; el cierre de observadores añadió después otras 2/2 pruebas de preferencia dinámica, tilt y pausa por diálogo, ambas verdes.
- Matriz de **32 estados**: ocho rutas × 360/430 × movimiento normal/reducido,
  sin scroll horizontal ni controles visibles menores de 44 px.
- Movimiento reducido: **0 animaciones en ejecución**, canvas con **0 píxeles
  pintados**; se prueba también el cambio dinámico de preferencia y cancelación
  de tilt. La orientación de las cartas sigue visible inmediatamente.
- Rendimiento aislado: Chromium headless, 430×900, DPR2, CPU ralentizada 4×,
  120 intervalos RAF: **60.0 fps** de cadencia media normal, p95 **16.8 ms**;
  reducido **59.0 fps**, p95 **16.8 ms**. Es cadencia RAF, no medición de pintura
  ni certificación de Android físico. Véase rendimiento-aislado.json.
- Se conserva además una medición bajo carga de regresiones concurrentes que dio
  **47.1 fps**, para no ocultar sensibilidad a saturación del host. No se usa como
  resultado de un teléfono. Se bajó la resolución ambiental a DPR1
  y limitar densidad; la medición aislada final usa el presupuesto definitivo.
- Revisión independiente: **ship**, limitada a las fases discretas del giro y a
  reduced motion; no certifica fluidez en tiempo real ni el conjunto de efectos.
- Detector final de cambios sin hallazgos; fuentes/identidad conservadas. public/,
  cartas.json, src/lib/, server/, netlify/ y la skill no tienen diferencias.

Las fases del giro están en [normal](docs/efectos/normal/filmstrip.png) y
[reducido](docs/efectos/reducido/filmstrip.png). Los report.json registran los
mismos tiempos 0, 80, 250, 400, 650, 800 y 1000 ms para giro y brillo juntos.
Son capturas deterministas de fases con las animaciones pausadas y buscadas en
su tiempo; no son un vídeo continuo ni una certificación de suavidad. Se incluye
una captura de todo el escenario asentado, sin cortar el halo.

El comando motion-capture de Impeccable se intentó: su Chromium abortó por la
configuración de sandbox/crashpad del entorno. Se usó Playwright con Chromium
headless como alternativa y se corrigió la primera captura inválida antes de
revisarla. La revisión independiente usa la definición motion-reviewer de la
skill y queda en docs/efectos/revision-movimiento.md, con alcance explícito.

## Decisiones y descartes

- Se descartó three.js/WebGL: no añade una mejora necesaria a esta puesta en
  escena y aumentaría el coste inicial, la memoria y el trabajo en Android.
- Se descartaron Framer Motion/GSAP y librerías de partículas: CSS, canvas y WAAPI
  cubren los efectos pedidos sin nuevas dependencias ni peticiones externas.
- Se descartó un motor físico completo: la curva de giro expresa aceleración,
  pausa y asentamiento; no se presenta como simulación física real.
- No se retiene una pantalla anterior para retrasar la navegación con una salida
  cinematográfica: se priorizan foco y scroll. La entrada es breve e interrumpible.
- No se cambian mensajes, textos de cartas ni decisiones del escáner para celebrar
  un resultado. Los efectos sólo observan estados existentes.

## Cómo probar

npm run dev levanta frontend en 3000 y proxy en 3001. En Inicio revela la carta;
en Tiradas baraja/revela todas; en Escanear activa cámara explícitamente y usa la
vista previa. En Guía e Historial toca o mueve el puntero sobre las miniaturas.
Activa después «Reducir movimiento» en tu sistema o emulación del navegador:
la app debe permanecer estática, legible y funcional. Después de una primera carga
completa, desconecta y repite guía, tiradas e historial.

No se ha medido un Android físico de gama media ni un notch real. La emulación
móvil y el throttling de CPU son evidencia parcial; el objetivo de 60 fps en ese
hardware queda pendiente de validación allí. No se inventan cifras de dispositivos.

La muestra de cadencia incluida en la matriz inicial, tomada con regresiones y capturas en paralelo, dio 24.7 fps (media 40.6 ms). Se conserva íntegra; la comparación final aislada está separada para no mezclar condiciones de carga.

Los archivos modificados pasan el formateador. El chequeo global señala siete archivos de pruebas anteriores ajenos a esta pasada; se conservaron sin reformatear.
