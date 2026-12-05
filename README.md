# Tarot of the Unknown — App

App web del mazo **Tarot of the Unknown**, creado por el artista Chris Smith
(Quarter Press) e inspirado en la miniserie animada *Over the Garden Wall*
(Wirt y Greg perdidos en el bosque de lo Desconocido).

La app reúne en un solo lugar:

- **Guía en español** de las 78 cartas, con imagen, palabras clave y significado
  al derecho y al revés.
- **Tiradas**: carta del día, Pasado · Presente · Futuro y Cruz Celta.
- **Escáner de cartas**: identifica con la cámara (o foto) la carta que te salió.
- **Interpretación por IA** con la API de Gemini (opcional, con modelos de respaldo).
- **Historial** de lecturas y sección **Aprende**.

## Estado

Scaffold listo para conectar a Codex. La app completa se construye con Codex
a partir del **prompt maestro** generado por Gemini (la petición para generarlo
está en `peticion-gemini-tarot-app.md`, fuera de este repo).

## Stack

- React + TypeScript + Vite + Tailwind CSS v4
- PWA: instalable en el celular y usable sin conexión (guía y lecturas offline)
- Sin cuentas y sin backend propio, salvo un proxy mínimo para la API de Gemini
- Lecturas guardadas en localStorage

## Puesta en marcha

```bash
npm install
npm run download-images   # descarga las 78 imágenes de las cartas a public/cartas/
npm run dev               # desarrollo
npm run build             # build de producción
```

## Imágenes de las cartas

Las imágenes **no se suben al repo** (ver `.gitignore`). Se descargan con
`npm run download-images` desde el CDN público de Elvi Tarot, que publica las
fotos de las cartas de este mazo. Sin ellas, la app muestra los nombres y
textos pero no las imágenes.

## Variables de entorno

Copia `.env.example` como `.env` y pon tu key:

```bash
cp .env.example .env
```

- `GEMINI_API_KEY`: key de la API de Gemini (Google AI Studio).
- La key **solo vive en el `.env` del servidor/proxy**. Nunca se guarda en el
  celular, ni en localStorage ni en el bundle del cliente. El `.env` va en
  `.gitignore` y nunca se sube al repo.

## Datos

`src/data/cartas.json` es la **única fuente de verdad**: las 78 cartas con
número, nombre, personaje, palo, elemento, palabras clave, significado al
derecho y significado invertida. Los significados vienen de la guía pública de
Elvi Tarot, traducidos al español. **Prohibido inventar significados,
personajes o cartas.**

La guía oficial del creador (*Completely Traversing the Unknown*, Quarter Press,
2024) NO es parte del proyecto: es de pago y no se incluye.

## Estructura

```text
src/
  data/cartas.json     # las 78 cartas (única fuente de verdad)
  App.tsx              # pantalla inicial del scaffold
  main.tsx             # entrada
  index.css            # Tailwind + tokens del tema (bosque, ámbar, crema)
public/cartas/         # imágenes de las cartas (se descargan, no se suben)
scripts/download-images.mjs
server/                # (lo crea Codex) proxy mínimo para la API de Gemini
```

## Atribución

Mazo Tarot of the Unknown e ilustraciones: Chris Smith / Quarter Press.
Inspirado en *Over the Garden Wall* (Cartoon Network). Proyecto personal, sin
afiliación con el creador.

## Autoría

Hecho por [Samuel Pech Ek](https://github.com/SamPechEk).
