import { useEffect, type ReactNode } from 'react'
import { ArrowUp, ArrowRight, BookOpen, Printer } from 'lucide-react'
import { cartaPorId, descripcionesModo, enfoquesInterpretacion, imagenCarta } from '../data/types'
import { lecciones } from '../data/aprende'
import { posiciones } from '../lib/baraja'
import { Link } from '../components/layout/AppShell'
import { Button } from '../components/ui'
import './manual.css'

type Parada = {
  id: string
  titulo: string
  lugar: string
  cartaId: string
  hilo: string
  contenido: ReactNode
}
const paradas: Parada[] = [
  {
    id: 'bienvenida',
    titulo: 'Bienvenida al Bosque',
    lugar: 'El primer paso',
    cartaId: 'T00_TheFool',
    hilo: 'El Loco, The Greg en este mazo, abre el camino con nuevos comienzos y aventura. Puedes empezar sin saberlo todo.',
    contenido: (
      <>
        <p>
          Bienvenida. Vamos a dar un paseo por el Bosque junto a Greg y Wirt. Cada parada te enseña
          una parte de la app y te acompaña con una carta del mazo. Puedes ir en orden o volver a la
          que necesites.
        </p>
        <p>
          <em>Tarot of the Unknown</em> es el mazo de Chris Smith / Quarter Press, inspirado en{' '}
          <em>Over the Garden Wall</em>. Tiene 78 cartas: 22 Arcanos Mayores y 56 Menores. Sigue la
          tradición Rider-Waite-Smith. Sus cuatro palos son Bastos, Copas, Hachas y Oros. Aquí las
          Hachas ocupan el lugar de las Espadas clásicas.
        </p>
        <p>
          En la app puedes conocer las cartas, hacer tiradas y volver a tus lecturas. Puedes dejar
          que la app baraje o usar tu mazo de papel. No necesitas saber tarot para empezar: mira la
          imagen, lee con calma y piensa qué te dice a ti.
        </p>
        <p>
          Esta es una app no oficial. Las cartas invitan a reflexionar; no prometen lo que va a
          ocurrir. Las imágenes y los significados pertenecen a sus autores. Puedes conocerlos en{' '}
          <Link to="/creditos">Créditos y atribuciones</Link>.
        </p>
      </>
    ),
  },
  {
    id: 'primeros-pasos',
    titulo: 'Primeros pasos',
    lugar: 'Prepara tu pequeña mochila',
    cartaId: 'T01_TheMagician',
    hilo: 'El Mago, The Wirt, habla de acción y confianza. Antes de avanzar, reconoce las herramientas que ya tienes a mano.',
    contenido: (
      <>
        <h3>Lleva la app contigo</h3>
        <ol>
          <li>
            Abre <strong>totuapp.netlify.app</strong> con internet. Espera a que aparezcan las
            imágenes y el resto de la pantalla.
          </li>
          <li>
            Para tenerla a mano, agrégala a tu pantalla de inicio desde el menú de tu navegador. En
            iPhone o iPad, abre la página en Safari y busca esa opción en Compartir. El nombre puede
            variar según el teléfono.
          </li>
          <li>
            Después podrás abrirla desde su icono. También puedes seguir usándola en el navegador,
            sin añadir nada.
          </li>
        </ol>
        <h3>Encuentra cada sendero</h3>
        <p>
          Abajo tienes <strong>Inicio</strong>, <strong>Tiradas</strong>, <strong>Escanear</strong>,{' '}
          <strong>Guía</strong> e <strong>Historial</strong>. Arriba está <strong>Aprende</strong>.
          Al final de cada pantalla encontrarás <strong>Créditos y atribuciones</strong> y{' '}
          <strong>Manual</strong>.
        </p>
        <p>
          Toca el sol o la luna de arriba para cambiar el aspecto. El botón se llama{' '}
          <strong>Activar tema claro</strong> o <strong>Activar tema oscuro</strong>. La app
          recuerda cuál elegiste.
        </p>
        <h3>Tu pequeño equipaje</h3>
        <p>
          No necesitas crear una cuenta. Tus lecturas viven en tu celular, en este navegador.
          También se recuerdan tus preguntas, las respuestas de IA que guardaste y tus elecciones,
          como el tema y las cartas invertidas.
        </p>
        <p>
          Si cambias de celular o de navegador, tu diario no aparecerá allí. Si borras los datos del
          navegador, puedes perderlo. Una tirada que aún no terminaste tampoco está guardada: si
          cierras la app antes de acabar, puedes perder esas cartas.
        </p>
      </>
    ),
  },
  {
    id: 'inicio',
    titulo: 'Inicio y Carta del día',
    lugar: 'Una vuelta de la rueda',
    cartaId: 'T10_WheelOfFortune',
    hilo: 'La Rueda de la Fortuna trae la idea de ciclos y cambio. Aquí el cambio sigue un ritmo sencillo: el de tu fecha local.',
    contenido: (
      <>
        <ol>
          <li>
            Abre <strong>Inicio</strong> y busca <strong>Tu carta del día</strong>. Junto a ella
            verás la fecha.
          </li>
          <li>
            Pulsa <strong>Descubrir mi carta</strong> o toca la carta boca abajo. Aparecerán su
            nombre, su personaje cuando lo tenga, unas palabras para orientarte y su significado al
            derecho.
          </li>
          <li>
            Si quieres conocerla mejor, pulsa <strong>Ver ficha completa</strong>. Allí también
            puedes leer su significado invertido.
          </li>
        </ol>
        <p>
          La misma carta te acompaña durante todo el día. Siempre está <strong>al derecho</strong>.
          Si ya la descubriste, seguirá abierta cuando vuelvas ese día.
        </p>
        <p>
          Antes de descubrirla ves la foto del reverso real del mazo. Al tocarla, gira para
          mostrarte la carta. Verás ese mismo reverso en las cartas boca abajo de tus tiradas. Más
          abajo, junto al abanico de cartas, está la foto de la caja del mazo físico.
        </p>
        <p>
          Cambia al pasar la medianoche según la fecha de tu celular, sin que tengas que cerrar y
          abrir la app. Si el teléfono estaba en reposo, vuelve a Inicio y dale un momento. Volver a
          abrir la página durante el mismo día no cambia tu carta.
        </p>
        <p className="manual-note">
          <strong>Dos pausas distintas.</strong> La carta diaria de Inicio no se añade a Historial.
          En Tiradas también hay una opción llamada <strong>Carta del día</strong>: allí empiezas
          una lectura nueva de una carta, que sí puedes guardar al completarla.
        </p>
      </>
    ),
  },
  {
    id: 'guia',
    titulo: 'La Guía de las 78 cartas',
    lugar: 'La sabiduría entre las hojas',
    cartaId: 'T02_TheHighPriestess',
    hilo: 'La Sacerdotisa, The High Beatrice, invita a mirar más hondo y hacer preguntas con sentido. La Guía te deja volver a cada carta sin prisa.',
    contenido: (
      <>
        <ol>
          <li>
            Abre <strong>Guía</strong>. Verás <strong>La guía de lo Desconocido.</strong>, con las
            78 cartas.
          </li>
          <li>
            Escribe en <strong>Busca una carta, un personaje, una palabra…</strong>. Puedes buscar
            por nombre, personaje o las palabras que acompañan a la carta. No importa si usas
            mayúsculas o si olvidas un acento.
          </li>
          <li>
            Para ver una familia de cartas, toca <strong>Arcanos Mayores</strong>,{' '}
            <strong>Bastos</strong>, <strong>Copas</strong>, <strong>Hachas</strong> u{' '}
            <strong>Oros</strong>. <strong>Todas</strong> vuelve a mostrar el mazo completo. Puedes
            combinar esto con tu búsqueda.
          </li>
          <li>
            Toca una carta para abrir su ficha. Allí están su imagen, nombre, número y palo. También
            verás el personaje y el elemento cuando los tenga, las palabras que la acompañan y los
            apartados <strong>Al derecho</strong> e <strong>Invertida</strong>.
          </li>
          <li>
            Pulsa <strong>Girar 180°</strong> para ver la imagen girada media vuelta. Esto no cambia
            ninguna carta de tu lectura. Para salir, pulsa <strong>Cerrar</strong>.
          </li>
        </ol>
        <p>
          Si no encuentras lo que buscas, prueba otra palabra o pulsa{' '}
          <strong>Limpiar búsqueda</strong>. Recuerda que en este mazo debes buscar{' '}
          <strong>Hachas</strong>, aunque en otros se llamen Espadas.
        </p>
      </>
    ),
  },
  {
    id: 'tiradas',
    titulo: 'Tiradas: elige tu camino',
    lugar: 'Las cartas sobre la mesa',
    cartaId: 'T07_TheChariot',
    hilo: 'El Carro aporta voluntad y determinación. Tú eliges el recorrido: una pausa breve, un mapa amplio o una historia que crece.',
    contenido: (
      <>
        <h3>Prepara la lectura</h3>
        <ol>
          <li>
            Abre <strong>Tiradas</strong>. En <strong>Origen de las cartas</strong>, elige{' '}
            <strong>Barajar en la app</strong> o <strong>Usar mi mazo físico</strong>. La app
            recuerda tu elección.
          </li>
          <li>Elige uno de los cuatro recorridos que encontrarás abajo.</li>
          <li>
            Escribe <strong>Tu pregunta</strong> si quieres. Puede ser algo como «¿Qué necesito
            entender de este momento?». También puedes dejarla en blanco.
          </li>
          <li>
            Decide si quieres <strong>Incluir cartas invertidas</strong>. Al activarlo, algunas
            cartas de la app pueden salir giradas. Con tu mazo físico, tú dices cómo está cada
            carta. Si lo apagas, todas se leen al derecho.
          </li>
        </ol>
        <h3>Los cuatro recorridos</h3>
        <dl className="manual-definitions">
          <div>
            <dt>Carta del día · 1 carta</dt>
            <dd>
              <strong>Mensaje principal</strong>: una sola carta para hacer una pausa y mirar tu
              pregunta. Es una lectura nueva, distinta de la carta diaria de Inicio.
            </dd>
          </div>
          <div>
            <dt>Pasado · Presente · Futuro · 3 cartas</dt>
            <dd>
              <strong>1. Pasado</strong>: lo que te trajo aquí. <strong>2. Presente</strong>: lo que
              puedes observar ahora. <strong>3. Futuro</strong>: una posibilidad para pensar, no
              algo que deba ocurrir.
            </dd>
          </div>
          <div>
            <dt>Cruz Celta · 10 cartas</dt>
            <dd>
              Te ayuda a mirar tu pregunta desde varios lados. En la lectura puedes tocar un número
              del mapa para ir a su carta. El 2 aparece junto al 1, como ves aquí.
            </dd>
          </div>
        </dl>
        <figure className="manual-celtic">
          <figcaption>Mapa de la Cruz Celta · sigue los números</figcaption>
          <div
            className="celtic-diagram"
            role="img"
            aria-label="Mapa: 5 arriba de 1, 3 debajo; 4 a la izquierda; 2 y 6 a la derecha. Columna lateral de abajo arriba: 7, 8, 9 y 10."
          >
            {posiciones.cruz_celta.map((p, i) => (
              <span className={`celtic-pos pos-${i + 1}`} key={p}>
                {i + 1}
              </span>
            ))}
          </div>
        </figure>
        <ol className="manual-positions">
          {[
            'Desde dónde empiezas a mirar tu pregunta.',
            'Lo que se cruza en tu camino.',
            'Lo que puede estar influyendo sin que lo veas tan claro.',
            'Lo que acaba de quedar atrás.',
            'Lo que te gustaría alcanzar.',
            'Una posibilidad para tus próximos pasos.',
            'Cómo te colocas ante lo que ocurre.',
            'Lo que te rodea y te influye.',
            'Lo que deseas y lo que te inquieta.',
            'Lo que te llevas del recorrido, sin dar el futuro por escrito.',
          ].map((texto, i) => (
            <li key={i}>
              <strong>{posiciones.cruz_celta[i]}</strong>
              <p>{texto}</p>
            </li>
          ))}
        </ol>
        <h3>Tirada libre · de 1 a 10 cartas</h3>
        <p>
          Aquí no hay un lugar con un significado fijo para cada carta. <strong>Carta 1</strong>,{' '}
          <strong>Carta 2</strong> y las siguientes cuentan una historia en ese orden. Puedes parar
          desde la primera carta. El máximo es diez.
        </p>
        <h3>Deja que la app baraje</h3>
        <ol>
          <li>
            Para una tirada de 1, 3 o 10 cartas, pulsa <strong>Barajar y comenzar</strong>. Verás{' '}
            <strong>Barajando…</strong>. La app baraja las 78 cartas sin repetir ninguna dentro de
            esa lectura.
          </li>
          <li>
            Toca cada carta boca abajo o pulsa <strong>Revelar todas</strong>. Cuando descubres
            todas, aparece la interpretación y se guarda la lectura en Historial.{' '}
            <strong>Ver ficha</strong> te permite conocer mejor cada carta.
          </li>
          <li>
            Si quieres empezar otra lectura, pulsa <strong>Volver a barajar</strong>. La que ya
            guardaste seguirá en tu diario.
          </li>
        </ol>
        <ol>
          <li>
            En Tirada libre, pulsa <strong>Sacar una carta</strong> para empezar. Tócala para verla.
            Cada vez que vuelvas a pulsar <strong>Sacar una carta</strong>, sumarás otra a tu
            historia.
          </li>
          <li>
            Para retirar la más reciente, pulsa <strong>Deshacer última carta</strong>. Si sacas de
            nuevo, puede aparecer esa misma carta. Nunca habrá dos iguales a la vez en tu lectura.
          </li>
          <li>
            Cuando quieras parar, pulsa <strong>Terminar lectura</strong>. Puedes hacerlo desde una
            carta. Se descubrirán las que sigan boca abajo, verás la interpretación y la lectura
            quedará guardada.
          </li>
        </ol>
        <h3>Usa tu mazo de papel</h3>
        <ol>
          <li>
            Pulsa <strong>Preparar mi tirada</strong>. Baraja tu mazo y coloca las cartas sobre la
            mesa en el orden elegido. Para las tiradas de 1, 3 o 10 verás un espacio vacío por carta
            y cuántas faltan.
          </li>
          <li>
            Toca <strong>Escanear o elegir</strong> en uno de esos espacios, o pulsa{' '}
            <strong>Escanear carta</strong>. En Tirada libre, pulsa <strong>Añadir carta</strong>{' '}
            para seguir con la siguiente.
          </li>
          <li>
            Elige <strong>Escanear con foto</strong>, <strong>Selección manual</strong> u{' '}
            <strong>Otro mazo (IA)</strong>. Comprueba qué carta es y si está al derecho o
            invertida. Después pulsa <strong>Asignar a esta posición</strong>.
          </li>
          <li>
            Una carta que ya pusiste en otro lugar se ve más apagada y dice{' '}
            <strong>Ya en la tirada</strong>. Tócala para saber dónde está. Puedes volver a elegirla
            si estás revisando su propio lugar, pero no repetirla en otro.
          </li>
          <li>
            Para cambiar una carta, pulsa <strong>Volver a escanear</strong>. En las tiradas de 1, 3
            y 10 puedes <strong>Quitar</strong> cualquiera. En la libre puedes{' '}
            <strong>Quitar última carta</strong>; las demás se pueden volver a escanear.
          </li>
          <li>
            Cuando llenes todos los espacios, pulsa <strong>Ver interpretación</strong>. Así se
            guarda tu lectura. En Tirada libre puedes hacerlo desde una carta. Elegir cartas sin
            terminar todavía no guarda la tirada.
          </li>
        </ol>
        <p>
          Si dejas la cámara encendida, la app te lleva a la siguiente carta. Si eliges a mano,
          vuelves a los espacios de la tirada. La cámara se apaga al cerrar esa ventana.
        </p>
        <h3>Parar, abandonar o seguir la historia</h3>
        <p>
          En una tirada física o libre, pulsa <strong>Abandonar tirada</strong> si no quieres
          seguir. Si ya hay cartas, verás <strong>¿Abandonar esta tirada?</strong>.{' '}
          <strong>Seguir con mi tirada</strong> te permite volver. <strong>Descartar tirada</strong>{' '}
          sale sin guardarla.
        </p>
        <p>
          ¿La Tirada libre todavía tiene algo que decirte? Después de interpretarla, pulsa{' '}
          <strong>Añadir otra carta</strong>. Con tu mazo físico podrás elegir la siguiente. Con las
          cartas de la app, vuelve a pulsar <strong>Sacar una carta</strong>. Termina otra vez para
          guardar los cambios en la misma lectura, con su fecha original.
        </p>
        <p>
          Si añades o cambias cartas, la respuesta de IA anterior se quita. Puedes pedir otra para
          la historia completa. Si abandonas esa ampliación, la lectura anterior sigue guardada.
        </p>
        <p className="manual-note">
          Al llegar a diez no puedes añadir más:{' '}
          <strong>Has sacado las 10 cartas: es momento de cerrar la lectura</strong>. Puedes seguir
          leyendo y mirando sus fichas.
        </p>
      </>
    ),
  },
  {
    id: 'escanear',
    titulo: 'Escanear una carta',
    lugar: 'Mira con cuidado',
    cartaId: 'T11_Justice',
    hilo: 'La Justicia propone equilibrio y pensamiento crítico. Una sugerencia de imagen también merece una segunda mirada: tú confirmas la carta.',
    contenido: (
      <>
        <p>
          Abre <strong>Escanear</strong> para leer una sola carta. También puedes entrar desde un
          espacio de tu tirada física. Tienes tres maneras de elegir:{' '}
          <strong>Escanear con foto</strong>, <strong>Selección manual</strong> y{' '}
          <strong>Otro mazo (IA)</strong>.
        </p>
        <p>
          Usa Escanear con foto para las imágenes de Tarot of the Unknown. Si tu mazo tiene otros
          dibujos, sigue hasta la próxima parada.
        </p>
        <h3>Usa la cámara</h3>
        <ol>
          <li>
            Pulsa <strong>Activar cámara</strong>. Tu navegador te pedirá permiso. La app intenta
            usar la cámara trasera, sin grabar sonido.
          </li>
          <li>
            Coloca una sola carta dentro del marco. Mírala de frente, busca buena luz y evita
            reflejos. El marco te ayuda a colocarla; no sale en la foto.
          </li>
          <li>
            Con <strong>Captura automática</strong> encendida, mantén la carta quieta alrededor de
            un segundo. Verás avanzar una barra y el texto <strong>Mantén la carta quieta…</strong>.
            Si prefieres hacerlo tú, apágala o pulsa <strong>Capturar foto</strong> sin esperar. La
            app recuerda tu elección.
          </li>
          <li>
            Mira la foto antes de seguir. <strong>Usar esta foto</strong> empieza a buscar tu carta
            y muestra <strong>Analizando tu carta…</strong>. <strong>Volver a tomar</strong> te deja
            intentarlo otra vez.
          </li>
          <li>
            Si aparece <strong>Se ve oscura o borrosa, intenta con más luz</strong>, puedes repetir
            la foto o pulsar <strong>Analizarla de todos modos</strong>. Al tomarla puede verse un
            destello y sentirse una vibración breve.
          </li>
        </ol>
        <p>
          <strong>Apagar cámara</strong> la apaga. Mientras eliges varias cartas puede seguir
          encendida entre una y otra. Al cerrar o salir se detiene. Si no das permiso, puedes subir
          una foto o elegir tu carta a mano.
        </p>
        <h3>Elige una foto de tu galería</h3>
        <ol>
          <li>
            Pulsa <strong>Subir foto</strong>. Usa una foto normal de tu galería, con una sola carta
            centrada y bien iluminada.
          </li>
          <li>
            Al elegirla, la app empieza a buscar la carta. No hace falta pulsar{' '}
            <strong>Usar esta foto</strong>: ese paso es para las fotos que tomas con la cámara de
            la app.
          </li>
        </ol>
        <h3>Revisa qué carta encontró</h3>
        <ol>
          <li>
            La app puede mostrarte tres cartas que se parecen a tu foto. Mira sus imágenes y
            nombres. El porcentaje no asegura que sean la tuya. Si dos se parecen mucho, verás un
            aviso para revisarlas con cuidado.
          </li>
          <li>
            Toca la que corresponda. En <strong>¿Es esta tu carta?</strong>, elige{' '}
            <strong>Al derecho</strong> o <strong>Invertida</strong>, si tu tirada lo permite. En
            Escanear también puedes escribir <strong>Tu pregunta (opcional)</strong>.
          </li>
          <li>
            Pulsa <strong>Confirmar e interpretar</strong> para leer una carta sola y guardarla como{' '}
            <strong>Carta escaneada</strong>. Dentro de una tirada, pulsa{' '}
            <strong>Asignar a esta posición</strong> y termina la tirada cuando tengas todas.
          </li>
        </ol>
        <p>
          <strong>
            La identificación automática es una sugerencia. Confirma siempre tu carta antes de
            interpretarla.
          </strong>{' '}
          Si no es la tuya, pulsa <strong>Elegir otra carta</strong> en la confirmación. También
          puedes usar <strong>Ninguna es mi carta</strong> o <strong>Volver a escanear</strong> para
          repetir la foto, o <strong>Prefiero elegir mi carta</strong> para buscarla a mano.
        </p>
        <h3>Elige sin foto</h3>
        <p>
          En <strong>Selección manual</strong>, busca y elige igual que en Guía. Después confirma si
          la carta está al derecho o invertida. No necesitas encender la cámara. Al terminar una
          lectura de Escanear, <strong>Identificar otra carta</strong> te deja empezar de nuevo.
        </p>
        <p>
          Cuando corriges una sugerencia, la app puede recordar esa corrección en tu celular para
          ayudarte otra vez. No guarda la foto. Aun así, revisa siempre que el nombre y la imagen
          sean los que buscabas.
        </p>
      </>
    ),
  },
  {
    id: 'otro-mazo',
    titulo: 'Otro mazo (IA)',
    lugar: 'El mismo camino, otro dibujo',
    cartaId: 'T12_TheHangedMan',
    hilo: 'El Colgado, The Highwayman, invita a una pausa y una nueva perspectiva. Otro dibujo puede llevarte a la misma carta estándar.',
    contenido: (
      <>
        <p>
          Si tienes otro mazo, como Kitten Tarot, puedes usar <strong>Otro mazo (IA)</strong>. La
          app intenta reconocer cuál de las 78 cartas es, aunque el dibujo sea distinto. Después la
          lees con los significados de Tarot of the Unknown.
        </p>
        <ol>
          <li>
            Elige <strong>Otro mazo (IA)</strong> en Escanear o al colocar una carta de tu tirada
            física. Verás este aviso:{' '}
            <strong>
              La foto se envía a Gemini solo para identificar la carta y no se guarda.
            </strong>
          </li>
          <li>
            Pulsa <strong>Activar cámara</strong>, toma la foto y úsala. También puedes pulsar{' '}
            <strong>Subir foto</strong> y elegir una de tu galería. Procura que solo se vea una
            carta.
          </li>
          <li>
            Revisa <strong>Tu carta equivalente</strong>. Verás la imagen y el nombre que tiene esa
            carta en <strong>Tarot of the Unknown</strong>. Es normal que el dibujo cambie. Si tu
            mazo dice Espadas o Swords, aquí verás Hachas.
          </li>
          <li>
            Toca esa carta y comprueba si está al derecho o invertida. Puedes corregirlo antes de
            pulsar <strong>Confirmar e interpretar</strong> o{' '}
            <strong>Asignar a esta posición</strong>. Si apagaste las invertidas en tu tirada, se
            leerá al derecho.
          </li>
        </ol>
        <p>
          La sugerencia puede equivocarse, aunque muestre un número alto. Si no está segura, verás{' '}
          <strong>No logré identificarla con seguridad</strong>. Puedes{' '}
          <strong>Volver a escanear</strong> o pulsar <strong>Prefiero elegir mi carta</strong>.{' '}
          <strong>Usar foto local</strong> vuelve a la búsqueda por imágenes de Tarot of the
          Unknown.
        </p>
        <p>
          Necesitas internet. Si la IA no responde, inténtalo más tarde. Mientras tanto, puedes usar{' '}
          <strong>Elegir manualmente</strong>. También puedes <strong>Cancelar análisis</strong> o
          cambiar la manera de elegir tu carta.
        </p>
        <p>
          Si confirmaste una carta con esta ayuda, la lectura llevará la marca{' '}
          <strong>Otro mazo · IA</strong> en Historial. Sigue sin poder repetirse una carta que ya
          esté en otro lugar de tu tirada.
        </p>
      </>
    ),
  },
  {
    id: 'interpretacion',
    titulo: 'Interpretar lo que aparece',
    lugar: 'Teje el hilo de las cartas',
    cartaId: 'T14_Temperance',
    hilo: 'La Templanza habla de equilibrio e integración. Aquí reúnes cada carta con las demás, dejando espacio para tu propia mirada.',
    contenido: (
      <>
        <p>
          Al terminar verás <strong>Un momento para reflexionar.</strong> Si escribiste una
          pregunta, aparecerá arriba como <strong>Tu pregunta:</strong>. Si la dejaste vacía, verás{' '}
          <strong>Lectura abierta</strong>. Puedes volver a leerla igual desde Historial.
        </p>
        <h3>Elige cómo mirar las cartas</h3>
        <p>
          En <strong>Enfoque de interpretación</strong>, toca la mirada que te ayude hoy. Debajo
          verás una explicación breve. Puedes probar las cuatro sin conexión.
        </p>
        <dl className="manual-definitions manual-modes">
          {enfoquesInterpretacion.map(({ value, label }) => (
            <div key={value}>
              <dt>{label}</dt>
              <dd>{descripcionesModo[value]}</dd>
            </div>
          ))}
        </dl>
        <p>
          <strong>Clásica</strong> te muestra el significado de cada carta tal como salió.{' '}
          <strong>Sombra</strong> te invita a comparar lo que dice al derecho e invertida y a mirar
          lo que quizá evitas. <strong>Consejo</strong> te ayuda a pensar un paso pequeño.{' '}
          <strong>Lectura libre</strong> deja espacio para lo que esa carta te diga a ti.
        </p>
        <p>
          También encontrarás una mirada al conjunto: cuántos Mayores y Menores aparecieron, sus
          elementos y las cartas invertidas. Lee las palabras que acompañan a cada carta y busca el
          hilo entre ellas. En Tirada libre, sigue el orden de Carta 1 hasta la última, como una
          historia.
        </p>
        <p className="manual-note">
          <strong>Dos nombres parecidos.</strong> <strong>Tirada libre</strong> es la forma de sacar
          cartas una por una. <strong>Lectura libre</strong> es una manera de interpretarlas y
          puedes elegirla en cualquier tirada.
        </p>
        <h3>Pide otra mirada con IA</h3>
        <ol>
          <li>
            Busca <strong>Interpretación por IA</strong>. Elige <strong>Enfoque</strong> y lee su
            explicación. Esta elección es aparte de la que hiciste arriba.
          </li>
          <li>
            Pulsa <strong>Interpretar con IA</strong>. Verás <strong>Consultando IA…</strong>{' '}
            mientras esperas. Necesitas internet; si no responde, inténtalo más tarde. Puedes seguir
            leyendo los significados de la Guía.
          </li>
          <li>
            La respuesta lleva la marca <strong>Generada por IA</strong>. Si pruebas otra mirada, su
            respuesta se guarda por separado. Puedes volver a las que ya tengas en esa lectura.
          </li>
        </ol>
        <p>
          Para darte esa lectura se comparten tu pregunta, las cartas que salieron, su orden, si
          están al derecho o invertidas y sus significados.{' '}
          <strong>No se mandan fotos ni el resto de tu Historial</strong>.
        </p>
        <p>
          Si hiciste una pregunta, la lectura intenta responder a ese tema. Si no, te ofrece una
          mirada general a este momento. Tómala como otra forma de reflexionar: puede equivocarse y
          no es una promesa sobre el futuro.
        </p>
        <p>
          Las respuestas que ya guardaste con una lectura se pueden volver a leer sin internet. No
          necesitas pedirlas otra vez para verlas.
        </p>
      </>
    ),
  },
  {
    id: 'historial',
    titulo: 'Historial: las huellas del camino',
    lugar: 'Vuelve a mirar lo vivido',
    cartaId: 'T20_Judgement',
    hilo: 'El Juicio propone reflexión y autoaceptación. Tu diario te permite volver a una lectura con la distancia de otro día.',
    contenido: (
      <>
        <ol>
          <li>
            Abre <strong>Historial</strong>. En <strong>Tu pequeño diario.</strong> verás la fecha,
            las cartas y la pregunta de cada lectura guardada.
          </li>
          <li>
            Toca una lectura o <strong>Volver a la lectura</strong>. La encontrarás completa, con
            cada carta en su lugar. <strong>Ver ficha</strong> abre sus detalles. Si guardaste una
            respuesta de IA, elige la misma mirada en <strong>Enfoque</strong>, dentro de{' '}
            <strong>Interpretación por IA</strong>, para volver a verla.
          </li>
          <li>
            Si tu Tirada libre tiene menos de diez cartas, puedes seguir desde aquí con{' '}
            <strong>Añadir otra carta</strong>.
          </li>
        </ol>
        <p>
          <strong>Mazo físico</strong> señala una lectura hecha con tus cartas de papel.{' '}
          <strong>Otro mazo · IA</strong> indica que elegiste al menos una carta con esa ayuda. La
          Tirada libre te dice cuántas tiene: <strong>Tirada libre (1 carta)</strong> o, por
          ejemplo, <strong>Tirada libre (3 cartas)</strong>.
        </p>
        <h3>Cuándo se guarda tu lectura</h3>
        <ul>
          <li>Con las cartas de la app, en tiradas de 1, 3 o 10: cuando revelas todas.</li>
          <li>
            En Tirada libre con la app: al pulsar <strong>Terminar lectura</strong>.
          </li>
          <li>
            Con tu mazo físico: al completar los espacios y pulsar{' '}
            <strong>Ver interpretación</strong>. En la libre puedes terminar desde una carta.
          </li>
          <li>
            Al leer una sola carta en Escanear: al pulsar <strong>Confirmar e interpretar</strong>.
          </li>
        </ul>
        <p>
          La carta diaria de Inicio no se añade al diario. Tampoco aparece una tirada que
          abandonaste sin terminar. Si aún no guardaste ninguna, verás{' '}
          <strong>Todo camino deja una huella</strong> y <strong>Hacer mi primera tirada</strong>.
        </p>
        <h3>Comparte una imagen de tu lectura</h3>
        <ol>
          <li>
            Termina y guarda tu lectura. Después pulsa <strong>Compartir lectura</strong>. También
            lo encontrarás al abrir una lectura desde <strong>Historial</strong>. No aparece
            mientras falten cartas por descubrir o por elegir.
          </li>
          <li>
            Mira la imagen antes de enviarla. Lleva la fecha, el tipo de tirada y tus cartas con sus
            nombres y lugares. Las invertidas se ven giradas y dicen <strong>Invertida</strong>. Tu
            pregunta aparece solo si escribiste una.
          </li>
          <li>
            Al abrir la vista previa, la app pide una interpretación corta para tu imagen. Si ya
            tienes una respuesta de IA, la resume. Si tienes varias, elige una en{' '}
            <strong>Interpretación para resumir</strong>. Si no tienes ninguna, la crea a partir de
            tus cartas y tu pregunta, si la escribiste. Aparece bajo las cartas con la marca{' '}
            <strong>Generada por IA</strong>.
          </li>
          <li>
            Para crear ese texto necesitas internet. La app lo recuerda durante un día para que
            puedas volver a compartir sin pedirlo otra vez. Si no tienes conexión o la IA no
            responde, verás la imagen sin interpretación corta y podrás compartirla igual.
          </li>
          <li>
            Pulsa <strong>Compartir</strong> para elegir dónde enviarla. También puedes usar{' '}
            <strong>Descargar imagen</strong> y compartirla después desde tu galería. Si tu
            navegador no ofrece compartir directamente, verás la opción de descargar.
          </li>
          <li>
            Si prefieres no enviarla, pulsa <strong>Volver a mi lectura</strong>. No se comparte
            nada por abrir la vista previa.
          </li>
        </ol>
        <p>
          La interpretación corta se pide a Gemini con tus cartas, tu pregunta si la hay y la
          respuesta que hayas elegido resumir. La imagen se prepara en tu celular y no se sube ni se
          guarda una copia fuera de él. Solo se envía a la app que tú elijas al compartir. La
          lectura completa sigue en tu diario.
        </p>
        <h3>Si quieres borrar una lectura</h3>
        <ol>
          <li>
            Pulsa la papelera junto a esa lectura. El botón se llama{' '}
            <strong>Eliminar lectura del</strong>, seguido de su fecha. Para borrar todas, pulsa{' '}
            <strong>Vaciar historial</strong>.
          </li>
          <li>
            En <strong>¿Eliminar esta lectura?</strong> o <strong>¿Vaciar tu diario?</strong>, elige{' '}
            <strong>Conservar</strong> para volver o <strong>Eliminar</strong> para borrarla.
            Después no podrás recuperarla desde la app.
          </li>
        </ol>
        <p>
          Tu diario vive en este celular y este navegador. No aparece por sí solo en otro. Vaciar
          Historial borra las lecturas, pero la app puede seguir recordando otras elecciones, como
          el tema.
        </p>
      </>
    ),
  },
  {
    id: 'aprende-creditos',
    titulo: 'Aprende y Créditos',
    lugar: 'Escucha a quienes comparten el camino',
    cartaId: 'T05_TheHierophant',
    hilo: 'El Hierofante, Adelaide the Hierophant, representa enseñanza y transmisión del conocimiento. Aquí encuentras las bases y las fuentes de la app.',
    contenido: (
      <>
        <p>
          Abre <strong>Aprende</strong> en la parte de arriba. Toca el título de una lección para
          abrirla o cerrarla. La primera ya está abierta. Encontrarás estas seis paradas:
        </p>
        <dl className="manual-definitions">
          {lecciones.map((l) => (
            <div key={l.titulo}>
              <dt>{l.titulo}</dt>
              <dd>{l.texto}</dd>
            </div>
          ))}
        </dl>
        <p>
          <strong>Mi primera tirada</strong> te lleva a Tiradas. <strong>Manual de la app</strong>{' '}
          vuelve a este paseo. <strong>Créditos y atribuciones</strong> te presenta a quienes
          hicieron posible el mazo y la app. También lo encuentras al final de cada pantalla.
        </p>
        <p>
          Después de las lecciones está <strong>Referencia rápida del mazo</strong>, con las seis
          tarjetas de consulta del mazo físico: dos de Arcanos Mayores y las de Copas, Hachas,
          Pentáculos y Bastos. También puedes llegar desde el enlace al final de{' '}
          <strong>Guía</strong>. Su texto está en inglés, tal como viene impreso.
        </p>
        <p>
          Toca una tarjeta para verla a pantalla completa. Con <strong>Ampliar imagen</strong>
          puedes acercarte al texto y deslizar la foto. <strong>Ver imagen completa</strong> te
          permite verla entera otra vez; <strong>Cerrar</strong> te devuelve al mismo lugar. Estas
          tarjetas también se pueden consultar sin conexión después de abrir la app por primera vez.
        </p>
        <p>
          Allí se reconoce a Chris Smith / Quarter Press y su guía{' '}
          <em>Completely Traversing the Unknown</em>; a <em>Over the Garden Wall</em>, de Cartoon
          Network; a Elvi Tarot por las imágenes y los significados de partida; a A. E. Waite y
          Pamela Colman Smith por la tradición Rider-Waite-Smith; y a Samuel Pech Ek por la app.
        </p>
        <p>
          En <strong>El mazo</strong> verás además la tarjeta de agradecimiento a la comunidad y la
          tarjeta de Chris Smith, el artista. Puedes tocarlas para abrir el mismo visor y leer sus
          fotos originales en inglés.
        </p>
        <p>
          Sus enlaces se abren en otra pestaña. La app no es oficial. La firma{' '}
          <strong>Hecho por Samuel Pech Ek</strong> te acompaña al final de todas las pantallas.
        </p>
      </>
    ),
  },
  {
    id: 'sin-conexion',
    titulo: 'Cuando no hay conexión',
    lugar: 'Una pausa a solas entre los árboles',
    cartaId: 'T09_TheHermit',
    hilo: 'El Ermitaño, The Woodsman, recuerda el valor del tiempo a solas. Puedes seguir consultando muchas partes de la app sin buscar una señal afuera.',
    contenido: (
      <>
        <ol>
          <li>
            Abre la app con internet y espera a que se vean bien las pantallas y sus imágenes.
          </li>
          <li>
            Después prueba a abrirla sin internet. Verás{' '}
            <strong>Estás sin conexión. Tu guía y tus lecturas siguen aquí.</strong>
          </li>
          <li>
            Puedes seguir consultando las cartas, hacer tiradas y volver a tu diario. Este Manual y
            sus ilustraciones también te acompañan.
          </li>
        </ol>
        <div className="manual-table-wrap">
          <table>
            <caption>Qué puedes hacer sin internet</caption>
            <thead>
              <tr>
                <th scope="col">Qué quieres hacer</th>
                <th scope="col">Después de abrir la app con internet</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Inicio, carta diaria y Guía</th>
                <td>Puedes usarlos sin conexión, buscar cartas y abrir sus fichas.</td>
              </tr>
              <tr>
                <th scope="row">Tiradas con la app o con tu mazo</th>
                <td>
                  Puedes hacerlas y leer los significados de la Guía. Elige las cartas a mano o con
                  Escanear con foto.
                </td>
              </tr>
              <tr>
                <th scope="row">Escanear con foto</th>
                <td>
                  Puede buscar las imágenes de Tarot of the Unknown sin internet. También tienes
                  Selección manual.
                </td>
              </tr>
              <tr>
                <th scope="row">Historial, Aprende, Créditos y Manual</th>
                <td>
                  Puedes abrirlos. Para visitar otras páginas desde Créditos sí necesitas internet.
                </td>
              </tr>
              <tr>
                <th scope="row">Interpretación por IA</th>
                <td>
                  Necesitas internet para pedir una nueva. Las respuestas que ya guardaste se pueden
                  volver a leer.
                </td>
              </tr>
              <tr>
                <th scope="row">Otro mazo (IA)</th>
                <td>Necesitas internet para identificar la carta de tu foto.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Si borraste los datos del navegador y ya no abre sin conexión, vuelve a abrir la app con
          internet y espera a que se vean sus imágenes. Así podrás llevarla de nuevo contigo.
        </p>
      </>
    ),
  },
  {
    id: 'privacidad',
    titulo: 'Privacidad y datos',
    lugar: 'Cuida lo que llevas en la mochila',
    cartaId: 'T04_TheEmperor',
    hilo: 'El Emperador, Emperor Endicott, aporta estabilidad y decisión. Conocer dónde quedan tus datos te ayuda a decidir qué compartir.',
    contenido: (
      <>
        <p>
          Tu diario es tuyo. Vive en tu celular, en este navegador. Al pedir ayuda a la IA compartes
          lo que se explica aquí. Si eliges compartir una lectura como imagen, tú decides a qué app
          enviarla.
        </p>
        <dl className="manual-definitions">
          <div>
            <dt>Tu diario</dt>
            <dd>
              Se guardan tus lecturas, preguntas y respuestas de IA, junto con elecciones como el
              tema. Si cambias de celular o de navegador, no verás ese diario allí. Si borras los
              datos del navegador, puedes perderlo.
            </dd>
          </div>
          <div>
            <dt>Escanear con foto y Selección manual</dt>
            <dd>
              Con Escanear con foto, la imagen se revisa en tu celular y no se manda fuera. Para
              elegir a mano no hace falta una foto. La app no guarda tus fotografías. Puede recordar
              una corrección para ayudarte a reconocer mejor una carta la próxima vez.
            </dd>
          </div>
          <div>
            <dt>Otro mazo (IA)</dt>
            <dd>
              En esta opción, la foto solo se manda para identificar la carta y no se guarda en la
              app. Se manda cuando pulsas Usar esta foto o eliges una de tu galería. Tú decides si
              quieres usar esta ayuda.
            </dd>
          </div>
          <div>
            <dt>Interpretación por IA</dt>
            <dd>
              Cuando pulsas Interpretar con IA, compartes tu pregunta y las cartas de esa lectura
              con sus significados. No se manda la foto ni todo tu diario. La respuesta queda
              guardada con tu lectura para que puedas volver a ella.
            </dd>
          </div>
          <div>
            <dt>Compartir lectura</dt>
            <dd>
              Para la interpretación corta se mandan a Gemini tus cartas, tu pregunta si la hay y la
              respuesta que elijas resumir. La imagen se crea en tu celular y no se sube. Puedes
              mirar la vista previa y volver sin compartir la imagen, descargarla o elegir con qué
              app compartirla.
            </dd>
          </div>
          <div>
            <dt>Antes de borrar</dt>
            <dd>
              Para quitar una lectura, usa la papelera en Historial. Para borrar el diario entero,
              usa Vaciar historial. Si borras todos los datos del navegador, también puedes perder
              tus otras elecciones. Hazlo solo si quieres empezar de nuevo.
            </dd>
          </div>
        </dl>
        <p>
          Puedes usar la Guía, elegir tus cartas a mano y leer sus significados sin pedir ayuda a la
          IA. Si no quieres compartir tu pregunta o una foto, sigue por ese sendero.
        </p>
      </>
    ),
  },
  {
    id: 'preguntas-frecuentes',
    titulo: 'Si el sendero se complica',
    lugar: 'Preguntas frecuentes',
    cartaId: 'T08_Strength',
    hilo: 'La Fuerza, Auntie Whispers, habla de paciencia y gentileza. Puedes probar de nuevo con calma; no hace falta convencer al teléfono a gritos.',
    contenido: (
      <>
        <h3>La cámara no identifica mi carta</h3>
        <ol>
          <li>
            Si tienes Tarot of the Unknown, elige <strong>Escanear con foto</strong>. Para otro mazo
            con dibujos distintos, prueba <strong>Otro mazo (IA)</strong>.
          </li>
          <li>
            Fotografía una sola carta, de frente y con el nombre visible. Llena el marco y busca más
            luz, sin reflejos. Usa <strong>Volver a tomar</strong>,{' '}
            <strong>Ninguna es mi carta</strong> o <strong>Volver a escanear</strong> para repetir.
          </li>
          <li>
            Si no toma la foto sola, pulsa <strong>Capturar foto</strong>. Si la cámara no abre,
            dale permiso en tu navegador o usa <strong>Subir foto</strong> o{' '}
            <strong>Selección manual</strong>.
          </li>
        </ol>
        <h3>La IA dice que no está disponible</h3>
        <p>
          Comprueba que tienes internet. Si sigue sin responder, inténtalo más tarde. Mientras tanto
          puedes leer la interpretación de la Guía. Para elegir una carta, usa{' '}
          <strong>Elegir manualmente</strong> o vuelve con <strong>Usar foto local</strong>.
        </p>
        <h3>Mi lectura no apareció en Historial</h3>
        <p>
          Comprueba si terminaste. Con las cartas de la app tienes que revelarlas todas; en la
          libre, pulsa <strong>Terminar lectura</strong>. Con tu mazo físico, pulsa{' '}
          <strong>Ver interpretación</strong>. En Escanear, pulsa{' '}
          <strong>Confirmar e interpretar</strong>. La carta diaria de Inicio no se guarda allí.
        </p>
        <p>
          Vuelve al mismo celular y navegador donde hiciste la lectura. Si la app avisó que no pudo
          guardarla, revisa si tu celular tiene espacio libre antes de cerrarla.
        </p>
        <h3>La carta del día no cambió</h3>
        <p>
          Mira si la fecha y la hora de tu celular son correctas. Después de medianoche, vuelve a
          Inicio y espera un momento. Si todavía es el mismo día para tu teléfono, te seguirá
          acompañando la misma carta.
        </p>
        <h3>La app no se instala</h3>
        <p>
          Abre la página en el navegador de tu teléfono y busca en su menú la opción de añadirla a
          la pantalla de inicio. En iPhone o iPad, búscala en Compartir dentro de Safari. Si abriste
          el enlace desde otra app, prueba abrirlo directamente en tu navegador. También puedes
          usarla allí sin instalarla.
        </p>
        <h3>Una carta ya está en la tirada</h3>
        <p>
          <strong>Ya en la tirada</strong> te dice que esa carta está en otro lugar. Tócala para
          saber cuál y elige otra. Puedes quitarla de su lugar original si quieres cambiarla. En la
          libre solo puedes quitar la última. Si estás revisando el lugar de esa misma carta, sí
          puedes elegirla de nuevo.
        </p>
        <h3>La galería funciona, pero la cámara sigue fallando</h3>
        <p>
          Cierra y vuelve a abrir la app con internet. Intenta otra foto con buena luz. Si sigue
          fallando, usa la galería o elige a mano. No borres los datos del navegador como primer
          intento: podrías perder tu diario.
        </p>
        <h3>Quiero una copia de este manual</h3>
        <p>
          Pulsa <strong>Imprimir / Guardar PDF</strong> al inicio del recorrido. Tu navegador te
          dejará imprimirlo o guardarlo si ofrece esa opción. La copia conserva las cartas y el
          texto, sin la barra de navegación.
        </p>
      </>
    ),
  },
  {
    id: 'glosario',
    titulo: 'Glosario para volver al camino',
    lugar: 'Una vuelta completa al Bosque',
    cartaId: 'T21_TheWorld',
    hilo: 'El Mundo habla de culminación y del inicio de un nuevo viaje. Ya tienes un mapa; puedes regresar a cualquier parada cuando lo necesites.',
    contenido: (
      <>
        <dl className="manual-definitions">
          <div>
            <dt>Arcanos Mayores</dt>
            <dd>
              Son las 22 cartas que van del Loco al Mundo. En este mazo las acompañan personajes de
              Over the Garden Wall.
            </dd>
          </div>
          <div>
            <dt>Arcanos Menores</dt>
            <dd>
              Son las otras 56 cartas. Se reparten en cuatro familias de catorce cartas: del As al
              Diez y las figuras Paje, Caballero, Reina y Rey.
            </dd>
          </div>
          <div>
            <dt>Palos</dt>
            <dd>
              Son esas cuatro familias. Bastos se relaciona con el fuego y la acción; Copas, con el
              agua y la emoción; Hachas, con el aire y la claridad mental; Oros, con la tierra y las
              cosas prácticas. Aquí las Hachas reemplazan a las Espadas clásicas.
            </dd>
          </div>
          <div>
            <dt>Al derecho e invertida</dt>
            <dd>
              Indican cómo está colocada la carta. Invertida tiene el dibujo girado media vuelta.
              Lee su significado propio: no quiere decir por sí sola que algo malo vaya a pasar.
            </dd>
          </div>
          <div>
            <dt>Tirada</dt>
            <dd>
              Es el conjunto de cartas que sacas para mirar una pregunta o un momento. Puede seguir
              un orden con lugares definidos o crecer como una historia libre.
            </dd>
          </div>
          <div>
            <dt>Posición</dt>
            <dd>
              Es el lugar que ocupa una carta y lo que miras desde allí, como 1. Pasado. En la
              libre, Carta 1 y Carta 2 solo te dicen en qué orden salieron.
            </dd>
          </div>
          <div>
            <dt>Enfoque</dt>
            <dd>
              Es la mirada que eliges para leer: Clásica, Sombra, Consejo o Lectura libre. No cambia
              tus cartas ni sus lugares.
            </dd>
          </div>
          <div>
            <dt>Candidata y equivalente</dt>
            <dd>
              Una candidata es una carta que la app cree que se parece a tu foto. Una equivalente es
              esa misma carta de otro mazo, mostrada con el dibujo de Tarot of the Unknown. Siempre
              tienes la última palabra para confirmarla.
            </dd>
          </div>
        </dl>
        <p>
          Ya tienes un mapa para seguir a tu ritmo. Puedes volver a <Link to="/">Inicio</Link>,
          pasear por <Link to="/guia">Guía</Link> o llevar una pregunta a{' '}
          <Link to="/tiradas">Tiradas</Link>. Con un siguiente paso basta.
        </p>
      </>
    ),
  },
]

