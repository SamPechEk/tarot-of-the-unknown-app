# Pulidos de duplicados y plurales

Base: `main` en `2c146ca`. `npm install` y `npm run build` pasaron antes de editar.

## Cambios

- Selección manual y candidatas de foto muestran **Ya en la tirada** y la posición
  ocupada. Un botón compartido bloquea la selección con `aria-disabled`, mantiene
  la explicación accesible y muestra un único aviso al tocarlo o activarlo con
  teclado. Solo se atenúa la imagen, conservando el contraste de los textos.
- Reescanear la ranura de esa misma carta permite volver a asignarla. El control
  de duplicados al confirmar permanece como respaldo. El escáner individual no
  recibe restricciones y conserva su comportamiento.
- Contadores libres: **0 cartas**, **1 carta**, **3 cartas**; en digital se añade
  «sacada/sacadas». Los contadores fijos de una carta usan «carta identificada» y
  «carta descubierta». Los resúmenes distinguen **1 carta invertida**, **2 cartas
  invertidas**, **1 Arcano Mayor/Menor** y sus plurales. Historial y búsqueda ya
  usaban el singular correctamente y conservan sus textos.

## Validación

- Build de producción correcto; TypeScript, datos, imágenes y PWA incluidos.
- 38 pruebas Vitest y 41 Playwright aprobadas. Cubren manual, foto con Worker
  real, bloqueo anticipado por toque/teclado, reasignación propia, guardado y
  reapertura, plurales 0/1/2/3, tiradas digitales/físicas, libre e individual.
- Comprobaciones móviles a 360 y 430 px, ambos temas, sin scroll horizontal;
  axe A/AA sin infracciones detectadas en las listas con cartas usadas.
- Lint, formato y auditoría de secretos correctos. `cartas.json`, las 78 imágenes
  y la firma de autoría se conservan. Gemini se verifica con proveedor simulado.

## Cómo probar

```bash
npm install
npm run dev
```

En `http://localhost:3000/tiradas`, prepara tres cartas físicas. Asigna una carta,
abre otra ranura y búscala o sube su foto: verás el marcado y no podrás elegirla.
Reescanea su propia ranura para comprobar que sí puede reasignarse.

En **Tirada libre**, comprueba los contadores con cero, una y tres cartas. Termina
lecturas con una y dos invertidas para revisar el resumen y reabre en Historial.
En móvil, usa `https://totuapp.netlify.app/tiradas` tras desplegar; la selección
manual permite probar sin cámara.

Para repetir las verificaciones: `npm test`, `npm run build`, `npm run test:e2e`,
`npm run lint`, `npm run format:check` y `npm run audit:security`. Las capturas
de las listas están en `test-results/usadas-manual-{360|430}.png`.
