disposition: ship

## continuity

Alcance: fases discretas del revelado de la carta diaria y su equivalente reducido; no es aprobación de toda la app. Se leyeron ambos `docs/efectos/{normal,reducido}/report.json`, sus filmstrips y límites. Los informes describen la misma acción/región; los 16 PNG de fases/antes decodifican a 212×337, y los dos `settled-stage.png` a 324×380.

En `normal/antes.png` → `normal/paso-0.png` (0 ms) el reverso conserva posición, escala y luminosidad inicial. `paso-1.png` (80), `paso-2.png` (250), `paso-3.png` (400) y `paso-4.png` (650) describen un solo giro con canto central; `paso-5.png` (800) → `paso-6.png` (1000) conserva el frente y su inclinación. El brillo del reverso ya se busca junto al giro según el informe; no vuelve a contaminar el fotograma inicial.

Comprobaciones dentro de la región: sin `entrance-replay` observable entre 0–1000 ms; sin `crossfade-dip` de sustitución, porque los dorsos/frentes se separan por giro y no se ven superpuestos; sin `orphan-linger` en 800–1000; sin `end-paint-swap` entre esos dos fotogramas. No se percibe salto de sombra/contorno (`start-jump`/`end-jump`, `box-shadow`) en antes→0 ni 800→1000 dentro del recorte. `normal/settled-stage.png` muestra la carta y el halo contenidos. No se han medido sumas de opacidades ni sombras exteriores durante todo el giro.

## craft

Los 800 ms declarados son defendibles para el momento focal deliberado: arranque contenido a 80 ms, cambio principal alrededor del canto a 400 ms y llegada que desacelera entre 650 y 800 ms. En estas fases hay un solo protagonista, el arte real permanece legible al asentarse y el ambiente no lo desplaza. No se juzgan duración de otros efectos, salida, interrupciones ni fluidez entre muestras. Los tiempos son posiciones sintéticas, no mediciones de reproducción real ni validación de 60 fps/Android.

## reduced_motion

`reducido/report.json` declara `reducedMotion: true`. `reducido/antes.png` muestra reverso; `paso-0.png` (0 ms) muestra directamente el frente. `paso-0.png`…`paso-6.png` (0–1000 ms) mantienen la misma geometría y el informe registra la misma matriz final en todas las fases. El significado del revelado se conserva sin desplazamiento espacial ni sheen visible. El estado final coincide con el normal (`settled-stage.png` de ambas carpetas). Este resultado cubre el revelado capturado; no certifica movimiento reducido en todos los efectos.

## material_fixes

Ninguna pendiente dentro del alcance de fases del revelado. Resueltas las carencias iniciales de evidencia: ahora hay informes equivalentes, giro realmente visible, región sin la barra inferior, muestreo conjunto de giro y sheen, y asentado adicional a 1000 ms. Referencias: ambos `report.json`, ambos `filmstrip.png`, `normal/paso-3.png` (400 ms) y ambos `paso-6.png` (1000 ms). Sin regresión material visible en esta pasada.

Para una aprobación de fluidez real, interrupción, sombras durante todo el giro o resto de efectos harían falta capturas adicionales de esos casos; esta disposición no los incluye. No se infiere rendimiento de hardware a partir de `docs/efectos/mediciones.json`.

## keep

Conservar el único giro focal, su inclinación final estable, el reverso y frente reales, el sheen sincronizado y discreto, la carta por delante del ambiente y el cambio inmediato completamente estático en movimiento reducido. Mantener las limitaciones explícitas de la evidencia.
