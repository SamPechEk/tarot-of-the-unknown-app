# Cuatro enfoques e interpretación conversada

Base: `main` en `034c0ee`. Instalación y build inicial correctos antes de editar.

## Cambios

- Instrucción del sistema en un módulo del servidor: segunda persona, voz cálida,
  párrafos cortos, relato conectado y hasta 450 palabras. Define los cuatro modos,
  conexiones sustentadas y cierre reflexivo. Mantiene las restricciones de fuentes
  y orientaciones, la prohibición de predicciones categóricas y la separación entre
  pregunta e instrucciones.
  Los significados orientados se incluyen además como fuentes verificadas en el
  sistema; las preguntas permanecen fuera. Generación con temperatura 0,3 para
  reducir variaciones, conservando los límites de tokens y modelos de respaldo.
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
- 54/54 pruebas Playwright de la suite completa tras corregir el foco. Dos
  ejecuciones previas habían detectado ese fallo intermitente al sacar otra carta;
  se corrigió la sincronización con el montaje, sin relajar las comprobaciones.
  La suite verifica los cuatro modos, descripciones independientes, fuentes
  literales por orientación, pregunta/panel abierto, guardado de cuatro respuestas
  separadas, caché y reapertura en 360/430 px, con ambos temas; también las tiradas
  digitales y físicas, el escáner, el funcionamiento offline y la ampliación libre.
- Auditoría de secretos, lint, formato y whitespace correctos. Datos, imágenes y
  autoría se conservan; el enfoque sigue marcado como generado por IA.

## Revisión de respuestas reales

Se hicieron cinco solicitudes reales al proxy publicado con la versión 4 de la
instrucción, en el commit `6cdf5e6`. La configuración de Gemini está en Netlify;
no se leyó ni copió la clave al entorno local. Este reporte publica únicamente
los resultados resumidos; las respuestas completas se conservan localmente.
Son muestras de prueba con cartas elegidas para la validación y una pregunta
tomada del ejemplo del encargo, sin usar el Historial de ninguna persona.

La misma tirada se utilizó en las cinco: El Loco al derecho en Pasado, El Mago en
posición invertida en Presente y La Estrella al derecho en Futuro. Las primeras
cuatro usan la pregunta del ejemplo del encargo; la quinta no tiene pregunta.

| Enfoque       | Pregunta | HTTP | Palabras | Modelo observado      |
| ------------- | -------- | ---- | -------- | --------------------- |
| Clásica       | Sí       | 200  | 344      | gemini-3.1-flash-lite |
| Sombra        | Sí       | 200  | 246      | gemini-3.5-flash-lite |
| Consejo       | Sí       | 200  | 310      | gemini-3.5-flash-lite |
| Lectura libre | Sí       | 200  | 294      | gemini-3.5-flash-lite |
| Lectura libre | No       | 200  | 282      | gemini-3.5-flash-lite |

Revisión manual de esta muestra:

- Las cinco respuestas usan segunda persona, párrafos y conexiones entre el
  impulso inicial, el uso del poder en el presente y la esperanza. No añaden
  cartas ni personajes. Todas quedan por debajo de 450 palabras.
- Las cuatro con pregunta retoman el trabajo al abrir y lo responden al cerrar.
  La quinta presenta una lectura abierta, sin atribuir una consulta laboral.
- Sombra pregunta por situaciones éticas que podrían estarse evitando; Consejo
  propone revisar una decisión por escrito y conversar con alguien de confianza.
  Libre sigue el contraste que surge de las cartas sin imponer esa lente práctica.
- La revisión de las muestras anteriores había detectado sustituciones del
  significado invertido por «falta de confianza». Por eso se añadieron las fuentes
  literales al sistema y se redujo la temperatura. En esta muestra final El Mago
  invertido conserva el tema recibido: mal uso del poder y fallas éticas.
- **Límite observado:** Clásica todavía presenta la transitoriedad de una etapa
  con más certeza de lo solicitado, y hay alguna concordancia mejorable al nombrar
  una orientación. La instrucción prohíbe certezas y órdenes, pero esta
  revisión no permite declarar perfecto el cumplimiento estilístico del proveedor.
  Se conserva la muestra íntegra localmente para poder evaluar ese límite.

La app publicada también pasó los cuatro casos de `enfoques.spec.ts` en
360/430 px, con pregunta y sin ella. En esas pruebas de interfaz la API se
intercepta con respuestas simuladas y se bloquea el service worker para comprobar
el transporte y la caché; las cinco solicitudes anteriores sí usan Gemini real.

## Cómo probar

```bash
npm install
npm run dev
```

En `http://localhost:3000/tiradas`, escribe una pregunta, revela tres cartas y
cambia entre los cuatro enfoques offline y los de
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
