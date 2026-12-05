# Reporte de entrega

## Corrección del despliegue en Netlify

Se reprodujo el fallo en `https://totuapp.netlify.app`: la portada y las imágenes
respondían 200, pero `/api/health`, `/api/interpretar` y la entrada directa a
`/guia` respondían 404. Faltaban una función backend desplegable y las reglas SPA;
las variables de entorno no crean por sí mismas un proceso Express en Netlify.

Se añadieron `netlify.toml` y `netlify/functions/api.mts` con ruta `/api/*`. La
API reutiliza el validador y los datos originales como módulos empaquetables,
sin lecturas de archivos que falten al ejecutar la función. Se conservan la
caché, el respaldo entre modelos y las respuestas controladas en español.
En Netlify se limitan los intentos a 15 s y el presupuesto global a 50 s.

La reproducción con Netlify CLI 27.23.0, sin publicar desde el CLI, confirma:

- `/api/health`: 200 con JSON y sin exponer secretos.
- Las cinco rutas internas: 200 con la aplicación, incluso al entrar directamente.
- `/api/desconocida`: 404 JSON, sin caer en el HTML del frontend.
- `POST /api/interpretar` sin clave: 503 controlado; la guía offline sigue disponible.
- Manifest con `Content-Type: application/manifest+json` y service worker sin caché larga.
- **30 pruebas unitarias/integración aprobadas**, incluidas doce para la API
  serverless, validación, caché, tiempo máximo, CORS, límite por IP y diagnóstico
  de errores sin revelar cuerpos del proveedor ni secretos.
- **15 pruebas E2E aprobadas contra Netlify Dev**, incluidos los cinco tamaños,
  ambos temas, escáner real, recorrido PWA sin conexión y aviso explícito de cuota.

Tras desplegar el arreglo se verificó en producción que `/api/health` y `/guia`
responden 200, y que la función recibe configuración de IA. La primera consulta
real devolvió un 503 del proveedor; se añadieron códigos de diagnóstico seguros
para distinguir cuota, credenciales, modelos y red. La presencia de una clave en
health no certifica que Google la acepte o que su proyecto tenga cuota.

El diagnóstico en producción identificó `modelo_no_disponible` con estado 404
de Google. Se actualizaron los modelos predeterminados a
`gemini-3.5-flash-lite → gemini-3.1-flash-lite → gemini-3.6-flash`, contrastados con
el catálogo y la guía de retiros del proveedor, y se retiró el parámetro
`temperature` por compatibilidad. La variable existente `GEMINI_MODELS` de Netlify
debe actualizarse también, ya que tiene prioridad sobre el valor predeterminado.

La configuración del usuario debe usar `CORS_ORIGIN=https://totuapp.netlify.app`,
sin `:3000`. `PORT` no se utiliza en Netlify, y `VITE_API_BASE_URL` puede permanecer
sin definir. La clave y los modelos deben estar disponibles en el alcance
**Functions**. El README contiene los pasos y las referencias oficiales.

Para repetir la auditoría de navegador contra el emulador, después de generar
`dist/` e iniciar Netlify Dev en 8888:

```bash
PLAYWRIGHT_BASE_URL=http://localhost:8888 npm run test:e2e
```

El reporte original de la implementación se conserva a continuación.

Fecha: 4 de diciembre de 2026. Repositorio: `tarot-of-the-unknown-app`, versión 1.0.0.

## Resultado

Se completó el scaffold existente sin recrear el stack. Se implementaron Inicio,
Tiradas, Escanear, Guía, Historial y Aprende, con interfaz en español, temas
oscuro/claro, firma de autoría y navegación inferior de cinco accesos.

La carta diaria usa la fecha civil local, es estable durante el día, persiste su
revelado y se renueva al cruzar la medianoche. Las tiradas de 1, 3 y 10 cartas
usan Fisher–Yates sin repeticiones, invertidas opcionales al 30 %, volteo
individual/completo y guardado único. La Cruz Celta incluye mapa navegable y
lista secuencial. El historial permite reabrir lecturas y borrar con diálogo.