export default function ManualPage() {
  useEffect(() => {
    function seguirAncla() {
      const destino = document.getElementById(location.hash.slice(1))
      if (!destino || !destino.closest('.manual')) return
      destino.focus({ preventScroll: true })
      destino.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
    seguirAncla()
    window.addEventListener('hashchange', seguirAncla)
    return () => window.removeEventListener('hashchange', seguirAncla)
  }, [])
  return (
    <article className="manual" aria-labelledby="manual-titulo">
      <header className="manual-cover">
        <div>
          <p className="eyebrow">MANUAL DE TAROT OF THE UNKNOWN</p>
          <h1 id="manual-titulo">
            Un mapa para
            <br />
            <em>andar el Bosque.</em>
          </h1>
          <p className="manual-lead">
            Acompaña a Greg y Wirt por lo Desconocido. Aprende a usar cada rincón de la app, una
            carta y un paso a la vez.
          </p>
          <p className="manual-edition">
            14 paradas · A tu ritmo · Sin conexión después de abrirla con internet
          </p>
          <div className="manual-tools">
            <a href="#mapa" className="button primary">
              <BookOpen size={18} /> Abrir el mapa
            </a>
            <Button variant="secondary" onClick={() => window.print()}>
              <Printer size={18} /> Imprimir / Guardar PDF
            </Button>
          </div>
        </div>
        <div className="manual-cover-cards" aria-hidden="true">
          {['T01_TheMagician', 'T00_TheFool'].map((id) => (
            <img key={id} src={imagenCarta(cartaPorId(id))} alt="" width="400" height="698" />
          ))}
          <span>
            El viaje empieza
            <br />
            con curiosidad.
          </span>
        </div>
      </header>
      <nav className="manual-map" id="mapa" tabIndex={-1} aria-labelledby="mapa-titulo">
        <p className="eyebrow">EL RECORRIDO</p>
        <h2 id="mapa-titulo">El mapa del Bosque</h2>
        <p>
          Empieza por el principio o salta a la parada que necesitas. Cada enlace te lleva a su
          capítulo.
        </p>
        <ol>
          {paradas.map((p, i) => (
            <li key={p.id}>
              <a href={`#${p.id}`}>
                <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <span>{p.titulo}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="manual-chapters">
        {paradas.map((p, i) => {
          const carta = cartaPorId(p.cartaId)
          return (
            <section
              className="manual-chapter"
              key={p.id}
              id={p.id}
              tabIndex={-1}
              aria-labelledby={`${p.id}-titulo`}
            >
              <header className="manual-chapter-header">
                <figure>
                  <img
                    src={imagenCarta(carta)}
                    alt={`${carta.nombre} — ${carta.personaje}`}
                    width="400"
                    height="698"
                  />
                  <figcaption>{carta.nombre}</figcaption>
                </figure>
                <div>
                  <p className="eyebrow">
                    PARADA {String(i + 1).padStart(2, '0')} · {p.lugar}
                  </p>
                  <h2 id={`${p.id}-titulo`}>{p.titulo}</h2>
                  <p className="manual-thread">{p.hilo}</p>
                </div>
              </header>
              <div className="manual-prose">{p.contenido}</div>
              <a className="manual-back" href="#mapa">
                <ArrowUp size={15} /> Volver al mapa
              </a>
            </section>
          )
        })}
      </div>
      <p className="manual-colophon">
        Tarot of the Unknown · Chris Smith / Quarter Press.
        <br />
        App no oficial · Hecho por{' '}
        <a href="https://github.com/SamPechEk" target="_blank" rel="noreferrer">
          Samuel Pech Ek
        </a>
      </p>
    </article>
  )
}
