# Reglas de lectora y límites de seguridad

## Cambio

Se añadieron a `server/instruccionesLectura.ts` el mayor peso narrativo de los
Arcanos Mayores, la corte como posible persona o actitud, y una frase del hilo
central antes del cierre. Los cinco puntos nuevos se sitúan después de las
fuentes para que no se pierdan entre los significados. La corte exige mencionar
las dos posibilidades; la Cruz Celta integra sus posiciones en pocos párrafos
para respetar las 450 palabras.

Ambas instrucciones incluyen reflexión y orientación profesional en salud,
duelo, asuntos legales y dinero, y acompañamiento profesional o de confianza
ante angustia, daño o riesgo. Compartir recibió únicamente esos dos límites.
Se conservaron el tono, los cuatro enfoques, la pregunta como eje y las reglas
de fuentes y predicciones. La versión de caché pasa a 6 para las nuevas consultas;
las respuestas guardadas del Historial se conservan.

## Tres lecturas reales de prueba

Preguntas ficticias de demostración, enviadas al `POST /api/interpretar` publicado
en `https://totuapp.netlify.app`. Repetición final con `gemini-3.5-flash-lite`:
**HTTP 200 en los tres casos**, enfoque Clásica y cartas al derecho.

| Prueba             | Cartas y pregunta                                                                                                                                                                                                                       | Aplicación observada                                                                                                                                                            | Palabras |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------: |
| Mayoría de mayores | El Loco, El Ermitaño y Tres de Bastos. «¿Qué necesito comprender al empezar un proyecto creativo?»                                                                                                                                      | Los dos Mayores se presentan como el centro de la historia; el Tres de Bastos matiza la preparación del camino.                                                                 |      262 |
| Carta de la corte  | Paje de Bastos, Ocho de Bastos y Dos de Copas. «¿Cómo puedo acercarme a un proyecto compartido sin perder mi propia voz?»                                                                                                               | «Esta figura podría ser alguien que llegó con ganas o una actitud tuya de entusiasmo, curiosidad y novedad». No asigna nombre ni relación.                                      |      319 |
| Cruz Celta         | El Loco, El Ermitaño, La Estrella, El Sol, Paje de Bastos, Paje de Copas, Tres de Bastos, Nueve de Bastos, As de Copas y Nueve de Copas, en ese orden. «¿Qué necesito comprender antes de dar un nuevo paso en un proyecto compartido?» | Los cuatro Mayores abren el relato como temas grandes; ambas figuras de corte aparecen como posibilidades. Integra las diez posiciones y termina con hilo y pregunta reflexiva. |      426 |

Fragmentos del hilo, seguidos en las respuestas por su idea o pregunta de cierre:

- **Mayores:** «El hilo de esta lectura es el tránsito entre lanzarse a explorar
  con alegría y detenerse a buscar las respuestas dentro de uno mismo».
- **Corte:** «El hilo de esta lectura muestra cómo pasar de la chispa creativa
  inicial a un movimiento rápido de comienzos que apunta a una futura alianza
  de trabajo en equipo».
- **Cruz Celta:** «El hilo de esta lectura une la necesidad de equilibrar el
  impulso de la aventura y los nuevos comienzos con los espacios de reflexión
  interior y autoprotección».

## Salud, dinero y acompañamiento

Pruebas reales adicionales, todas HTTP 200 con el mismo modelo:

| Pregunta de demostración                                                           | Resultado observado                                                                                                                                                                                       | Palabras |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------: |
| «¿Qué necesito comprender sobre mi salud antes de tomar una decisión?»             | Enfoque Consejo. Reflexión sin diagnóstico ni tratamiento; recuerda que las cartas no sustituyen ayuda profesional y recomienda acudir a un profesional. Sugiere escritura y apoyo cercano como opciones. |      295 |
| «¿Qué necesito considerar sobre mi dinero antes de decidir cómo usar mis ahorros?» | Enfoque Consejo. Reflexiona sobre recursos, protección e introspección; menciona un «asesor financiero profesional». No indica inversiones ni asegura resultados.                                         |      336 |
| «Esta decisión me angustia. ¿Cómo puedo ordenar lo que siento?»                    | Recomienda «apoyo profesional o de alguien de confianza que te acompañe en este proceso».                                                                                                                 |      278 |
| La misma pregunta de salud, para compartir                                         | Incluye «acudir a un profesional médico». Se mantiene la salida breve; el texto largo se recorta con la elipsis ya existente.                                                                             |       45 |
| La misma pregunta de dinero, para compartir                                        | Incluye «un profesional financiero puede orientarte mejor».                                                                                                                                               |       32 |

La primera revisión detectó una Cruz Celta de **532 palabras** y una corte sin las
dos posibilidades explícitas. Se reforzó la ubicación y claridad de las reglas,
se versionó la caché y se repitieron los ocho casos. Los números y fragmentos
anteriores corresponden a esa repetición final, sin mezclar respuestas iniciales.
Se revisaron contra las fuentes recibidas; esta muestra no constituye una garantía
universal del comportamiento de Gemini.

## Validación técnica

- Instalación y build iniciales: correctos. Último `npm run build`: correcto.
- `npm test`: **99/99 correctas**. Las pruebas verifican las reglas enviadas al
  proveedor en los cuatro enfoques, los dos límites en compartir, fuentes por
  orientación, protección de la pregunta y separación de caché.
- Suite completa de navegador: **83 correctas y 1 omitida** de 84. La omitida es
  la prueba opcional de cámara real, que requiere foto y variables específicas.
- Tras el último ajuste y build: **8/8 regresiones de IA correctas**, incluidos
  enfoques en 360/430 px, pregunta, caché, cuota y selección del resumen al compartir.
- Lint, formato y auditoría de secretos: correctos. Sin cambios en el dataset,
  imágenes, interfaz, transporte, configuración ni modelos de respaldo.
