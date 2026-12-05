# Lectura con mazo físico: entrega y validación

Se amplió el proyecto existente sobre el mismo commit de `main` disponible al
iniciar el trabajo. Antes de editar se ejecutaron `npm install` y `npm run build`,
ambos correctamente. No se recreó el stack ni se modificó el JSON del mazo.

## Comportamiento implementado

- Selector persistente **Barajar en la app / Usar mi mazo físico**, disponible
  para las tiradas de 1, 3 y 10 cartas. Las posiciones conservan sus nombres y orden.
- Ranuras con imagen real, orientación, contador, reemplazo y eliminación.
  Una carta no puede ocupar dos posiciones; repetir la misma en su propia ranura
  durante un reescaneo sí está permitido.
- Identificador compartido con Escanear: cámara trasera, foto, tres candidatas,
  selección manual y confirmación explícita. El aviso de identificación permanece
  visible; las invertidas se fijan al derecho cuando el toggle está desactivado.
- Una foto o asignación no crea lecturas de tipo `escaneo` durante una tirada.
  Solo **Ver interpretación**, tras llenar todas las posiciones, crea una lectura
  del tipo elegido con `origen: 'fisico'` y la guarda una vez mediante `LecturaView`.
- Historial muestra **Mazo físico** y reabre toda la tirada. Las entradas antiguas
  sin origen se normalizan a `digital`, conservando sus respuestas IA.
- Abandono con diálogo propio si existen cartas asignadas, también al navegar o
  usar Atrás dentro de la app. Cancelar conserva el borrador. Confirmar descarta
  las posiciones y no crea entradas de historial.
- Foco contenido en el escáner, devuelto a la posición al asignar; un único toast
  de duplicado visible dentro del diálogo. Cámara y Worker se detienen al cerrar.

Los borradores permanecen solo en memoria. Recargar o cerrar la página los
descarta sin guardarlos. La confirmación propia protege las salidas controladas
dentro de la app; no se usan confirmaciones nativas del navegador.

## Resultados

| Comprobación                      | Resultado                                                                                                                                 |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Build y TypeScript estricto       | Correctos                                                                                                                                 |
| Frontend + proxy de desarrollo    | HTTP 200 en 3000 y `/api/health`; proceso existente de `npm run dev` reutilizado                                                          |
| Vitest                            | 30 pruebas aprobadas, incluida compatibilidad del origen y conservación de IA                                                             |
| Playwright                        | 23 pruebas aprobadas: 15 regresiones y 8 del flujo físico                                                                                 |
| Tiradas físicas 3/10 × 360/430 px | Asignación, duplicados bloqueados, reescaneo, quitar, cierre, guardado único y reapertura correctos                                       |
| Tirada física de 1 carta          | Foto procesada por Worker real, confirmación, orientación al derecho forzada y tipo `dia` conservado                                      |
| Navegación y Atrás                | Confirmar/cancelar salida conserva o descarta el borrador según la elección                                                               |
| Cámara                            | Sin petición automática; activación explícita y pista detenida al cerrar, verificadas con stream controlado                               |
| Móvil                             | Sin scroll horizontal y controles de al menos 44 px; axe A/AA sin infracciones detectadas en los cuatro recorridos físicos 3/10 × 360/430 |
| Offline                           | Tirada física manual completa, interpretación, guardado y reapertura sin red                                                              |
| Regresión digital                 | Tiradas digitales de 1/3/10, invertidas y guardado único correctos                                                                        |
| Regresión de Escanear             | Foto, selección manual, orientación, lectura individual y tipo `escaneo` correctos                                                        |
| Firma de autoría                  | Conservada en AppShell en todas las rutas                                                                                                 |
| Lint y formato                    | Correctos                                                                                                                                 |

La revisión visual de la captura de 360 px confirma ranuras legibles, controles
separados, foco visible y uso de la paleta existente. La auditoría automática no
sustituye pruebas con personas usuarias de tecnologías asistivas ni en hardware
iOS/Android real; las pruebas de cámara usan un stream controlado y las de foto
procesan imágenes reales del mazo.

## Integridad y secretos

Se mantienen 78 cartas y 78 imágenes. `src/data/cartas.json` conserva exactamente
el SHA-256 original:
`82615bd4d9abab2c9132d61245d3b5864e586a5b5a1da149bc6c64e98848beb8`.

`npm run audit:security` comprueba ausencia de nombres/patrones de claves y valores
centinela en `src/` y `dist/`. Las pruebas de navegador verifican también que
localStorage no contenga el nombre de la clave del servidor. El cambio no solicita
claves en la interfaz y no altera el proxy de Gemini.

## Repetir las pruebas

```bash
npm install
npm run dev
```

En el equipo que ejecuta la app, abre `http://localhost:3000/tiradas`. El modo
físico puede probarse con selección manual sin cámara. Para producción y pruebas:

```bash
npm run build
npm test
npm run test:e2e
npm run test:e2e -- fisico.spec.ts
npm run audit:security
npm run lint
npm run format:check
```

Las capturas físicas quedan en `test-results/mazo-fisico-{3|10}-{360|430}.png` y el
reporte interactivo en `playwright-report/`. Para el móvil, tras desplegar el
commit, abre `https://totuapp.netlify.app/tiradas`. La cámara requiere HTTPS o
localhost. Instala o termina una primera carga de la PWA antes de probar offline.
