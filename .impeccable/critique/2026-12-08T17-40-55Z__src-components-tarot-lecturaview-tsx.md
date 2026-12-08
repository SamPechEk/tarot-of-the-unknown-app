---
target: src/components/tarot/LecturaView.tsx
p3_count: 0
url: "http://localhost:3000/historial"
pr:
title: "Un momento para reflexionar."
total_score: 35
max_score: 40
na_heuristics:
p0_count: 0
p1_count: 0
p2_count: 4
heuristics: [{"n":1,"score":3},{"n":2,"score":4},{"n":3,"score":3},{"n":4,"score":4},{"n":5,"score":4},{"n":6,"score":3},{"n":7,"score":3},{"n":8,"score":3},{"n":9,"score":4},{"n":10,"score":4}]
target_identity: "file:/workspace/tarot-of-the-unknown-app/src/components/tarot/LecturaView.tsx"
target_fingerprint: "sha256:bbf09dd82985a7ab599785bba7b7027049a3993417e9345af56405c8751aff42"
target_path: /workspace/tarot-of-the-unknown-app/src/components/tarot/LecturaView.tsx
timestamp: 2026-12-08T17-40-55Z
slug: src-components-tarot-lecturaview-tsx
closed: true
---
Method: dual-agent (A: /root/impeccable_visual · B: /root/impeccable_tecnico)

# Lectura e interpretación — antes

Refinamiento sobre identidad existente; evaluación visual independiente de A, contrastada con B. Fuentes, imágenes y textos del mazo conservados. No es certificación de accesibilidad.

| H | Heurística | Puntos |
| --- | --- | ---: |
| 1 | Visibilidad del estado | 3 |
| 2 | Correspondencia con el mundo real | 4 |
| 3 | Control y libertad | 3 |
| 4 | Consistencia | 4 |
| 5 | Prevención de errores | 4 |
| 6 | Reconocimiento | 3 |
| 7 | Flexibilidad y eficiencia | 3 |
| 8 | Estética y minimalismo | 3 |
| 9 | Recuperación | 4 |
| 10 | Ayuda | 4 |
| Total | | 35/40 |

## Design specificity

Bosque, ámbar, crema, Cormorant/Inter y arte auténtico: composición propia del mazo. Se conserva el viaje de contemplación, revelado y reflexión.

## Priority Issues

Dos áreas: legibilidad/reconocimiento y salidas/estados de acciones. Hallazgos específicos abajo.

## Personas y carga

Primer uso: instrucciones y alternativas reconocibles. Baja visión/móvil: escala informativa y objetivos táctiles. Teclado: foco, salida y restauración. Se conserva el contenido necesario, los seis filtros y el mapa de catorce capítulos; no se elimina contenido para mejorar la puntuación.

## All Findings

| ID | P | H | Where | What | Fix |
| --- | --- | --- | --- | --- | --- |
| F2 | P2 | 1,6,8 | `/workspace/tarot-of-the-unknown-app/src/index.css` `.bottom-nav a` móvil | Etiquetas de navegación a0.58rem≈9.3px, aunque el objetivo táctil es grande. Son la ubicación y el acceso persistentes de la app; cuesta distinguirlos con baja visión o al usar una mano. | Llevar las etiquetas a11–12px, interlineado estable y peso500 cuando activo. Mantener iconos y cinco destinos, sin aumentar innecesariamente la altura total. |
| F8 | P2 | 3,7 | `/workspace/tarot-of-the-unknown-app/src/index.css` `.sheet-header`, `.sheet`, `.sheet-inner` | Las hojas de ficha y lecturas son largas y la cabecera con «Cerrar» sale del área visible al desplazarse. Escape existe y compartir tiene «Volver», pero el usuario táctil pierde la salida visual constante dentro de un overlay. | Hacer sticky la cabecera de las hojas desplazables, top0, fondo de superficie opaco, borde y z-index local; asegurar que el foco no quede debajo. Excluir o adaptar el visor de imagen, que ya tiene su propia estructura a pantalla completa. |
| F9 | P2 | 1,6,8 | `/workspace/tarot-of-the-unknown-app/src/index.css` `.spread-position`, `.orientation`, `.reading-meta`, `.reading-origin`, `.keyword-path small` | En lecturas, las posiciones y metadatos significativos caen al rango8–10px; las tres imágenes se entienden, pero cuesta conectar posición, orientación y texto al recorrerlas en móvil. | Usar11–12px para posiciones/origen/metadatos, contraste existente y una pauta consistente de espaciado. No aumentar la imagen ni añadir contenido; dejar que nombres y etiquetas envuelvan sin colisiones. |
| F10 | P2 | 8 | `/workspace/tarot-of-the-unknown-app/src/index.css` `.toast-host`, `.toast` con resultados de lectura | Tras revelar/confirmar, la notificación de guardado se superpone al texto de interpretación que acaba de recibir foco; en360 tapa parte del primer significado o de los modos. Es temporal, pero interrumpe el momento de lectura. | Presentar la confirmación en un hueco de estado del resultado, o compactar/reservar su espacio para que no tape el bloque recién revelado. Mantener una sola notificación, su cierre y anuncio accesible. No cambiar cuándo se guarda la lectura. |

## Evidencia

Informes completos: docs/impeccable/critique-antes.md, critique-despues.md y tecnica-despues.md. Capturas seleccionadas: docs/impeccable/antes/ y despues/.

Questions skipped: fewer than 3 Priority Issues (two prioritized areas already authorized).
