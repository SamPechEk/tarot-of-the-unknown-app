# Tirada libre: entrega y validación

La implementación parte del código existente de `main` (`6fa49b9`). Antes de
editar pasaron `npm install` y `npm run build`. Se siguieron `AGENTS.md` y
`DESIGN.md`, conservando los datos, imágenes, componentes y despliegue actuales.

## Implementación

- Cuarto tipo `libre`, disponible en ambos modos. Pregunta opcional, preferencia
  de invertidas y etiquetas **Carta 1**…**Carta N**, sin posiciones prefijadas.
- Digital: Fisher–Yates compartido, mazo restante por lectura, una carta por
  pulsación, reverso y volteo 3D existentes, ficha al tocar una imagen revelada,
  **Deshacer última carta** y **Terminar lectura** desde una carta.
- Físico: `MazoFisico` amplía su secuencia solo cuando se confirma una carta con
  `IdentificadorCarta`. Mantiene cámara, foto, selección manual, orientación,
  bloqueo de duplicados con un único toast y reescaneo de cualquier carta.
  Solo se puede quitar la última carta de la secuencia libre.
- Máximo de diez en interfaz, motor digital, validación del servidor e historial.
  El aviso solicitado acompaña el botón deshabilitado; deshacer vuelve a permitir añadir.
- Sin guardado parcial: revelar, identificar, reemplazar o deshacer no guardan
  lecturas. Terminar reutiliza `LecturaView` y `PanelInterpretacion`, guarda una
  única lectura `libre` y conserva pregunta, orden, orientación y origen.
- Historial muestra **Tirada libre (N cartas)**, con singular cuando corresponde,
  y la insignia **Mazo físico**. Reabre cartas, interpretación y respuestas IA.
- La interpretación conjunta sigue las palabras clave en orden como historia,
  con elementos, Mayores/Menores e invertidas. Clásica, Sombra y Consejo mantienen
  los textos del JSON. La API acepta de una a diez cartas y pide a Gemini leer
  esa secuencia sin atribuir posiciones fijas ni añadir significados.
- Foco en cada carta nueva/revelada y en la interpretación al terminar; estados
  ocupados y confirmación propia de abandono compartida con el modo físico.
- Aprende explica qué es, cuándo usarla y cuándo parar. README documenta los
  dos modos y las decisiones de guardado y deshacer.

El borrador vive en memoria. Recargar o cerrar la página lo descarta sin guardarlo.
El diálogo propio protege el abandono y la navegación dentro de la app. Deshacer
en digital devuelve la carta a la parte superior del mazo restante; puede volver
a salir, pero ninguna carta se repite entre las que permanecen en la lectura.

La comprobación del sitio publicado detectó que la insignia inyectada por Netlify
tapaba los accesos inferiores a Escanear, Guía e Historial. Se conserva visible
encima de la navegación, dejando también espacio para los avisos y la autoría.
Dos regresiones adicionales reproducen el iframe con sus estilos inline en 360
y 430 px y verifican la navegación y el cierre del aviso mediante clics normales.

## Validaciones

| Comprobación                | Resultado                                                                                                                                                            |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Instalación y build inicial | Correctos antes de modificar código                                                                                                                                  |
| Build final                 | TypeScript estricto, Vite, firmas y PWA correctos; 78 imágenes incluidas                                                                                             |
| Desarrollo                  | Frontend 3000 y proxy 3001 del `npm run dev` existente; `/api/health` responde correctamente a través de Vite                                                        |
| Vitest                      | 38 pruebas aprobadas: dominio, datos, escáner, almacenamiento y API                                                                                                  |
| Playwright                  | 38 casos aprobados: suite completa de 36 (13 libres y 23 regresiones) + 2 regresiones de la insignia de Netlify                                                      |
| Libre digital, 360 y 430 px | Una carta y terminar; cinco, deshacer a cuatro y terminar; diez, bloqueo de once, deshacer y volver a sacar; ficha, foco, unicidad y reapertura                      |
| Libre física, 360 y 430 px  | Tres cartas manuales, duplicado bloqueado, un toast, reescaneo, quitar última, completar, insignia y reapertura                                                      |
| Libre física, límite        | Diez cartas, botón de añadir deshabilitado, orientación al derecho forzada si se desactivan invertidas                                                               |
| Borradores                  | Sin historial parcial; confirmar/cancelar abandono, navegación protegida y finalización bloqueada con cero cartas                                                    |
| Interpretación e IA         | Textos literales por orientación, secuencia ordenada y estadísticas; integración del endpoint Netlify con proveedor simulado y respuesta IA recuperada del Historial |
| Offline                     | Modo libre digital y físico manual completos sin red tras precarga de la PWA                                                                                         |
| Regresiones                 | Tiradas digitales/físicas 1/3/10, escáner individual tipo `escaneo`, cámara explícita, foto real en Worker, Historial y caché IA                                     |
| Móvil                       | Sin scroll horizontal en 360/430; controles digitales de al menos 44 px; componentes físicos conservan las dimensiones verificadas en la regresión                   |
| Accesibilidad               | axe A/AA sin infracciones detectadas en la secuencia digital y física; oscuro a 360 y claro a 430 px; regresión de seis rutas en ambos temas                         |
| Lint, formato y diff        | Sin advertencias de lint, formato correcto y sin errores de whitespace                                                                                               |
| Autoría                     | Firma y enlace a Samuel Pech Ek conservados en el pie compartido                                                                                                     |

Se revisaron visualmente las capturas móviles de los dos modos. Los controles,
cartas y etiquetas mantienen la paleta y la jerarquía existentes. Se conserva la
autoevaluación interna de diseño de 94/100; las pruebas no constituyen una
certificación externa de accesibilidad.

Las cámaras de dispositivos iOS/Android reales no se probaron en este entorno.
Las pruebas nuevas usan selección manual; la regresión cubre imágenes reales y
un stream de cámara controlado. Las pruebas de IA simulan el proveedor, sin
consumir cuota ni comprobar la credencial o los modelos de la cuenta desplegada.

## Integridad y secretos

`src/data/cartas.json` no tiene cambios. Su SHA-256 continúa siendo:
`82615bd4d9abab2c9132d61245d3b5864e586a5b5a1da149bc6c64e98848beb8`.
Se conservan las 78 imágenes versionadas. `npm run audit:security` verifica
ausencia de nombres de clave, patrones y valores centinela en `src/` y `dist/`.
Playwright comprueba que localStorage no contenga `GEMINI_API_KEY`. La clave
sigue siendo exclusiva del servidor y no se añade configuración del cliente.

## Cómo probar

```bash
npm install
npm run dev
```

Abre `http://localhost:3000/tiradas`, elige **Tirada libre** y prueba ambos modos.
En móvil, tras desplegar, abre `https://totuapp.netlify.app/tiradas`. Cámara requiere
HTTPS o localhost; **Selección manual** permite completar la lectura sin cámara.
Espera una primera carga completa con conexión antes de probar offline.

```bash
npm test
npm run build
npm run test:e2e
npm run test:e2e -- libre.spec.ts
npm run audit:security
npm run lint
npm run format:check
```

Playwright inicia Express de producción en 4173. Capturas:
`test-results/libre-{digital|fisico}-{360|430}.png`; reporte HTML:
`playwright-report/`. Las pruebas usan perfiles aislados y no modifican el diario
del navegador habitual.
