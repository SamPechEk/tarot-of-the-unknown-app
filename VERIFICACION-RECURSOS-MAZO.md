# Reverso real, tarjetas adicionales y portada

Se siguió `prompt-codex-integrar-reverso-extras-portada.md` y se integraron los
**15 archivos de imagen** de `totu-app-assets.zip`, conservando sus bytes originales.
El README del ZIP se leyó como documentación de los recursos; el README de la app
se actualizó conservando el resto de sus instrucciones.

## Implementación

- `CartaVisual` muestra la foto del reverso real, sin el decorado CSS anterior.
  Mantiene `rotateY(180deg)`, caras ocultas por detrás, transición de 0,8 s y los
  mismos controles de revelar y abrir ficha. Las ranuras físicas vacías también
  muestran la foto, conservando su botón de escanear o elegir.
- Aprende incluye las seis referencias en el orden pedido: Mayores 0–X,
  Mayores XI–XXI, Copas, Hachas, Pentáculos y Bastos. La Guía enlaza directamente
  con la sección y dirige allí el foco.
- Créditos muestra agradecimiento y artista dentro de «El mazo», con el enlace
  `https://www.quarterpress.com`. Se mantienen las atribuciones y la firma del pie.
- Las ocho tarjetas comparten un visor basado en `Sheet`, a pantalla completa,
  con ampliación, desplazamiento dentro de la foto, vista completa, cierre y
  restauración del foco y del lugar de la página. Incluye carga, error y reintento.
  Las imágenes y su texto inglés se conservan; los controles están en español.
- Inicio muestra la caja junto al abanico, con el pie solicitado. Los cuatro
  iconos son los aportados, incluido el maskable específico. El manifiesto solo
  cambia esa ruta; nombre, descripción y colores se conservan. Open Graph y
  Twitter apuntan a la imagen de 1200×630.
- El Manual explica reverso, referencia rápida y tarjetas de Créditos con lenguaje
  sencillo. README y DESIGN reflejan los recursos reales.

## Ajuste necesario del build

Se detectó que `scripts/generar-firmas.ts` también sobrescribía los iconos con
El Sol en cada build. Se retiró exclusivamente ese bloque y su importación de
`mkdir`; el cálculo de referencias del escáner se mantiene igual. Así, el build
conserva los cuatro PNG originales aportados. No se añadieron dependencias.

## Validaciones realizadas

- Instalación y build inicial: correctos. Build con la integración: correcto,
  sin errores de TypeScript.
- `npm test`: **99/99 correctas**.
- Suite completa final de navegador: **91 correctas y 1 omitida**, de 92.
  La omitida es la prueba opcional anterior de cámara con Gemini real, que necesita
  una foto y variables explícitas. Se actualizó la prueba de la ficha para distinguir
  su imagen frontal del nuevo reverso; el giro y el foco siguen verificados.
- Pruebas específicas nuevas: **8/8 correctas**. Verifican los 15 recursos HTTP
  200, medidas y hashes de los iconos después del build, manifiesto, etiquetas
  sociales, reverso en Inicio y tiradas 1/3/10/libre, ranuras físicas, ambas páginas
  de tarjetas, error y reintento.
- A **360 y 430 px**, las seis referencias abren a pantalla completa, permiten
  ampliar, recorrer y restaurar la imagen; cerrar devuelve el foco y el mismo
  desplazamiento. Sin scroll horizontal de página. Auditoría automática de
  contraste y controles en el visor: sin incidencias AA detectadas.
- Sin conexión tras una primera visita: los **15 archivos** responden desde el
  navegador; se muestran el reverso y las **ocho tarjetas** dentro del visor.
  No se modificó la configuración de Workbox: el precache existente los incluye.
- Se compararon los **15 archivos con el ZIP, byte por byte, después del build**:
  idénticos. El precache generado contiene 109 recursos, 7862,81 KiB.
- `cartas.json` conserva su SHA-256:
  `82615bd4d9abab2c9132d61245d3b5864e586a5b5a1da149bc6c64e98848beb8`.
  Las 78 imágenes y las firmas del escáner no cambiaron. Tampoco se modificaron
  la lógica de tiradas, el escáner, la identificación ni la interpretación por IA.
- No quedan clases `back-emblem`, `back-name`, `back-star`, `back-corner` ni el
  pseudo-elemento decorativo del reverso. Lint, formato y auditoría de secretos:
  correctos.

## Comprobación de la web publicada

En `https://totuapp.netlify.app` se descargaron los **15 recursos** con HTTP 200
y se compararon con el ZIP: todos conservan exactamente los mismos bytes.
También se verificaron el manifiesto maskable y las etiquetas sociales publicadas.
Chromium completó **3 pruebas de interfaz reales en la web publicada**: las seis
referencias a 360 px, ambas tarjetas de Créditos y el recorrido sin conexión con
los 15 recursos y ocho tarjetas. El cliente HTTP de Playwright no alcanzó el sitio
desde este entorno; para los archivos y metadatos se usó el cliente HTTP de Python,
que sí accede por la conexión disponible. La verificación no simula esas descargas.

## Revisión visual y alcance

Se capturaron Inicio, la caja con el abanico, las seis referencias, Créditos y el
visor a 360, 430 y 1280 px, además de la galería en tema claro. Se abrieron las
capturas para revisar las fotos completas, los títulos, el enlace del artista y
los controles. Las capturas se adjuntan como evidencia de la entrega.

Se verificaron los archivos de iconos y el manifiesto, **no una reinstalación en
un dispositivo Android/iOS físico**. Si una instalación conserva El Sol, puede
ser necesario reinstalar la app para renovar el icono. La prueba de modo sin
conexión se hizo con el navegador y su Service Worker real.

## Cómo comprobarlo

1. En Inicio, toca la carta del día con el reverso real y comprueba el giro.
2. Prepara una tirada digital y revisa las cartas boca abajo; en mazo físico,
   revisa sus ranuras pendientes.
3. En Aprende, abre las seis tarjetas, amplía y cierra. Desde Guía, usa el acceso
   a la referencia rápida. En Créditos, abre agradecimiento y artista.
4. Después de una primera carga, desconecta internet y repite la consulta.
5. Para revisar los iconos, usa la portada del manifiesto y, si hace falta,
   reinstala la app desde el menú del navegador.

```bash
npm install
npm run build
npm test
npm run test:e2e
npm run test:e2e -- recursos-mazo.spec.ts
```
