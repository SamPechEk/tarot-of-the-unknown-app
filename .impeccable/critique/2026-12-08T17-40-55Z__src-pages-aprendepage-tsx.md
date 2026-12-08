---
target: src/pages/AprendePage.tsx
p3_count: 0
url: "http://localhost:3000/aprende"
pr:
title: "Aprende a mirar."
total_score: 31
max_score: 36
na_heuristics: 5
p0_count: 0
p1_count: 0
p2_count: 2
heuristics: [{"n":1,"score":3},{"n":2,"score":4},{"n":3,"score":4},{"n":4,"score":3},{"n":6,"score":3},{"n":7,"score":3},{"n":8,"score":3},{"n":9,"score":4},{"n":10,"score":4}]
target_identity: "file:/workspace/tarot-of-the-unknown-app/src/pages/AprendePage.tsx"
target_fingerprint: "sha256:eb6f56d7f1835ae8806a36a1c586903ddcc74990f1fef2e34db79a8f2ac23406"
target_path: /workspace/tarot-of-the-unknown-app/src/pages/AprendePage.tsx
timestamp: 2026-12-08T17-40-55Z
slug: src-pages-aprendepage-tsx
closed: true
---
Method: dual-agent (A: /root/impeccable_visual · B: /root/impeccable_tecnico)

# Aprende — antes

Refinamiento sobre identidad existente; evaluación visual independiente de A, contrastada con B. Fuentes, imágenes y textos del mazo conservados. No es certificación de accesibilidad.

| H | Heurística | Puntos |
| --- | --- | ---: |
| 1 | Visibilidad del estado | 3 |
| 2 | Correspondencia con el mundo real | 4 |
| 3 | Control y libertad | 4 |
| 4 | Consistencia | 3 |
| 5 | Prevención de errores | n/a |
| 6 | Reconocimiento | 3 |
| 7 | Flexibilidad y eficiencia | 3 |
| 8 | Estética y minimalismo | 3 |
| 9 | Recuperación | 4 |
| 10 | Ayuda | 4 |
| Total | | 31/36 |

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
| F7 | P2 | 4,6,7,8 | `/workspace/tarot-of-the-unknown-app/src/index.css` `.learn-aside .text-link` y `/workspace/tarot-of-the-unknown-app/src/pages/AprendePage.tsx` enlaces existentes | «Mi primera tirada →Manual de la app →» se presenta sin separación real a360,430 y escritorio. Parecen un enlace largo o una etiqueta partida; dificulta reconocer dos destinos distintos. | Agrupar los dos enlaces en columna o flex con wrap y gap explícito12–16px, conservando min-height44px. Mantener textos y destinos existentes. |

## Evidencia

Informes completos: docs/impeccable/critique-antes.md, critique-despues.md y tecnica-despues.md. Capturas seleccionadas: docs/impeccable/antes/ y despues/.

Questions skipped: fewer than 3 Priority Issues (two prioritized areas already authorized).
