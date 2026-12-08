---
target: src/pages/InicioPage.tsx
p3_count: 0
url: "http://localhost:3000/"
pr:
title: "Entre los árboles, una nueva mirada."
total_score: 36
max_score: 40
na_heuristics:
p0_count: 0
p1_count: 0
p2_count: 2
heuristics: [{"n":1,"score":3},{"n":2,"score":4},{"n":3,"score":4},{"n":4,"score":4},{"n":5,"score":4},{"n":6,"score":3},{"n":7,"score":3},{"n":8,"score":3},{"n":9,"score":4},{"n":10,"score":4}]
target_identity: "file:/workspace/tarot-of-the-unknown-app/src/pages/InicioPage.tsx"
target_fingerprint: "sha256:338ca16e42c4ca87537daa817aeaea1fe0fab8cb564b2a32c6296b56761e606e"
target_path: /workspace/tarot-of-the-unknown-app/src/pages/InicioPage.tsx
timestamp: 2026-12-08T17-40-53Z
slug: src-pages-iniciopage-tsx
closed: true
---
Method: dual-agent (A: /root/impeccable_visual · B: /root/impeccable_tecnico)

# Inicio — antes

Refinamiento sobre identidad existente; evaluación visual independiente de A, contrastada con B. Fuentes, imágenes y textos del mazo conservados. No es certificación de accesibilidad.

| H | Heurística | Puntos |
| --- | --- | ---: |
| 1 | Visibilidad del estado | 3 |
| 2 | Correspondencia con el mundo real | 4 |
| 3 | Control y libertad | 4 |
| 4 | Consistencia | 4 |
| 5 | Prevención de errores | 4 |
| 6 | Reconocimiento | 3 |
| 7 | Flexibilidad y eficiencia | 3 |
| 8 | Estética y minimalismo | 3 |
| 9 | Recuperación | 4 |
| 10 | Ayuda | 4 |
| Total | | 36/40 |

## Design specificity

Bosque, ámbar, crema, Cormorant/Inter y arte auténtico: composición propia del mazo. Se conserva el viaje de contemplación, revelado y reflexión.

## Priority Issues

Dos áreas: legibilidad/reconocimiento y salidas/estados de acciones. Hallazgos específicos abajo.

## Personas y carga

Primer uso: instrucciones y alternativas reconocibles. Baja visión/móvil: escala informativa y objetivos táctiles. Teclado: foco, salida y restauración. Se conserva el contenido necesario, los seis filtros y el mapa de catorce capítulos; no se elimina contenido para mejorar la puntuación.

## All Findings

| ID | P | H | Where | What | Fix |
| --- | --- | --- | --- | --- | --- |
| F1 | P2 | 6,7,8 | `/workspace/tarot-of-the-unknown-app/src/index.css` `.home-hero`, `.daily-stage`, `.daily-reading` móviles | En360×800 el primer viewport termina dentro de la carta; el botón «Descubrir mi carta» está cerca de y960. La tarjeta es pulsable, pero el texto que lo explica llega después y a430 sólo asoma al final. Un primer uso puede contemplar sin descubrir cómo empezar. | Reducir altura y separación vertical del escenario móvil, o colocar el bloque de acción explicativo antes del escenario manteniendo la carta protagonista. Conservar el giro y el arte. Hacer visible una instrucción/acción inequívoca antes del borde inferior útil. |
| F2 | P2 | 1,6,8 | `/workspace/tarot-of-the-unknown-app/src/index.css` `.bottom-nav a` móvil | Etiquetas de navegación a0.58rem≈9.3px, aunque el objetivo táctil es grande. Son la ubicación y el acceso persistentes de la app; cuesta distinguirlos con baja visión o al usar una mano. | Llevar las etiquetas a11–12px, interlineado estable y peso500 cuando activo. Mantener iconos y cinco destinos, sin aumentar innecesariamente la altura total. |

## Evidencia

Informes completos: docs/impeccable/critique-antes.md, critique-despues.md y tecnica-despues.md. Capturas seleccionadas: docs/impeccable/antes/ y despues/.

Questions skipped: fewer than 3 Priority Issues (two prioritized areas already authorized).
