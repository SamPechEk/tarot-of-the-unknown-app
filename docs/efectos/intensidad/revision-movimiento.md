disposition: ship

## continuity

Revisión fresca de los archivos de `intensidad/normal`, `intensidad/reducido`, `antes` y `despues`, sin navegador ni cambios de implementación. Se contrastaron el filmstrip, los fotogramas del reparto, los informes y las vistas de Inicio oscuro/claro, Tiradas y Escanear a 390 px. Las fechas del lote normal/reducido son coherentes entre sí (9 de diciembre de 2026, UTC); las imágenes muestran la misma composición y el mismo reverso del mazo. No se detecta mezcla de la evidencia anterior de `docs/efectos/normal` con este lote.

El volteo mantiene encuadre, tamaño y eje: reverso a 0–260 ms, canto a 475 ms, frente a 650 ms y llegada a 950 ms. No aparecen dos caras superpuestas ni un cambio de posición al acabar. El informe confirma el intercambio de caras ocultas/visibles. El reparto conserva el encuadre entre 0 y 1450 ms; a 120 ms entran las primeras cartas inclinadas, a 300 ms ya se distingue la sucesión y a 650 ms están prácticamente asentadas. Las matrices documentan el origen (-60, 90, -120), la duración de 850 ms y el ease-out. Los cuatro elementos visibles tienen retrasos de 0 a 200 ms; este recorte no documenta por sí solo el retraso máximo de las diez cartas.

## craft

La intensificación cumple la tesis visual en una foto fija. Frente a `antes/inicio-390.png`, las siluetas de árboles y ramas de distintos tamaños y profundidad hacen reconocible el bosque, con luciérnagas y atmósfera cálida. En claro el bosque sigue presente, sin desaparecer en el papel crema. Las cartas conservan el contraste más fuerte y el mayor peso visual. El halo y los anillos refuerzan la carta diaria sin tapar su arte.

La carga ambiental es deliberadamente alta, coherente con el encargo. En Inicio, Tiradas y Escanear, títulos, acciones principales y navegación siguen siendo distinguibles. Las superficies de los selectores y paneles conservan separación respecto al bosque. Los fotogramas iniciales del reparto atenúan temporalmente las instrucciones junto a la carta; recuperan su estado de lectura al asentarse, sin obstrucción persistente. No hay un defecto material de legibilidad o recorte que justifique bajar la intensidad.

## reduced_motion

El informe reducido registra `running: 0` en los siete tiempos del volteo. La carta muestra el frente inmediatamente y conserva la misma matriz en todas las muestras; el filmstrip es estático. En el reparto reducido, los seis registros carecen de animaciones y las cartas están asentadas desde `reparto-0.png`. La decoración animada visible en el modo normal desaparece del reparto reducido. La evidencia es consistente con una desactivación real, no con una animación acelerada.

Esto verifica los estados capturados. No se presenta como una prueba exhaustiva de cada interacción con movimiento reducido fuera de estas secuencias.

## material_fixes

Ninguno en la evidencia revisada. No se solicita una segunda captura ni rediseño.

Los PNG y WAAPI/CSS pausados permiten revisar fases, encuadre y estados finales; no certifican continuidad temporal, rendimiento ni sensación física en un dispositivo real. Tampoco miden por sí solos las 96 partículas, las dos alfas de niebla, las 28 motas finales, el tilt táctil, el pulso final, la transición de ruta o el toque 0.96. Esos parámetros requieren la verificación técnica separada; no se han inferido como certificados a partir de una imagen.

## keep

Conservar el bosque legible en ambos temas, el volumen ambiental pedido, la jerarquía de las cartas originales, el volteo con canto limpio y el reparto escalonado con llegada estable. Conservar también la respuesta reducida inmediata, sin partículas ni trayectorias durante los estados comprobados. El juicio de entrega se refiere a la revisión visual y de fases disponible, sin afirmar una certificación de fluidez física.
