# AGENTS.md — Tarot of the Unknown App

Convenciones del repo para Codex y para quien trabaje en él.

## Stack y comandos

- React + TypeScript + Vite + Tailwind CSS v4. PWA, móvil primero.
- `npm install` · `npm run dev` · `npm run build`
- `npm run download-images`: descarga las 78 imágenes a `public/cartas/`.

## Reglas

- `src/data/cartas.json` es la única fuente de verdad de cartas, significados,
  palabras clave y personajes. No inventar significados, personajes ni cartas.
- Toda la interfaz en español.
- Móvil primero: viewports de 360–430 px sin scroll horizontal, objetivos de
  toque de al menos 44 px, safe areas respetadas.
- Estilo visual del mazo y de la serie: verde bosque `#1e3a2f`, ámbar `#d99a3d`,
  crema `#f7f1e3`; las imágenes reales de las cartas son las protagonistas.
- Calidad con metodología **Impeccable** (estandarización integral de UI/UX):
  contrato de interacción consistente (una notificación por evento, foco visible
  al revelar contenido, botones con estado ocupado), componentes reutilizables y
  autoevaluación con reporte antes de entregar.
- Offline-first: guía, tiradas e historial funcionan sin conexión.
- La API key de Gemini vive solo en `.env` del servidor/proxy (`GEMINI_API_KEY`).
  Nunca en el celular, ni en localStorage ni en el bundle del cliente.
  El `.env` va en `.gitignore` y nunca se sube al repo.
- Interpretación por IA con modelos de respaldo en orden (si uno se queda sin
  cuota, probar con el siguiente): gemini-3.5-flash-lite → gemini-3.1-flash-lite →
  gemini-3.6-flash. Se actualizaron tras comprobar los modelos retirados en Google.
  Si todos fallan o no hay conexión, usar la
  interpretación offline con un mensaje amable, sin romper la pantalla.
- Las 78 imágenes aportadas por el usuario en el ZIP se versionan en
  `public/cartas/` para que el repositorio incluya todos los recursos de la web.
  `npm run download-images` queda como utilidad opcional para recuperar faltantes.
- Firma de autoría: pie discreto en todas las pantallas, «Hecho por
  Samuel Pech Ek» con enlace a https://github.com/SamPechEk (abre en pestaña
  nueva).

## Estructura

- `src/data/` datos · `src/components/` componentes · `src/pages/` pantallas
- `public/cartas/` imágenes originales aportadas por el usuario y versionadas
- `server/` proxy mínimo para la API de Gemini (Express o función serverless)