La guía y el selector manual comparten búsqueda insensible a acentos y filtros.
Las fichas muestran literalmente palabras clave, personaje y ambos significados.
El motor offline ofrece Clásica, Sombra, Consejo y análisis conjunto basado en
conteos y recorrido de palabras clave. La IA está identificada en un panel aparte.

El escáner analiza fotos localmente en Web Worker mediante dHash de 64 bits y
histograma RGB de 64 dimensiones. Hay firmas de las 78 cartas en ambas
orientaciones; devuelve tres sugerencias y exige confirmar antes de interpretar.
La cámara solo se solicita mediante botón, explica el permiso y se detiene al
salir. Una denegación mantiene disponibles galería y selección manual.

## Integridad y seguridad

- **78/78 cartas**, 22 Arcanos Mayores y 14 por cada palo: Bastos, Copas, Hachas y Oros.
- **78/78 imágenes del ZIP**, decodificables y con respuesta HTTP 200.
- El JSON del ZIP coincide con el del repo. `src/data/cartas.json` conserva los
  bytes originales; el formateador lo excluye. SHA-256:
  `82615bd4d9abab2c9132d61245d3b5864e586a5b5a1da149bc6c64e98848beb8`.
- Los datos publicados en `/cartas.json` se generan desde esa fuente y se
  verificaron byte a byte. No hay un segundo archivo editable de significados.
- `.env` y `.env.*` están ignorados por Git; `.env.example` está permitido.
  Por instrucción del usuario, las 78 imágenes del ZIP se incluyen en el repositorio.
- La clave de Gemini solo se lee en el servidor. No hay campo de clave en la
  interfaz ni secretos en localStorage. El endpoint acepta solo campos
  permitidos y valida nombres, orientación, posiciones, tamaño y cantidad.
- Se compiló con un valor centinela artificial en la variable de servidor y se
  buscaron nombres de clave, patrones de Google y ese valor en `src/` y `dist/`:
  **sin coincidencias**. No se proporcionó ni utilizó una clave real.

## Pruebas de dominio y proxy

**18 pruebas unitarias/integración aprobadas** mediante Vitest:

- Estabilidad diaria y cambio en 400 medianoches consecutivas.
- Búsqueda de las 78 cartas, filtros, acentos y estado sin coincidencias.
- 500 tiradas por tipo sin repeticiones; toggle desactivado y umbral del 30 %.
- Significados literales en ambas orientaciones y conteos de lectura conjunta.
- Guardado sin duplicados, respuestas IA persistidas y datos corruptos tolerados.
- 78 firmas dobles normalizadas y reconocimiento de las **156 imágenes de
  referencia** (78 al derecho y 78 rotadas) con la carta correcta en primer lugar.
- Respaldo `gemini-2.5-flash → gemini-2.0-flash → gemini-2.5-flash-lite` ante
  429/503, timeout y respuestas vacías; manejo de 500, ausencia de red y de clave.
- Reutilización de caché, TTL de 24 horas, límite LRU de 200 entradas y agrupación
  de llamadas simultáneas. Una clave rechazada no provoca reintentos inútiles.
- Entrada inválida rechazada, JSON de error en español y health sin secretos.

Las respuestas del proveedor se simulan de forma controlada en estas pruebas.
No se validó una llamada real a Google ni una cuota de cuenta.

## Auditoría móvil y PWA

**14 pruebas E2E aprobadas** en Chromium headless contra Express de producción.

| Tamaño   | Seis pantallas, dos temas | Scroll horizontal | Controles ≥44 px |
| -------- | ------------------------- | ----------------- | ---------------- |
| 360×800  | Correcto                  | Ninguno           | Correcto         |
| 390×844  | Correcto                  | Ninguno           | Correcto         |
| 430×932  | Correcto                  | Ninguno           | Correcto         |
| 768×1024 | Correcto                  | Ninguno           | Correcto         |
| 1280×900 | Correcto                  | Ninguno           | Correcto         |

