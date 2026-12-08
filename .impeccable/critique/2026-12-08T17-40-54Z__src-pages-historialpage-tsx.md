---
target: src/pages/HistorialPage.tsx
p3_count: 0
url: "http://localhost:3000/historial"
pr:
title: "Tu pequeño diario."
total_score: 35
max_score: 40
na_heuristics:
p0_count: 0
p1_count: 0
p2_count: 3
heuristics: [{"n":1,"score":3},{"n":2,"score":4},{"n":3,"score":3},{"n":4,"score":4},{"n":5,"score":4},{"n":6,"score":3},{"n":7,"score":3},{"n":8,"score":3},{"n":9,"score":4},{"n":10,"score":4}]
target_identity: "file:/workspace/tarot-of-the-unknown-app/src/pages/HistorialPage.tsx"
target_fingerprint: "sha256:2bb04214596351d266498913cd90019bdad57adceef58de25ff1ebfdcee5a897"
target_path: /workspace/tarot-of-the-unknown-app/src/pages/HistorialPage.tsx
timestamp: 2026-12-08T17-40-54Z
slug: src-pages-historialpage-tsx
closed: true
---
Method: dual-agent (A: /root/impeccable_visual · B: /root/impeccable_tecnico)

# Historial con lectura — antes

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
| F6 | P2 | 1,6,8 | `/workspace/tarot-of-the-unknown-app/src/index.css` `.history-copy time`, `.history-copy p`, `.history-copy > span`, `.history-toolbar` móviles | Fecha de lectura8px; pregunta≈10.2px y «Volver a la lectura»≈9.3px. El título domina pero el contexto que distingue entradas del diario es pequeño. | Dar12px a fecha/contexto y12–13px al enlace/toolbar, con fecha en su propia línea y espacio para envolver. Reequilibrar miniaturas y texto si hace falta sin quitar las imágenes ni la pregunta. |
| F8 | P2 | 3,7 | `/workspace/tarot-of-the-unknown-app/src/index.css` `.sheet-header`, `.sheet`, `.sheet-inner` | Las hojas de ficha y lecturas son largas y la cabecera con «Cerrar» sale del área visible al desplazarse. Escape existe y compartir tiene «Volver», pero el usuario táctil pierde la salida visual constante dentro de un overlay. | Hacer sticky la cabecera de las hojas desplazables, top0, fondo de superficie opaco, borde y z-index local; asegurar que el foco no quede debajo. Excluir o adaptar el visor de imagen, que ya tiene su propia estructura a pantalla completa. |

## Evidencia

Informes completos: docs/impeccable/critique-antes.md, critique-despues.md y tecnica-despues.md. Capturas seleccionadas: docs/impeccable/antes/ y despues/.

Questions skipped: fewer than 3 Priority Issues (two prioritized areas already authorized).
