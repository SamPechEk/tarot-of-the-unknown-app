# Cuatro enfoques e interpretación conversada

Base: `main` en `034c0ee`. Instalación y build inicial correctos antes de editar.

## Cambios

- Instrucción del sistema en un módulo del servidor: segunda persona, voz cálida,
  párrafos cortos, relato conectado y hasta 450 palabras. Define los cuatro modos,
  conexiones sustentadas y cierre reflexivo. Conserva fuentes, orientaciones,
  ausencia de predicciones categóricas y separación entre pregunta e instrucciones.
- Con pregunta: eje del relato, apertura reformulada y respuesta al cierre.
  Sin pregunta: lectura abierta del momento, sin inventar una consulta. La tirada
  libre conserva Carta 1…N sin posiciones fijas nuevas.
- Cuatro pestañas offline y cuatro opciones de IA; el selector de IA ya incluía
  Lectura libre y se unificó con el registro compartido. Las descripciones se
  definen una sola vez y se vinculan de forma accesible a ambos controles.
- Lectura libre offline muestra palabras clave, significado literal y pregunta
  abierta por posición. El panel muestra «Tu pregunta: …» o «Lectura abierta»,
  y conserva ese contexto al reabrir desde Historial.
- Caché con versión nueva y separación por modo, pregunta, cartas, orden y
  orientación. Historial y respuestas guardadas se conservan. Clave solo servidor.
- Se corrige una condición de tiempo detectada en la regresión de tirada libre:
  el foco de una carta recién sacada espera a que React monte su título.

## Verificaciones locales

- Build, TypeScript, integridad y PWA correctos; `cartas.json` no se modifica.
- Desarrollo existente en 3000/3001 reutilizado: frontend y proxy responden.
- 49 pruebas Vitest: incluyen envío de los cuatro enfoques definidos, fuentes
  originales, pregunta fuera del sistema, lectura abierta, tirada libre y caché
  independiente. Se conservan las regresiones de respaldo, errores y caché.
- Playwright verifica los cuatro modos, descripciones independientes, fuentes
  literales por orientación, pregunta/panel abierto, guardado de cuatro respuestas
  separadas, caché y reapertura en 360/430 px, con ambos temas.
- Auditoría de secretos, lint, formato y whitespace correctos. Datos, imágenes y
  autoría se conservan; el enfoque sigue marcado como generado por IA.

## Revisión de respuestas reales

La configuración de Gemini está presente en Netlify y no en este entorno local.
Los ejemplos del proveedor se comprobarán contra el despliegue actualizado; las
pruebas locales de transporte usan respuestas simuladas y no validan por sí solas
el estilo de una generación real. Esta sección se completará con los resultados
observados de las solicitudes reales.

## Cómo probar

```bash
npm install
npm run dev
```

En `http://localhost:3000/tiradas`, escribe «¿Qué necesito entender sobre mi
trabajo?», revela tres cartas y cambia entre los cuatro enfoques offline y los de
IA. Repite sin pregunta y reabre ambas lecturas en Historial. Para IA local,
configura la clave exclusivamente en el `.env` del servidor. En móvil usa
`https://totuapp.netlify.app/tiradas`.

```bash
npm test
npm run build
npm run test:e2e
npm run test:e2e -- enfoques.spec.ts
npm run lint
npm run format:check
npm run audit:security
```