Son 60 combinaciones de ruta, tema y tamaño. Además se ejecutó axe con reglas
WCAG A/AA en las seis rutas, ambos temas y anchos de 360 y 430 px: **24 análisis
sin infracciones detectadas**. Esto no equivale a una certificación integral WCAG.

Flujos comprobados en navegador: ficha literal y foco restaurado, medianoche,
tiradas completas, guardado único, reapertura y eliminación del historial,
interruptor de invertidas persistido, Worker real con archivo de prueba,
confirmación obligatoria, selección manual, permiso de cámara denegado y
degradación de IA sin ocultar los textos offline.

También se verificaron el contrato mínimo de petición IA y la caché persistente:
una segunda consulta equivalente no emite otra llamada y una respuesta guardada
se puede volver a consultar sin conexión.

El manifest tiene idioma español, alcance raíz, modo standalone e iconos de
192/512 px. El service worker queda activo tras la primera carga y precarga
**97 recursos**, aproximadamente **5.53 MiB** con las imágenes del ZIP. Incluye
shell, fuentes, datos literales, Worker, iconos y cartas. Se activó modo offline y
se comprobó navegación por las seis rutas, acceso HTTP a las 78 imágenes desde
caché, barajado, lectura, historial y reconocimiento por foto.

`viewport-fit=cover` y áreas seguras están declaradas en cabecera y navegación.
Las capturas de los cinco tamaños quedan en `test-results/inicio-*.png` al
ejecutar las pruebas; el informe interactivo está en `playwright-report/`.

## Auditoría Impeccable

Se aplicó `critique → simplify → layout → typeset → polish → harden`.
La [documentación de diseño](DESIGN.md) detalla tokens, tipografía, espaciado,
variantes y contrato de interacción.

| Área (20 puntos cada una) |    Inicial |      Final |
| ------------------------- | ---------: | ---------: |
| Jerarquía visual          |         18 |         19 |
| Componentes               |         18 |         19 |
| Contrato de interacción   |         17 |         19 |
| Ergonomía móvil           |         14 |         19 |
| Accesibilidad             |         16 |         18 |
| **Autoevaluación**        | **83/100** | **94/100** |

Se corrigieron desbordamientos decorativos en tamaños estrechos, contraste del
contador activo en tema claro, foco y nombre accesible al revelar, restauración
de scroll entre modales, caché/fechas corruptas y entradas duplicadas del precache.
El resultado supera el objetivo de 90 puntos. La puntuación es una autoevaluación
interna, no una auditoría externa.

## Comandos reproducibles

```bash
npm install
npm run preparar-datos
npm run dev
```

Frontend y proxy arrancan juntos en 3000/3001. Se comprobó HTTP 200 en el
frontend y `/api/health` con `aiConfigured: false`, como corresponde a la ausencia
de clave. Para validar y generar producción:

```bash
npm test
npm run build
npm run test:e2e
npm run audit:security
npm run lint
npm run format:check
npm start
```

Build estricto, lint y formato pasan. El repositorio incluye las 78 imágenes;
`npm run download-images` queda como herramienta opcional de recuperación de
faltantes. El README incluye el despliegue en Render como servicio único y la
alternativa separada con CORS.

## Límites de la comprobación

No se hicieron pruebas en un celular físico ni se verificó instalación mediante
Safari/iOS. El reconocimiento se verificó con referencias controladas; no se
midió precisión con fotografías de campo, perspectiva o iluminación variable.
El porcentaje expresa parecido visual y siempre se confirma manualmente.
La IA real requiere configurar la clave en el servidor. El reverso de la app es
ornamental propio porque los archivos entregados no incluyen el original.
