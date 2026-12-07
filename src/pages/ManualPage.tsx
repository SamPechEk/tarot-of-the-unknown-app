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
          Este manual te acompaña por la app como un paseo junto a Greg y Wirt por lo Desconocido.
          Cada parada tiene una carta real del mazo como compañera. El recorrido es una metáfora
          para orientarte; no añade historias ni significados a las cartas.
        </p>
        <p>
          <em>Tarot of the Unknown</em> es el mazo de Chris Smith / Quarter Press, inspirado en{' '}
          <em>Over the Garden Wall</em>. Sus 78 cartas siguen la estructura Rider-Waite-Smith: 22
          Arcanos Mayores y 56 Menores. Los cuatro palos son Bastos, Copas, Hachas y Oros. Aquí las
          Hachas ocupan el lugar de las Espadas clásicas.
        </p>
        <p>
          La app reúne la guía del mazo, tiradas, identificación de cartas y un diario en tu
          dispositivo. Puedes leer con cartas digitales o con las que tienes sobre la mesa. La
          interpretación es una invitación a reflexionar, sin promesas sobre el futuro.
        </p>
        <p>
          Es una app no oficial, sin afiliación con Quarter Press, Cartoon Network ni Elvi Tarot.
          Las imágenes y los significados pertenecen a sus autores. Encontrarás las atribuciones en{' '}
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
        <h3>Abre e instala la app</h3>
        <ol>
          <li>
            Entra a <strong>https://totuapp.netlify.app</strong> con conexión y deja que termine la
            primera carga. No añadas un puerto al dominio.
          </li>
          <li>
            En Android, busca en el menú del navegador la opción de instalar la app o añadirla a la
            pantalla de inicio. En iPhone o iPad, abre el sitio en Safari y busca la opción de
            añadir a la pantalla de inicio en Compartir. El nombre y la disponibilidad dependen del
            navegador; no hay un botón de instalación dentro de esta app.
          </li>
          <li>
            Abre el icono instalado. Puedes usarla también como página web sin instalar nada. La
            versión publicada usa HTTPS, necesario para la instalación y el acceso a la cámara.
          </li>
        </ol>
        <h3>Encuentra cada sendero</h3>
        <p>
          La barra inferior siempre ofrece <strong>Inicio</strong>, <strong>Tiradas</strong>,{' '}
          <strong>Escanear</strong>, <strong>Guía</strong> e <strong>Historial</strong>. Arriba está{' '}
          <strong>Aprende</strong>. Al final de todas las pantallas están{' '}
          <strong>Créditos y atribuciones</strong> y <strong>Manual</strong>.
        </p>
        <p>
          El botón de sol o luna de la cabecera cambia el aspecto. Su nombre accesible es{' '}
          <strong>Activar tema claro</strong> o <strong>Activar tema oscuro</strong>, según el tema
          actual. La app recuerda tu elección.
        </p>
        <h3>Lo que llevas contigo</h3>
        <p>
          No necesitas cuenta. En este navegador se guardan el Historial, la pregunta y las
          respuestas de IA de las lecturas guardadas, las preferencias de tema, modo de tirada,
          invertidas y captura automática, y el estado de tu carta diaria. También hay caché de
          consultas de IA y firmas personales del reconocimiento local.
        </p>
        <p>
          La PWA guarda los recursos de la app para trabajar sin conexión. Un borrador de tirada en
          curso no es una lectura guardada: recargar o cerrar la app puede perderlo. El diario no se
          sincroniza con otros dispositivos ni navegadores. Borrar los datos del sitio puede
          eliminarlo.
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
            En <strong>Inicio</strong>, busca <strong>Tu carta del día</strong> y comprueba la fecha
            que aparece junto a ella.
          </li>
          <li>
            Pulsa <strong>Descubrir mi carta</strong> o toca el reverso. La carta se revela y
            muestra nombre, personaje cuando lo tiene, palabras clave y significado al derecho.
          </li>
          <li>
            Pulsa <strong>Ver ficha completa</strong> si quieres consultar también el significado
            invertido.
          </li>
        </ol>
        <p>
          La carta se calcula a partir de la fecha local del dispositivo: no se vuelve a sortear al
          recargar. Siempre sale <strong>al derecho</strong>. Una vez revelada, sigue descubierta al
          volver durante ese día.
        </p>
        <p>
          Al cruzar la medianoche local cambia a la carta del nuevo día, sin recargar. Mientras
          Inicio está abierto, la app comprueba la fecha cada segundo; también lo hace al volver a
          enfocar la ventana. Si tu teléfono suspendió la página, vuelve a abrirla para que pueda
          comprobarla.
        </p>
        <p className="manual-note">
          <strong>Dos usos del mismo nombre.</strong> Esta carta diaria de Inicio no crea una
          entrada en Historial. La opción <strong>Carta del día</strong> dentro de Tiradas es una
          lectura nueva de una carta: en digital se baraja y puede incluir invertidas; en físico tú
          asignas la carta.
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
            Abre <strong>Guía</strong> en la barra inferior. La pantalla se titula{' '}
            <strong>La guía de lo Desconocido.</strong>
          </li>
          <li>
            Escribe en <strong>Busca una carta, un personaje, una palabra…</strong>. Se busca por
            nombre, personaje y palabras clave, sin distinguir acentos ni mayúsculas. Por ejemplo,
            «MAGo» encuentra El Mago.
          </li>
          <li>
            Combina la búsqueda con <strong>Todas</strong>, <strong>Arcanos Mayores</strong>,{' '}
            <strong>Bastos</strong>, <strong>Copas</strong>, <strong>Hachas</strong> u{' '}
            <strong>Oros</strong>. El contador indica cuántas cartas coinciden.
          </li>
          <li>
            Toca una carta para abrir su ficha. Verás su imagen, número, palo, personaje y elemento
            cuando están disponibles, palabras clave y los apartados <strong>Al derecho</strong> e{' '}
            <strong>Invertida</strong>.
          </li>
          <li>
            Pulsa <strong>Girar 180°</strong> para rotar la imagen. Los dos textos siguen visibles;
            girarla no cambia ninguna carta de una lectura. Cierra la ficha con{' '}
            <strong>Cerrar</strong> o Escape si usas teclado.
          </li>
        </ol>
        <p>
          Si no hay coincidencias aparece <strong>Aquí no hay cartas todavía</strong>. Usa{' '}
          <strong>Limpiar búsqueda</strong> para vaciar el texto y volver a Todas. Buscar «Espadas»
          no cambia el nombre del palo: en esta guía debes elegir <strong>Hachas</strong>.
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
            <strong>Barajar en la app</strong> o <strong>Usar mi mazo físico</strong>. La elección
            se recuerda.
          </li>
          <li>Selecciona uno de los cuatro tipos que se explican abajo.</li>
          <li>
            Escribe <strong>Tu pregunta</strong> si quieres, hasta 300 caracteres, o déjala vacía
            para una lectura abierta.
          </li>
          <li>
            Ajusta <strong>Incluir cartas invertidas</strong>. En digital, cada carta tiene un 30 %
            de probabilidad de salir invertida si lo activas; no significa que cada tirada tendrá
            exactamente un 30 %. En físico tú confirmas la orientación. Apagado, todas quedan al
            derecho.
          </li>
        </ol>
        <h3>Los cuatro recorridos</h3>
        <dl className="manual-definitions">
          <div>
            <dt>Carta del día · 1 carta</dt>
            <dd>
              <strong>Mensaje principal</strong>: una sola carta para centrar tu reflexión. Es una
              tirada nueva, distinta de la carta diaria de Inicio.
            </dd>
          </div>
          <div>
            <dt>Pasado · Presente · Futuro · 3 cartas</dt>
            <dd>
              <strong>1. Pasado</strong>: lo que te trajo aquí. <strong>2. Presente</strong>: lo que
              puedes observar ahora. <strong>3. Futuro</strong>: una posibilidad para reflexionar,
              sin tomarla como una predicción.
            </dd>
          </div>
          <div>
            <dt>Cruz Celta · 10 cartas</dt>
            <dd>
              Una mirada amplia a tu situación. El mapa numerado de la lectura permite tocar una
              posición para ir a su carta. Este esquema reproduce su distribución en la app; el 2
              aparece junto al 1.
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
            'El punto de partida de tu pregunta.',
            'La tensión o dificultad que se cruza.',
            'Lo que puede estar sosteniendo la situación sin ser tan visible.',
            'El contexto cercano que quedó atrás.',
            'La dirección o aspiración que tienes en mente.',
            'Una posibilidad del camino inmediato.',
            'Tu manera de situarte ante lo que ocurre.',
            'Lo que te rodea e influye.',
            'Los deseos y las inquietudes presentes.',
            'Una síntesis posible del recorrido, sin certeza sobre el futuro.',
          ].map((texto, i) => (
            <li key={i}>
              <strong>{posiciones.cruz_celta[i]}</strong>
              <p>{texto}</p>
            </li>
          ))}
        </ol>
        <h3>Tirada libre · de 1 a 10 cartas</h3>
        <p>
          No tiene posiciones fijas. <strong>Carta 1</strong>, <strong>Carta 2</strong> y las
          siguientes forman una secuencia que se lee como una historia. Saca cartas hasta que
          sientas que tienes tu respuesta. Puedes parar cuando quieras, desde la primera; el máximo
          es diez.
        </p>
        <h3>Con cartas digitales</h3>
        <ol>
          <li>
            Para 1, 3 o 10 cartas, pulsa <strong>Barajar y comenzar</strong>. Durante la espera
            verás <strong>Barajando…</strong>. El barajado Fisher–Yates mezcla las 78 cartas sin
            repetir dentro de esa lectura.
          </li>
          <li>
            Toca cada reverso o pulsa <strong>Revelar todas</strong>. Al descubrir todas aparece la
            interpretación y se guarda la lectura en Historial. <strong>Ver ficha</strong> abre el
            detalle de una carta.
          </li>
          <li>
            <strong>Volver a barajar</strong> inicia otra lectura; no modifica la que ya se guardó.
          </li>
        </ol>
        <ol>
          <li>
            En Tirada libre, el primer <strong>Sacar una carta</strong> inicia la secuencia con una
            carta boca abajo. Tócala para revelarla. Cada nuevo <strong>Sacar una carta</strong>{' '}
            añade la siguiente del mazo restante.
          </li>
          <li>
            Usa <strong>Deshacer última carta</strong> para retirar la más reciente antes de cerrar.
            Vuelve al mazo restante, por lo que al sacar de nuevo puede reaparecer esa misma carta.
            Las cartas de la secuencia no se repiten entre sí.
          </li>
          <li>
            Pulsa <strong>Terminar lectura</strong> cuando tengas al menos una carta. Las que sigan
            boca abajo se revelan entonces, aparece la interpretación y se guarda la lectura.
          </li>
        </ol>
        <h3>Con tu mazo físico</h3>
        <ol>
          <li>
            Pulsa <strong>Preparar mi tirada</strong>. Baraja tus cartas reales y colócalas en el
            orden de la tirada. Para 1, 3 y 10 verás ranuras vacías con el nombre de cada posición y
            un contador.
          </li>
          <li>
            Toca <strong>Escanear o elegir</strong> en una ranura o pulsa{' '}
            <strong>Escanear carta</strong>. En Tirada libre usa <strong>Añadir carta</strong>: cada
            confirmación crea la siguiente posición.
          </li>
          <li>
            En el identificador elige foto local, selección manual u Otro mazo (IA). Comprueba
            nombre y orientación y pulsa <strong>Asignar a esta posición</strong>. Si desactivaste
            las invertidas, la orientación será al derecho.
          </li>
          <li>
            Las cartas ya asignadas a otra posición aparecen atenuadas con{' '}
            <strong>Ya en la tirada</strong> y no se pueden elegir. Tocarlas explica dónde están. Al
            reescanear su propia posición sí puedes volver a asignar la misma carta.
          </li>
          <li>
            En una ranura llena, <strong>Volver a escanear</strong> permite reemplazarla. En las
            tiradas fijas puedes <strong>Quitar</strong> cualquier carta; en la libre solo puedes{' '}
            <strong>Quitar última carta</strong>, aunque puedes reescanear cualquiera.
          </li>
          <li>
            Con todas las posiciones completas, pulsa <strong>Ver interpretación</strong> para
            guardar. En Tirada libre puedes hacerlo desde una carta. Identificar una carta sin
            terminar la tirada todavía no guarda la lectura.
          </li>
        </ol>
        <p>
          Si la cámara sigue activa, el identificador avanza a la siguiente posición y anuncia la
          carta añadida. Con selección manual se cierra y el foco vuelve a la siguiente ranura.
          Cerrar el diálogo detiene la cámara.
        </p>
        <h3>Parar, abandonar o seguir la historia</h3>
        <p>
          En una tirada física o libre, <strong>Abandonar tirada</strong> descarta el borrador. Si
          ya hay cartas aparece <strong>¿Abandonar esta tirada?</strong>: elige{' '}
          <strong>Seguir con mi tirada</strong> para volver o <strong>Descartar tirada</strong> para
          salir sin guardar.
        </p>
        <p>
          Después de interpretar una Tirada libre, <strong>Añadir otra carta</strong> reabre su
          secuencia. En físico abre el identificador de la siguiente carta; en digital vuelve a los
          controles y debes pulsar <strong>Sacar una carta</strong>. Vuelve a terminar o ver la
          interpretación para actualizar <strong>la misma entrada</strong> del Historial, con su
          fecha original. Si cambió la secuencia, se descarta la respuesta de IA anterior y puedes
          pedir otra. Si abandonas la ampliación se conserva la versión guardada.
        </p>
        <p className="manual-note">
          Al llegar a diez, los botones para añadir se deshabilitan:{' '}
          <strong>Has sacado las 10 cartas: es momento de cerrar la lectura</strong>. Puedes seguir
          leyendo y consultando sus fichas.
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
          Abre <strong>Escanear</strong> para una lectura individual o entra desde una posición de
          tu mazo físico. El mismo identificador ofrece <strong>Escanear con foto</strong>,{' '}
          <strong>Selección manual</strong> y <strong>Otro mazo (IA)</strong>. El modo local compara
          con las imágenes de Tarot of the Unknown; para un arte diferente consulta la siguiente
          parada.
        </p>
        <h3>Usar la cámara</h3>
        <ol>
          <li>
            En <strong>Escanear con foto</strong>, pulsa <strong>Activar cámara</strong> y permite
            el acceso en tu navegador. La app solicita preferentemente la cámara trasera, sin audio;
            el dispositivo decide cuál puede ofrecer.
          </li>
          <li>
            Coloca una sola carta de frente dentro del marco. Llena la guía, busca luz uniforme y
            evita reflejos. El marco no forma parte de la foto capturada.
          </li>
          <li>
            <strong>Captura automática</strong> está activada inicialmente y recuerda si la apagas.
            Si la imagen tiene suficiente detalle y luz, al mantenerla estable alrededor de un
            segundo la barra avanza con <strong>Mantén la carta quieta…</strong> y se toma la foto.
            Puedes pulsar <strong>Capturar foto</strong> sin esperar.
          </li>
          <li>
            Revisa la foto. <strong>Volver a tomar</strong> regresa al visor.{' '}
            <strong>Usar esta foto</strong> inicia el análisis; solo capturar no lo inicia. Verás{' '}
            <strong>Analizando tu carta…</strong>.
          </li>
          <li>
            Si la cámara detecta una imagen poco clara aparece{' '}
            <strong>Se ve oscura o borrosa, intenta con más luz</strong>. Puedes volver a tomarla o
            pulsar <strong>Analizarla de todos modos</strong>. La captura puede dar un destello y
            una vibración breve si tu móvil la admite.
          </li>
        </ol>
        <p>
          <strong>Apagar cámara</strong> detiene el stream. En una tirada puede continuar entre
          posiciones mientras siga abierto el diálogo. Al cerrar o salir se detiene. Si niegas el
          permiso, la app te ofrece subir una foto o seleccionar manualmente; revisa el permiso del
          sitio si quieres volver a usar la cámara.
        </p>
        <h3>Subir desde la galería</h3>
        <ol>
          <li>
            Pulsa <strong>Subir foto</strong>. Elige JPG, PNG o WebP, hasta 20 MB, con una sola
            carta centrada.
          </li>
          <li>
            Al seleccionar el archivo comienza el análisis directamente. La vista previa con{' '}
            <strong>Usar esta foto</strong> pertenece a la captura con cámara, no es un paso
            adicional de la galería.
          </li>
        </ol>
        <h3>Revisar las candidatas</h3>
        <ol>
          <li>
            Si hay suficiente parecido, verás las tres mejores candidatas locales con imagen, nombre
            y porcentaje. Ese porcentaje expresa similitud visual, no una garantía de acierto. Si
            dos se parecen mucho, la app te lo avisa.
          </li>
          <li>
            Toca la candidata correcta. En <strong>¿Es esta tu carta?</strong>, elige{' '}
            <strong>Al derecho</strong> o <strong>Invertida</strong> cuando esté permitido. En
            Escanear también puedes escribir <strong>Tu pregunta (opcional)</strong>.
          </li>
          <li>
            Pulsa <strong>Confirmar e interpretar</strong> para abrir y guardar la lectura
            individual como <strong>Carta escaneada</strong>. En una tirada pulsa{' '}
            <strong>Asignar a esta posición</strong>; todavía tendrás que terminar esa tirada para
            guardarla.
          </li>
        </ol>
        <p>
          <strong>Elegir otra carta</strong> vuelve desde la confirmación.{' '}
          <strong>Ninguna es mi carta</strong> vuelve al visor; <strong>Volver a escanear</strong>{' '}
          aparece cuando no se identifica con seguridad. <strong>Prefiero elegir mi carta</strong>{' '}
          abre la selección manual. Puedes repetir sin empezar la tirada de nuevo.
        </p>
        <h3>Elegir sin foto</h3>
        <p>
          En <strong>Selección manual</strong>, busca y filtra igual que en Guía. Toca la carta y
          confirma su orientación. No se pide permiso de cámara. En Escanear, tras la lectura puedes
          pulsar <strong>Identificar otra carta</strong>.
        </p>
        <p>
          Si corriges una identificación local eligiendo una carta distinta de la primera
          sugerencia, la app puede recordar su firma visual en este dispositivo, hasta tres por
          carta. Guarda una firma numérica, no la fotografía. Confirma siempre tu carta antes de
          interpretarla, incluso después de esa mejora.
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
          Si tu mazo físico tiene otra ilustración, como Kitten Tarot, las referencias locales no
          corresponden a su arte. <strong>Otro mazo (IA)</strong> usa Gemini para identificar una de
          las 78 cartas estándar Rider-Waite-Smith. Los significados siguen siendo los de Tarot of
          the Unknown; no incorpora el manual ni interpretaciones propias del otro mazo.
        </p>
        <ol>
          <li>
            En Escanear o en una ranura física, selecciona <strong>Otro mazo (IA)</strong>. Lee el
            aviso visible:{' '}
            <strong>
              La foto se envía a Gemini solo para identificar la carta y no se guarda.
            </strong>
          </li>
          <li>
            Pulsa <strong>Activar cámara</strong>, captura y usa la foto, o pulsa{' '}
            <strong>Subir foto</strong>. El archivo se reduce en el dispositivo a JPEG, con lado
            mayor de hasta 1024 px, antes de enviarlo. El límite del original es 20 MB.
          </li>
          <li>
            Revisa <strong>Tu carta equivalente</strong>. Verás la imagen y el nombre de{' '}
            <strong>Tarot of the Unknown</strong>, no la ilustración de tu otro mazo. Espadas o
            Swords se corresponden con Hachas.
          </li>
          <li>
            Toca esa equivalente, comprueba la orientación sugerida y corrígela si hace falta.
            Finaliza con <strong>Confirmar e interpretar</strong> o{' '}
            <strong>Asignar a esta posición</strong>. En una tirada con invertidas desactivadas se
            fuerza al derecho.
          </li>
        </ol>
        <p>
          La confianza de IA es orientativa. Si no distingue la carta o no hay equivalencia segura,
          aparece <strong>No logré identificarla con seguridad</strong>. Usa{' '}
          <strong>Volver a escanear</strong>, <strong>Prefiero elegir mi carta</strong> o{' '}
          <strong>Usar foto local</strong>. El modo local sigue pensado para el arte de Tarot of the
          Unknown.
        </p>
        <p>
          Necesitas internet y Gemini disponible en el servidor. Si falla la conexión, la cuota o el
          servicio, la app conserva una salida: <strong>Usar foto local</strong> o{' '}
          <strong>Elegir manualmente</strong>. Durante la espera puedes{' '}
          <strong>Cancelar análisis</strong> o cambiar de método.
        </p>
        <p>
          Solo confirmar la sugerencia de IA conserva esa procedencia. En Historial, la lectura
          mostrará <strong>Otro mazo · IA</strong>, incluso si mezcla cartas elegidas por otros
          métodos. El bloqueo de cartas repetidas sigue siendo el mismo.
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
          Al completar una lectura aparece <strong>Un momento para reflexionar.</strong> Arriba
          verás <strong>Tu pregunta:</strong> y lo que escribiste. Si no escribiste nada, verás{' '}
          <strong>Lectura abierta</strong>. El Historial conserva esa misma pregunta.
        </p>
        <h3>Cuatro enfoques, también sin conexión</h3>
        <p>
          En <strong>Enfoque de interpretación</strong>, toca una opción. La descripción cambia
          debajo. Estos mismos cuatro enfoques están en el selector <strong>Enfoque</strong> de la
          sección <strong>Interpretación por IA</strong>; ambos controles se eligen por separado.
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
          <strong>Clásica</strong> muestra el significado correspondiente a la orientación.{' '}
          <strong>Sombra</strong> presenta los textos al derecho e invertido y pregunta por lo que
          podrías evitar. <strong>Consejo</strong> parte del significado y propone pensar una acción
          pequeña desde sus palabras clave. <strong>Lectura libre</strong> muestra palabras clave,
          significado y una pregunta abierta sobre esa carta en su posición.
        </p>
        <p>
          En lecturas de varias cartas, y en Tirada libre incluso con una, aparece una síntesis con
          elementos, Mayores y Menores, invertidas y un recorrido de palabras clave. En la libre se
          sigue de Carta 1 hasta la última, sin imponer pasado o futuro.
        </p>
        <p className="manual-note">
          <strong>No confundas los nombres:</strong> <strong>Tirada libre</strong> es el tipo de
          lectura sin posiciones fijas. <strong>Lectura libre</strong> es un enfoque que puedes
          elegir en cualquier tipo de tirada.
        </p>
        <h3>Pedir una mirada de IA</h3>
        <ol>
          <li>
            En <strong>Interpretación por IA</strong>, elige <strong>Enfoque</strong> y lee su
            descripción.
          </li>
          <li>
            Pulsa <strong>Interpretar con IA</strong>. Mientras trabaja verás{' '}
            <strong>Consultando IA…</strong>. Si falla, la interpretación de la guía permanece
            disponible.
          </li>
          <li>
            La respuesta lleva <strong>Generada por IA</strong> y el modelo utilizado. Puede mostrar{' '}
            <strong>Desde caché</strong> si reutiliza una respuesta. Cada enfoque mantiene su propia
            respuesta.
          </li>
        </ol>
        <p>
          A Gemini se envían tu pregunta, tipo de tirada, enfoque, nombres de cartas, orientaciones
          y posiciones. El servidor añade sus personajes, elementos, palabras clave y significados
          de la guía. Para esta interpretación{' '}
          <strong>no se envían fotos ni todo tu Historial</strong>.
        </p>
        <p>
          La instrucción pide un relato conectado, en segunda persona, con párrafos cortos y hasta
          450 palabras. Si hay pregunta, debe retomarla al inicio y responderla de forma reflexiva
          al cerrar; si no, se trata como lectura abierta. Sombra explora lo evitado con cuidado,
          Consejo busca pasos pequeños y Lectura libre deja guiarse por las cartas. La IA puede
          equivocarse: contrasta siempre con las fichas.
        </p>
        <p>
          Una consulta nueva requiere conexión y una clave configurada solo en el servidor. Sin ella
          la IA no está disponible; la guía offline sigue completa. Las respuestas ya guardadas en
          una lectura pueden volver a leerse sin conexión.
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
            Abre <strong>Historial</strong>. En <strong>Tu pequeño diario.</strong> verás fecha,
            tipo, miniaturas y pregunta de cada lectura guardada, o los nombres de las cartas si no
            hubo pregunta.
          </li>
          <li>
            Toca la entrada o <strong>Volver a la lectura</strong>. Se abre completa, con sus
            posiciones y orientaciones. Puedes consultar <strong>Ver ficha</strong>, cambiar de
            enfoque offline y volver a ver la respuesta de IA guardada al elegir su enfoque.
          </li>
          <li>
            Si se trata de una Tirada libre con menos de diez cartas, también puedes ampliarla desde
            aquí con <strong>Añadir otra carta</strong>.
          </li>
        </ol>
        <p>
          <strong>Mazo físico</strong> indica una tirada preparada con tus cartas reales.{' '}
          <strong>Otro mazo · IA</strong> indica que al menos una carta se confirmó mediante ese
          identificador. El título de la libre incluye su tamaño:{' '}
          <strong>Tirada libre (1 carta)</strong> o, por ejemplo,{' '}
          <strong>Tirada libre (3 cartas)</strong>.
        </p>
        <h3>Cuándo aparece una lectura</h3>
        <ul>
          <li>Digital de 1, 3 o 10 cartas: cuando revelas todas.</li>
          <li>
            Tirada libre digital: al pulsar <strong>Terminar lectura</strong>.
          </li>
          <li>
            Mazo físico: al completar las posiciones y pulsar <strong>Ver interpretación</strong>;
            en la libre basta una carta para terminar.
          </li>
          <li>
            Escanear individual: al pulsar <strong>Confirmar e interpretar</strong>.
          </li>
        </ul>
        <p>
          La carta diaria de Inicio no se añade a este diario. Si abandonas un borrador antes de
          terminar, tampoco se guarda. Si no hay lecturas aparece{' '}
          <strong>Todo camino deja una huella</strong> y el acceso{' '}
          <strong>Hacer mi primera tirada</strong>.
        </p>
        <h3>Eliminar con cuidado</h3>
        <ol>
          <li>
            Para una sola lectura, pulsa su icono de papelera, cuyo nombre empieza por{' '}
            <strong>Eliminar lectura del</strong> seguido de su fecha. Para todas, pulsa{' '}
            <strong>Vaciar historial</strong>.
          </li>
          <li>
            En <strong>¿Eliminar esta lectura?</strong> o <strong>¿Vaciar tu diario?</strong>, pulsa{' '}
            <strong>Conservar</strong> para cancelar o <strong>Eliminar</strong> para confirmar. No
            se puede deshacer.
          </li>
        </ol>
        <p>
          El diario pertenece a este navegador y dispositivo. No hay inicio de sesión,
          sincronización ni función de exportación del Historial. Vaciarlo borra sus entradas; no
          equivale a borrar todas las preferencias o cachés del sitio.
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
          Abre <strong>Aprende</strong> en la cabecera. Toca el título de una lección para abrirla o
          cerrarla; la primera empieza abierta. Sus seis paradas son:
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
          vuelve a este recorrido. El enlace <strong>Créditos y atribuciones</strong>, también en el
          pie de todas las pantallas, abre las fuentes.
        </p>
        <p>
          Créditos reconoce a Chris Smith / Quarter Press y su guía oficial{' '}
          <em>Completely Traversing the Unknown</em>; a <em>Over the Garden Wall</em> de Cartoon
          Network como inspiración; a Elvi Tarot por imágenes y significados base; a la tradición
          Rider-Waite-Smith de A. E. Waite y Pamela Colman Smith; y a Samuel Pech Ek por la app. Sus
          enlaces externos se abren en una pestaña nueva.
        </p>
        <p>
          La pantalla repite el aviso de app no oficial. La firma{' '}
          <strong>Hecho por Samuel Pech Ek</strong> sigue en el pie de todo el recorrido.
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
            Abre la versión publicada con internet y deja que termine su primera carga. Se guardan
            los recursos, fuentes, datos, imágenes y el motor local. La instalación por sí sola no
            garantiza que la descarga haya terminado.
          </li>
          <li>
            Para comprobarlo, desconecta la red y vuelve a abrir la app. Verás{' '}
            <strong>Estás sin conexión. Tu guía y tus lecturas siguen aquí.</strong>
          </li>
          <li>
            Consulta una ficha y vuelve a tu Historial. Este Manual y sus ilustraciones también
            deben seguir disponibles.
          </li>
        </ol>
        <div className="manual-table-wrap">
          <table>
            <caption>Qué puedes hacer en cada caso</caption>
            <thead>
              <tr>
                <th scope="col">Función</th>
                <th scope="col">Sin conexión, tras la primera carga</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Inicio, carta diaria y Guía</th>
                <td>Sí, incluida búsqueda, filtros y fichas.</td>
              </tr>
              <tr>
                <th scope="row">Tiradas digitales y físicas</th>
                <td>
                  Sí, con interpretación de la guía y selección manual o reconocimiento local.
                </td>
              </tr>
              <tr>
                <th scope="row">Escanear con foto</th>
                <td>Sí, en el dispositivo, si el navegador admite cámara y análisis local.</td>
              </tr>
              <tr>
                <th scope="row">Historial, Aprende, Créditos y Manual</th>
                <td>
                  Sí. Los enlaces externos de Créditos necesitan conexión para abrir sus sitios.
                </td>
              </tr>
              <tr>
                <th scope="row">Interpretación por IA nueva</th>
                <td>
                  Requiere internet. Puedes leer respuestas que ya estén guardadas en tu Historial.
                </td>
              </tr>
              <tr>
                <th scope="row">Otro mazo (IA)</th>
                <td>Requiere internet para enviar la foto e identificarla.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          En desarrollo local, la caché PWA se genera al compilar la versión de producción; no está
          activa en <strong>npm run dev</strong>. Si borras los datos del sitio o el navegador
          libera su almacenamiento, necesitarás cargar de nuevo con conexión.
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
          Tu diario y preferencias viven en el dispositivo, pero las consultas de IA sí salen de él.
          No hay cuenta de usuario ni una base de datos externa de tu Historial.
        </p>
        <dl className="manual-definitions">
          <div>
            <dt>En este navegador</dt>
            <dd>
              Historial con preguntas y respuestas guardadas, preferencias, carta diaria, caché de
              interpretaciones y firmas personales del escáner local. La PWA conserva los archivos
              de la app para el uso sin conexión. Son datos distintos: borrar solo el Historial no
              elimina todas las cachés.
            </dd>
          </div>
          <div>
            <dt>Foto local o selección manual</dt>
            <dd>
              Escanear con foto procesa la imagen en el dispositivo. La selección manual no necesita
              imagen. La app no guarda la fotografía de la cámara o galería; una vista previa existe
              temporalmente mientras la usas. Las correcciones locales guardan firmas numéricas, no
              fotos.
            </dd>
          </div>
          <div>
            <dt>Otro mazo (IA)</dt>
            <dd>
              Solo este modo envía tu foto comprimida al proxy y a Gemini, después de usar la
              captura o elegir un archivo. La app y su proxy no la guardan ni la cachean. El
              procesamiento externo se realiza en Gemini; esta afirmación no describe las políticas
              de retención del proveedor.
            </dd>
          </div>
          <div>
            <dt>Interpretación por IA</dt>
            <dd>
              Al pulsar Interpretar con IA se comparten la pregunta y los datos de esa lectura
              descritos en la parada 8. No se adjuntan fotos ni el diario completo. La respuesta se
              guarda con la lectura y hay caché de consultas en cliente y servidor.
            </dd>
          </div>
          <div>
            <dt>Clave de Gemini</dt>
            <dd>
              Se configura solo en el servidor: archivo .env en local o variable del alojamiento.
              Nunca debes escribirla en el celular, en una pregunta ni en el almacenamiento del
              navegador. La app no tiene un campo para pedirte esa clave.
            </dd>
          </div>
        </dl>
        <p>
          Para eliminar una lectura o el diario usa Historial. Para borrar todos los datos locales
          usa los ajustes de almacenamiento del sitio de tu navegador; perderás también preferencias
          y recursos offline. La navegación privada o la falta de espacio pueden impedir que el
          diario se conserve.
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
            Comprueba el método. Para el arte de Tarot of the Unknown usa{' '}
            <strong>Escanear con foto</strong>; para otro mazo estándar,{' '}
            <strong>Otro mazo (IA)</strong>.
          </li>
          <li>
            Encuadra una sola carta, con el título visible, de frente, sin reflejos y con más luz.
            Usa <strong>Volver a tomar</strong> antes de analizar, o{' '}
            <strong>Ninguna es mi carta</strong> / <strong>Volver a escanear</strong> después.
          </li>
          <li>
            Si la captura automática no dispara, pulsa <strong>Capturar foto</strong>. Si no puedes
            abrir la cámara, revisa su permiso en el navegador o usa <strong>Subir foto</strong> o{' '}
            <strong>Selección manual</strong>.
          </li>
        </ol>
        <h3>La IA dice que no está disponible</h3>
        <p>
          Revisa tu conexión y el detalle del aviso: puede faltar configuración, cuota o
          disponibilidad del servicio. Como visitante no tienes que pegar ninguna clave. Sigue con
          la interpretación de la guía. En Otro mazo (IA), usa <strong>Elegir manualmente</strong> o{' '}
          <strong>Usar foto local</strong>. Quien administra el servidor puede revisar la
          configuración y la cuota de Gemini.
        </p>
        <h3>Mi lectura no apareció en Historial</h3>
        <p>
          ¿Revelaste todas las cartas digitales? ¿Pulsaste <strong>Terminar lectura</strong> en la
          libre o <strong>Ver interpretación</strong> en la física? En Escanear debes{' '}
          <strong>Confirmar e interpretar</strong>. La carta diaria de Inicio no se guarda allí.
          Abre el mismo navegador y dispositivo: otro no comparte el diario. Si apareció un aviso de
          que no se pudo guardar, revisa espacio y permisos de almacenamiento antes de cerrar la
          lectura.
        </p>
        <h3>La carta del día no cambió</h3>
        <p>
          Comprueba la fecha y zona horaria del teléfono. La carta sigue la fecha local, no una hora
          UTC. Vuelve a Inicio y enfoca la app después de medianoche; si estuvo suspendida, dale un
          momento para comprobarlo. Recargar no vuelve a sortear la carta del mismo día.
        </p>
        <h3>La app no se instala</h3>
        <p>
          Usa el sitio HTTPS en un navegador compatible y su menú de instalación o pantalla de
          inicio. La disponibilidad y el nombre de esa opción dependen del navegador. Si abriste un
          enlace dentro de otra app, prueba el navegador del sistema. No necesitas instalarla para
          usar la web.
        </p>
        <h3>Una carta ya está en la tirada</h3>
        <p>
          <strong>Ya en la tirada</strong> significa que está asignada a otra posición. Tócala para
          ver cuál. Escanea o elige otra carta, o quítala de su ranura original si corresponde.
          Puedes volver a asignarla al reescanear su propia ranura. En Tirada libre solo se puede
          quitar la última.
        </p>
        <h3>La galería funciona, pero la cámara sigue fallando</h3>
        <p>
          Vuelve a abrir la app publicada con conexión para recibir la versión actual y repite con
          una sola carta. No borres los datos del sitio como primer intento: eso puede borrar tu
          diario. Si persiste, usa la galería o selección manual y anota el navegador y el mensaje
          que aparece.
        </p>
        <h3>Quiero una copia de este manual</h3>
        <p>
          Pulsa <strong>Imprimir / Guardar PDF</strong> al inicio del recorrido, o usa la opción de
          imprimir del navegador. Elige guardar como PDF si está disponible. La versión impresa
          conserva el contenido y las cartas, y oculta los controles de navegación.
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
              Las 22 cartas mayores, del Loco al Mundo. En este mazo están encarnadas por personajes
              de Over the Garden Wall.
            </dd>
          </div>
          <div>
            <dt>Arcanos Menores</dt>
            <dd>
              Las otras 56 cartas: cuatro palos de catorce cartas, del As al Diez y las figuras
              Paje, Caballero, Reina y Rey.
            </dd>
          </div>
          <div>
            <dt>Palos</dt>
            <dd>
              Bastos: fuego y acción. Copas: agua y emoción. Hachas: aire y claridad mental, en
              lugar de las Espadas clásicas. Oros: tierra y práctica material.
            </dd>
          </div>
          <div>
            <dt>Al derecho e invertida</dt>
            <dd>
              La orientación de la carta. Invertida se ve girada 180°. Consulta el texto específico
              de esa carta; no implica por sí sola una sentencia negativa.
            </dd>
          </div>
          <div>
            <dt>Tirada</dt>
            <dd>
              Una disposición de cartas para explorar un tema, con posiciones definidas o en una
              secuencia libre.
            </dd>
          </div>
          <div>
            <dt>Posición</dt>
            <dd>
              El lugar y la función de una carta en una tirada, como 1. Pasado. En la libre, Carta 1
              y Carta 2 indican el orden del relato, sin una función fija de pasado o futuro.
            </dd>
          </div>
          <div>
            <dt>Enfoque</dt>
            <dd>
              La mirada con la que lees las cartas: Clásica, Sombra, Consejo o Lectura libre. No
              cambia las cartas ni sus posiciones.
            </dd>
          </div>
          <div>
            <dt>Candidata y equivalente</dt>
            <dd>
              Una candidata local es una sugerencia por parecido visual. Una equivalente de Otro
              mazo (IA) es la carta estándar reconocida, mostrada con el arte de Tarot of the
              Unknown. En ambos casos tú confirmas.
            </dd>
          </div>
        </dl>
        <p>
          Por ahora, basta con un siguiente paso. Puedes volver a <Link to="/">Inicio</Link>,
          explorar <Link to="/guia">Guía</Link> o preparar una pregunta en{' '}
          <Link to="/tiradas">Tiradas</Link>.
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
            14 paradas · A tu ritmo · Disponible sin conexión tras la primera carga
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
