# Escáner, ampliación y Créditos

Base: `main` en `9cb0f09`. Antes de editar pasaron `npm install` y
`npm run build`. Se conservan las 78 imágenes originales, los bytes de
`cartas.json`, el stack y la firma de autoría.

## Entrega

- **Ampliar la tirada libre:** «Añadir otra carta» funciona desde la lectura y
  desde Historial, en digital y físico. Conserva ID, fecha, pregunta, origen y
  secuencia; solo al reinterpretar actualiza la entrada. Al cambiar las cartas
  retira la IA anterior. Máximo diez, con botón deshabilitado y aviso. Cancelar
  mantiene la versión guardada. El modo físico abre la siguiente carta y conserva
  el marcado anticipado de las ya usadas.
- **Captura:** encuadre con proporción del mazo; captura automática tras ~1 s
  estable con contraste/nitidez, progreso visible, preferencia persistente y
  alternativa manual. Foto previa, repetir, aviso de oscuridad/desenfoque y
  opción de analizarla igualmente; destello y vibración opcional.
- **Identificación:** estado ocupado, foco y desplazamiento suave a candidatas,
  reintento con «Ninguna es mi carta», selección manual y respuesta amable si el
  parecido es insuficiente. El mismo stream continúa entre posiciones mientras
  el diálogo de cámara sigue abierto; cerrarlo, completar o salir lo detiene.
- **Reconocimiento:** encuadre capturado, contorno claro con rectificación y
  recorte de respaldo, giros ±15°, balance de blancos y contraste, primera
  selección de diez cartas y refinamiento a 144×252 por dHash fino y bandas.
  Tres variantes de referencia por orientación. Empates y baja similitud se
  explican; los porcentajes son parecido, no probabilidad calibrada.
- **Aprendizaje:** tras una corrección confirmada, hasta tres firmas por carta en
  ese navegador, sin fotos ni envío a servidores. Mantiene ambas orientaciones.
- **Créditos:** `/creditos`, desde el pie de todas las páginas y desde Aprende,
  con las atribuciones, ISBN y cuatro URLs proporcionadas. Firma del pie intacta.

## Resultados de validación

- Build y TypeScript correctos; PWA precarga también el Worker ampliado. El
  precache pasa de aproximadamente 5,7 a 6,7 MB, sin librerías nuevas en el cliente.
- Desarrollo: se reutilizó el `npm run dev` existente en 3000/3001; frontend y
  `/api/health` responden correctamente mediante Vite y el proxy.
- **42 pruebas Vitest**: integridad literal, mazos, almacenamiento, IA simulada,
  calidad de imagen, geometría, orientación, límite de referencias personales,
  prioridad de correcciones y actualización de lecturas sin IA obsoleta.
- **50 casos Playwright verificados**: 41 regresiones y nueve casos nuevos.
  Incluyen ampliación 2→3→10 en ambos modos a 360/430 px, misma entrada y fecha,
  retiro de IA previa, Créditos, guía, captura automática, manual, preferencia,
  foto previa/reintento, aviso oscuro, foco/desplazamiento suave, continuidad de
  stream y aprendizaje simulado. Las verificaciones nuevas se repitieron de
  forma dirigida tras corregir sus hallazgos.
- Siete rutas, dos temas y tamaños de 360 a 1280 px sin scroll horizontal;
  controles ≥44 px y axe A/AA sin infracciones detectadas en los recorridos
  auditados. Se revisó la captura de candidatas en 360 px.
- Lint, formato, whitespace y auditoría de secretos correctos. Nada de la clave
  del servidor en el bundle ni en localStorage; las fotos no salen del dispositivo.

## Medición del reconocimiento

**No se recibieron fotos reales sobre una mesa.** El usuario confirmó que solo
estaban las imágenes del ZIP. Este banco usa variaciones sintéticas reproducibles
de las 78 imágenes, en ambas orientaciones. Sus resultados no acreditan el
objetivo de ≥90 % top-3 con fotos reales; esa comprobación queda pendiente de un
conjunto real etiquetado. Tampoco se probó hardware de cámara iOS/Android.

| Condición sintética |     Casos |               Top-1 |               Top-3 |
| ------------------- | --------: | ------------------: | ------------------: |
| Frente              |       156 |                 156 |                 156 |
| Ángulo/perspectiva  |       156 |                 150 |                 151 |
| Poca luz            |       156 |                 156 |                 156 |
| Luz cálida          |       156 |                 156 |                 156 |
| Giro +12°           |       156 |                 133 |                 140 |
| Giro −12°           |       156 |                 133 |                 136 |
| Reflejo             |       156 |                 115 |                 123 |
| Desenfoque leve     |       156 |                 156 |                 156 |
| **Total**           | **1.248** | **1.155 (92,55 %)** | **1.174 (94,07 %)** |

Quedan 74 fallos top-3 en este conjunto: 5 en perspectiva, 16 con giro positivo,
20 con giro negativo y 33 con reflejo. Ejemplos: La Luna invertida y Cuatro de
Copas invertida en perspectiva; Siete de Bastos con giro; El Loco con reflejo.
Entre las cartas correctas presentes en el top-3, 1.171 casos conservan también
la orientación correcta. Los originales limpios se reconocen al derecho e
invertidos en las 156 comprobaciones de regresión.

Todos los fallos top-3, sus candidatas y el procedimiento están en
`reports/scanner-benchmark.json` y `scripts/scanner-casos.ts`. La corrección
personal se verificó con una reasignación simulada de firma; no es una medición
de aprendizaje con fotos reales. No se consumió cuota de Gemini en las pruebas.

## Probar y repetir

```bash
npm install
npm run dev
```

Abre `http://localhost:3000/escanear`, activa la cámara y prueba el progreso,
foto previa, captura manual y reintento. En `/tiradas`, interpreta dos cartas
libres, añade una tercera y revisa la misma entrada en Historial. En `/creditos`,
revisa los enlaces. En móvil, usa las mismas rutas en
`https://totuapp.netlify.app`; cámara requiere HTTPS o localhost.

```bash
npm test
npm run build
npm run test:e2e
npm run test:e2e -- mejoras.spec.ts
npm run benchmark:scanner
npm run lint
npm run format:check
npm run audit:security
```

El benchmark no usa las referencias personales ni altera imágenes del mazo.
Las capturas quedan en `test-results/`; la prueba de cámara usa un stream real de
canvas controlado, sin permisos físicos. Historial y preferencias se prueban en
perfiles aislados.
