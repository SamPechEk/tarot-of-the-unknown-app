# Identificar cartas de otro mazo con IA

Base: `main` en `d6debc7`. `npm install` y build inicial correctos antes de editar.

## Implementación

- Tercer modo del identificador compartido: cámara y galería, JPEG máximo 1024 px,
  calidad 0,8, original máximo 20 MB, privacidad visible, cancelación y foco.
- `/api/identificar` en Express y Netlify: cuerpo máximo 2 MB, JPEG base64 estricto,
  respuesta JSON estructurada y misma cadena de modelos, presupuesto y errores
  controlados. Un rechazo de entrada de imagen permite pasar al siguiente modelo.
- Coincidencia determinista de nombres españoles/ingleses, aliases, palos y rangos
  con el dataset; Espadas equivale a Hachas. La confianza mínima es 75/100,
  orientativa y sin calibración empírica. Si no hay coincidencia segura no se elige.
- Equivalente visible, confirmación y orientación corregible; invertidas apagadas
  fuerzan derecho. Duplicados bloqueados, reasignación propia permitida y metadato
  opcional por carta. El Historial conserva las lecturas antiguas y muestra la
  insignia «Otro mazo · IA» en las nuevas que correspondan.
- Las imágenes no se escriben ni cachean en el proxy o el almacenamiento del
  cliente. La caché de interpretaciones de texto se conserva separada.

## Validación técnica

El build y las 70 pruebas Vitest pasan. Las siete pruebas nuevas de Playwright
pasan en 360/430 px: equivalencia, compresión real de una imagen grande, corrección
de orientación, derecho forzado, duplicados y reasignación propia, mezcla con
selección manual, reapertura y procedencia, incertidumbre, cuota simulada, red,
offline, cancelación y descarte de respuestas tardías, máximo de 20 MB y cámara
con permiso explícito y vista previa antes de enviar. Incluyen revisión AA con
axe y comprobaciones de ancho y almacenamiento sin fotos ni claves.

Las pruebas de transporte con proveedor simulado no demuestran por sí solas que
un modelo remoto acepte imágenes. Se distinguirán de las peticiones reales.

## Muestras disponibles y medición

`Desktop.zip` contiene tres imágenes del Kitten Tarot: dos láminas de varias cartas
y una fotografía sobre una mesa con cartas superpuestas. No aporta diez fotos
individuales de celular con diferentes condiciones. Del Tarot of the Unknown
se dispone de los originales digitales del ZIP anterior, sin fotos de celular.

Se prepararon diez recortes etiquetados del Kitten Tarot y diez muestras del mazo
propio. En cada grupo siete conservan su imagen y tres reciben giro, inversión y
poca luz sintéticos. Los originales, recortes, manifiestos y respuestas se mantienen fuera
del repositorio; aquí se publicarán únicamente las métricas resumidas. Este banco
no sustituye la medición pedida con diez fotografías reales por mazo.

## Cómo probar

`npm install && npm run dev`; abre `http://localhost:3000/escanear` y selecciona
«Otro mazo (IA)». Para usar Gemini localmente configura la clave solo en el `.env`
del servidor. En móvil abre `https://totuapp.netlify.app/escanear`. Repite desde una
tirada física y reabre la lectura en Historial. Prueba también cambiar de modo,
cancelar, elegir una carta usada y apagar las invertidas.

```bash
npm test
npm run build
npm run test:e2e
npm run lint
npm run format:check
npm run audit:security
```
