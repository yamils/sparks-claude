# Documento de diseño

## Pilares

1. **Aprender haciendo**: la física nunca se explica antes de jugar. Primero el chico prueba y falla; la explicación aparece al ganar, cuando ya lo vivió.
2. **Equivocarse no es perder**: no hay vidas, tiempo límite ni castigo. "Parar" vuelve todo a su lugar. Si la máquina se queda quieta, Chispa dice "Todavía no… ¡ajustá la máquina y probá otra vez!".
3. **Física honesta**: los conceptos que enseñamos deben ser verdad en el juego (ver los tests en `tests/sim.test.ts`). Las pesadas y las livianas caen igual, el viento mueve más a lo liviano, el imán solo atrae al acero, el balancín lanza hacia el lado de la bola pesada.
4. **Generoso con dedos chicos**: zonas táctiles de al menos 36 px, grilla de 10 px y soluciones que toleran errores de colocación.
5. **Para jugar en familia**: la sección "Probalo en casa" lleva el juego a la mesa de la cocina.

## Bucle de juego

Mirar el nivel → leer el objetivo → arrastrar piezas → girar y estirar → **¡Arrancar!** → observar (cámara lenta y rastro) → ajustar → ganar → leer "¿Qué pasó acá?" → siguiente nivel.

## Piezas (17)

| Categoría | Piezas |
|---|---|
| Objetos | Pelota de goma, bola de acero (magnética, pesada), globo de helio, caja de madera, dominó |
| Estructuras | Tabla/rampa (largo y ángulo ajustables), pared de ladrillos |
| Máquinas | Trampolín, balancín (palanca), cinta transportadora, ventilador, imán, cactus (revienta globos), botón (enciende aparatos apagados) |
| Metas | Canasta, lámpara, chispa (estrella extra) |

Cada pieza tiene un dato de física que se muestra al tocarla en la caja de herramientas.

## Objetivos posibles

Meter un objeto en la canasta, reventar todos los globos, encender la lámpara o tirar todos los dominós. Se pueden combinar.

## Ajustes de física (y por qué)

Matter.js es un motor sólido pero tiene tres comportamientos que contradicen la física real. Los corregimos en `src/core/simulation.ts`:

- **Rodar**: los círculos son polígonos y al rodar pierden 3/4 de la aceleración. Las pelotas van casi sin fricción en el solver y el giro visible se calcula aparte.
- **Dominós**: el apilado rígido "come" la energía y la cadena se frena. Un dominó que ya pasó los 10° recibe un torque que lo ayuda a terminar de caer, como pasaría con uno real.
- **Trampolín**: se aplica después del solver para que el resorte devuelva la energía del golpe (×1,2).

## Personaje

**Chispa**: un robotito inventor naranja con antena de rayo. Es original y está dibujado en SVG (`src/render/art.ts`). Habla en el tono de un amigo grande y curioso, nunca de un maestro.

## Accesibilidad (hecho y pendiente)

Hecho: textos grandes, alto contraste, botones con `aria-label`, teclado (espacio = arrancar, R = girar, flechas = mover, Supr = sacar) y `prefers-reduced-motion`.
Pendiente: narración por voz de los textos (para lectores que recién empiezan), modo daltónico y escala de UI configurable.

## Experiencia de usuario (v2)

Decisiones de diseño para chicos (se disfruta más desde los 7 años), sin aburrir a los adultos:

- **Predecir → Observar → Explicar.** La ficha previa activa la idea y pide una predicción (sin dar la respuesta). Después se juega. La explicación ampliada llega al ganar, cuando la experiencia ya existe. Las fichas están en `src/levels/briefs.ts`.
- **Mostrar antes que contar.** La portada tiene una máquina en vivo. Al empezar cada nivel se resaltan el objeto y la meta. Los menús muestran miniaturas reales de cada nivel.
- **Pistas que hacen pensar (`src/levels/clues.ts`).** Con la lamparita se le pide una pista a Chispa: hasta 3 por nivel, de lo general a lo concreto (👀 *Mirá*: qué observar; 🤔 *Pensá*: la idea física; 🔧 *Probá*: qué tipo de pieza o dónde está el problema). Nunca dicen la solución. Chispa no las ofrece antes del 7.º intento: el jugador decide cuándo pedirlas (autonomía).
- **Ayuda escalonada por intentos.** Desde el 7.º intento Chispa ofrece sus pistas; recién desde el 10.º muestra sola una pieza fantasma con la pista explícita, para que nadie quede trabado para siempre.
- **Piezas fáciles de agarrar.** El área para tocar una pieza tiene unos 30 px de pantalla alrededor, sin importar el zoom del tablero, y las piezas que el jugador puede mover tienen prioridad.
- **El tutorial se puede saltear** (con confirmación) y volver a jugar desde el mapa.
- **Personalización con nombre** y frases con variantes, para que la mascota no se repita.
- **Modo rápido para adultos**: todo desbloqueado, sin fichas automáticas (siguen en 📘) y menos texto.
- **Curva en serrucho**: cada mundo introduce una mecánica en un nivel fácil y la combina hasta un pico. Los tests verifican que el pico nunca baja y que el mundo de desafíos es el más difícil.
- **Reconocer el esfuerzo**: los mensajes de victoria celebran distinto el primer intento y la persistencia ("¡No te rendiste!").
- **Privacidad**: el nombre se guarda solo en el dispositivo y no se pide edad ni ningún otro dato.

## Qué tomamos del género (investigación)

El género nació con *The Incredible Machine* (Jeff Tunnell Productions / Sierra, 1993) y siguió con TIM 2, Contraptions, Crazy Machines y Contraption Maker. Las constantes que tomamos son **mecánicas genéricas**; nada de personajes, arte, objetos característicos ni niveles de esos juegos:

| Idea del género | Cómo la reinterpretamos |
|---|---|
| Piezas conectadas: cuerdas, poleas, tijeras | Cuerda con clavo (péndulos), polea (máquina de Atwood, contrapesos), tijera que corta lo que la toca |
| Gravedad y presión del aire por nivel | Gravedad de la Luna y de Júpiter, y aire normal, vacío o espeso: en el vacío la pluma cae como el acero, el globo no flota y el ventilador no sirve |
| Objetos con fuerza propia | Cohete (tercera ley de Newton) que se enciende solo o con un botón |
| Modo libre que también es editor, e intercambio de niveles | Taller libre, editor y códigos `CHISPA1:` para compartir |
| Muchas soluciones posibles | Medalla 🏅 por la solución más económica, inspirada en el presupuesto de los juegos de construcción |
| Críticas a las secuelas: contenido reciclado | Cada mundo introduce una mecánica nueva; ningún nivel repite el esquema de otro |

Fuera del alcance por ahora: engranajes y correas, agua, fuego y explosivos, construcción colaborativa en tiempo real.

## Cuaderno de inventos y gamificación (v4)

La pantalla de victoria quedó corta: estrellas, una línea con lo aprendido y lo que se desbloqueó. Las lecturas largas pasaron al **Cuaderno de inventos**, así no cortan el ritmo del juego.

- **Álbum de experimentos**: cada nivel ganado revela su tarjeta, con la explicación, el "¿Sabías que…?" y el experimento para casa. La familia marca *¡Lo probamos en casa!* y suma puntos. Eso conecta el juego con el mundo real.
- **Logros (`src/achievements.ts`)** de cinco tipos: progreso (estrellas, mundos, 3 estrellas, soluciones elegantes), habilidad (primer intento), esfuerzo (*¡No me rindo!*), familia (experimentos en casa) y creatividad (crear, compartir y jugar niveles ajenos). A eso se suman **logros secretos** que se descubren experimentando: gravedad lunar, vacío, 3 globos en una corrida, 5 rebotes, 20 dominós.
- **Rango de inventor**: puntos por estrellas, logros, soluciones elegantes y experimentos en casa, en 6 rangos.
- **Tienda de estrellas (`src/shop.ts`)**: las estrellas de los niveles se acumulan en una billetera y cada logro suma más (bronce 3, plata 6, oro 10, especial 8). Se cambian por colores y accesorios para Chispa y por variantes de las piezas (pelota de fútbol, cofre del tesoro, tabla arcoíris…). Las variantes solo cambian el dibujo, nunca la física, así que no se compra ventaja. Algunos artículos aparecen solo después de un logro (el casco espacial, la corona). La economía está calculada para que quien completa todo pueda tener todo, pero solo con los niveles no alcanza: los logros también cuentan. Para esta edad, expresarse es una recompensa más fuerte que los puntos.
- **Velocidad de reproducción**: 🐢 ×0,3, ×1, ×1,5 y ×2. Solo cambia la velocidad con la que se mira; la simulación es la misma.
- **Sonido**: la música y la voz se pausan al salir de la app (otra pestaña, otra ventana u otra aplicación) y vuelven al regresar.
- **Señales de novedad**: punto rojo en la portada y etiqueta *¡NUEVO!* en el cuaderno, con un aviso en el momento en que se desbloquea un logro.

Decisiones éticas, pensando en chicos: sin rachas diarias, sin temporizadores, sin perder lo ganado, sin rankings contra otros chicos y sin nada pago. Los logros premian tanto la perseverancia y la curiosidad como la habilidad.

## Pantallas y controles (v5)

- **Nada se desplaza**: los paneles y las ventanas se ajustan solos al alto disponible (`src/ui/fit.ts`), y las listas largas se paginan con botones ◀ ▶, que también se pueden deslizar. En el celular vertical, el juego pide girar la pantalla. Una auditoría automática recorre 17 pantallas en 6 tamaños, de celular chico a tablet.
- **Dos formas de mover piezas** (en Ajustes, "Mover piezas"):
  - *Menú flotante*: botones para girar, estirar, dar vuelta, encender y sacar.
  - *Gestos con 2 dedos*: un dedo mueve; con dos se gira (respetando los pasos de cada pieza) y se pellizca para cambiar el largo. Los dedos pueden apoyarse alrededor de la pieza. El menú aparece solo para lo que un gesto no resuelve: dar vuelta y encender/apagar. En la compu, la ruedita gira la pieza y Shift+ruedita cambia el largo.
  - En los dos modos, arrastrar una pieza a la caja de herramientas la saca.

## Mundos 8 a 10: el Gran Reloj

Después del Laboratorio sigue una segunda historia: el reloj de la torre del pueblo está parado y el Abuelo Yamil vuelve a casa cuando suene de nuevo. Cada mundo da una pieza: el Cristal Cantor (la Mina de Cristal, inventos largos en cadena), la Lente Estelar (el Observatorio: luz, polos, vacío y otras gravedades) y la Campana del Tiempo (la Torre del Reloj: todo junto). Cada nivel está en su propio archivo (`src/levels/world8.ts`, `world9.ts`, `world10.ts`).

La dificultad sube sostenidamente y lo controlan los tests: desde el mundo 7, cada mundo tiene en promedio más dificultad y más complejidad (piezas a colocar + objetivos) que el anterior. Todos los niveles siguen cumpliendo las reglas de siempre: no se ganan sin el jugador, tienen solución verificada y perdonan errores de ±10 px.

## Mecánicas al estilo de los clásicos del género

- **Conexiones que arma el jugador** (`src/core/links.ts`): correas entre piezas que giran (mantienen el sentido; los engranajes lo invierten; la rueda chica hace girar más rápido a la grande al revés), cuerdas atadas entre objetos o a estructuras, con o sin rueda/polea, y cables.
- **Electricidad visible**: batería, generador (solo da corriente mientras gira), molino (gira con el viento de un ventilador), panel solar, interruptor (se cierra con un golpe). Un aparato con cable solo funciona si le llega corriente; sin cable se comporta como antes. No hay energía gratis: un motor no puede alimentar el generador que lo mueve.
- **Personajes propios** (`src/core/creatures.ts`), con reglas simples y deterministas: Tornillo (perrito que va a su hueso si lo ve), Rulo (hámster que corre en su rueda cuando lo despierta un ruido, un golpe o una linterna) y Pipa (pájaro que vuela a una lámpara prendida y se asusta con el viento).
- **Objetivos nuevos**: campana, balde, planta, cañón de confeti, zona ⭐, bolos y hacer feliz a cada personaje.
- **Pelota ajustable** en el Taller libre: peso y rebote en pasos grandes, para experimentar cambiando una sola variable.
- **«¡Arreglá el invento!»**: cada mundo tiene niveles 6 a 8 con las mecánicas nuevas; al menos uno por mundo es una máquina casi completa a la que le falta una pieza clave. Un mundo que ya se visitó nunca se vuelve a cerrar al sumar niveles.

## Dificultad medida y reinicio después de cambios grandes

- **Dificultad medida, no a ojo.** Cada nivel se mide sin pantalla: cuántas piezas hay que poner, cuántos objetivos, cuántos señuelos, cuánto perdona correr una pieza 10, 20 o 30 px o girarla 15°, y qué tan fácil es dar con la solución probando lugares al azar. Con ese puntaje se fijan los engranajes de dificultad y el orden de cada mundo (`ORDER_WN` en `src/levels/plus/wN.ts`).
- **Curva pareja.** Los tests exigen que dentro de cada mundo la dificultad nunca baje más de un engranaje de un nivel al siguiente, que la segunda mitad sea más difícil que la primera, que el pico de cada mundo no baje y que los mundos expertos sigan subiendo.
- **Niveles originales renovados.** Varios de los cinco niveles originales de cada mundo ahora usan las mecánicas nuevas (campanas, zonas, cables, Tornillo, Pipa, cuerdas), manteniendo su idea física.
- **Reinicio ofrecido.** Cuando una versión cambia niveles existentes, se sube `CONTENT_VERSION` en `src/storage.ts`. A cada jugador con progreso se le ofrece una sola vez empezar de nuevo; conserva su nombre, sus ajustes y lo que compró en la tienda (las estrellas gastadas se perdonan). También se puede hacer desde Ajustes → Juego.

## Arte con la identidad aprobada

La guía completa está en `docs/ESTILO.md` (resumen del manual de identidad en Canva). Todo el arte sigue dibujado con código, sin archivos de imagen: pesa poco, se ve nítido en cualquier pantalla y funciona sin conexión.
- `src/render/art.ts`: las piezas (luz desde arriba a la izquierda, un brillo y una sombra sólida por pieza, texturas de material).
- `src/render/characters.ts`: Chispa (SVG para la interfaz, con 5 expresiones y 10 accesorios) y Tornillo, Rulo y Pipa.
- `src/render/backgrounds.ts`: los fondos de los 10 mundos, el piso y el marco del tablero, dibujados una sola vez por tamaño.
- Tipografías Baloo 2 (títulos y botones) y Nunito (textos), empaquetadas con el juego (licencia SIL OFL) y guardadas para uso sin conexión.

## Zoom y desplazamiento del tablero
Pellizcar con dos dedos en un lugar vacío acerca o aleja (en modo 🤏🏻, dos dedos sobre una pieza la siguen moviendo y girando); con zoom, un dedo en lugar vacío desplaza la vista. Botones ＋, － y «Restablecer vista» abajo a la izquierda del tablero (teclas + − 0; Ctrl/⌘ + rueda o pellizco del trackpad). Funciona también mientras corre el invento. La vista vuelve a 1× en cada nivel. Lógica pura en `src/render/view.ts`.

## Mejoras de experiencia en la pantalla de juego
- **Celulares (pantallas bajas):** la caja de piezas pasa a una columna a la izquierda y los controles a una columna a la derecha; el tablero queda unas 2 veces más grande.
- **Deshacer y rehacer** (↶ ↷, Ctrl/⌘+Z) para todo lo que se arma; historial de 50 pasos (`src/core/history.ts`).
- **Caja de piezas:** un degradé y una flechita avisan que hay más piezas; tocándola se pasa de página.
- **Mini tutorial** la primera vez que aparece una correa, cuerda o cable: una mano fantasma muestra cómo conectarla.
- **Ángulo y largo** visibles mientras se gira o estira una pieza.
- **Vibración** corta en Android al agarrar, soltar, conectar, equivocarse y ganar (se apaga en Ajustes).
- **Mantener apretada** una pieza de la caja muestra su ficha (nombre, dibujo grande, dato curioso y cuántas quedan); queda abierta hasta el próximo toque.
- **Instalar en la tablet** y **Pantalla completa** desde la portada (`src/ui/device.ts`).

## Para familias y aulas
- **Contanos algo** (⚙️, detrás de la pregunta para adultos): abre un mail a la dirección de contacto de la política de privacidad. El mail ya trae la versión, el tipo de equipo, el idioma, el perfil, el progreso, el nivel siguiente y cómo le fueron los mundos. El juego no envía nada solo. La dirección se toma de `public/privacidad.html` al compilar (`__CONTACT__` en `vite.config.ts`): está en un solo lugar.
- **¿Te gustó este mundo?** Al terminar un mundo, después de su escena de cierre, aparecen 😀 😐 ☹️ (o «Saltar»), una sola vez. Queda en el dispositivo, se ve en «Lo que aprendió» y va en el mail de «Contanos algo».
- **Modo aula** (Ajustes › Juego): 2, 3, 4 o 6 grupos.
  - Botones y letras más grandes para el proyector.
  - Sin recordatorios de pausa: el tiempo lo maneja el docente.
  - Turnos: la ficha del nivel dice «Le toca al grupo N», y cuando ese grupo lo resuelve le toca al siguiente.
  - Con esto, «Botones grandes» en pantallas bajas agranda la altura y no el ancho de las columnas, para que nada se encime.
- **¿Guardamos una copia del avance?** Si hay al menos 20 estrellas en el dispositivo y no se guardó una copia en el último mes, un recordatorio para adultos en la portada, como mucho cada dos semanas. No aparece si Google Play Juegos ya guarda una copia. «Guardar una copia» pide la pregunta para adultos y abre la copia de seguridad.
- En la portada, como mucho un aviso por vez y en este orden: empezar de cero tras un cambio grande, novedades, recordatorio de copia.

## Novedades después de cada actualización
- Después de una actualización con novedades, Chispa las cuenta una sola vez en la portada: «¡Novedades en el taller!». Muestra hasta 3, cada una con su botón «Probalo», que lleva directo: la historia, un viaje a la Luna, el Taller libre o el modo ingeniero.
- No aparece la primera vez que alguien juega (todo es nuevo), ni en medio de un nivel, ni a quien llega por un desafío compartido, ni junto con la oferta de empezar de cero.
- Cada perfil ve lo suyo: el modo ingeniero se lo cuenta solo a los adultos.
- Se vuelve a ver en Ajustes › Juego › Novedades.
- Los datos están en `src/news.json`, de donde sale también el texto de «Novedades» de la ficha de Google Play. Pruebas: «what's new» en `e2e/fit.spec.ts`.

## La historia cambia de imagen con la narración
Cada escena de la historia ya no tiene una sola ilustración: la imagen cambia cuando la narración lo pide (`LINE_ART` en `src/storyArt.ts`). Cambia con un fundido corto, y las imágenes siguientes se cargan de antemano para que el cambio sea instantáneo.
- **Prólogo:** la carta, el Abuelo que sale de viaje, la plaza a oscuras con el Gran Invento sin terminar, Chispa que invita al aprendiz y el patio.
- **Al terminar cada mundo:** primero Chispa encuentra la pieza (la Rueda en la canasta, el Resorte en el aire, la Hélice, el Engranaje, la Cuerda Dorada con la polea, el Cristal Cantor, la Lente Estelar). Cuando llega la pista, se ve el mundo siguiente como adelanto.
- **Giros de la historia:** el Gran Invento armado pero apagado, la postal del Abuelo con la llave, el plano del reloj, el reloj parado en las tres, el reloj de sol, el reloj que vuelve a sonar.
- 16 ilustraciones nuevas, hechas en Canva con las anteriores como referencia para que Chispa, el Abuelo y cada lugar se vean iguales. Están en el tablero privado «El Taller de Yamil · Arte del juego». Pruebas: `tests/storyArt.test.ts`.

## Dos dedos sobre la pieza y piezas en rojo
- **Dos dedos sobre la pieza elegida**: en cualquiera de los dos modos de control, con la pieza ya elegida (o con los dos dedos sobre ella), los dos dedos la mueven, la giran y, si se puede estirar, cambian su largo. Dos dedos en otro lugar acercan o alejan el tablero, como siempre. La primera vez que alguien suelta una pieza en una pantalla táctil, Chispa cuenta el truco una sola vez.
- **Piezas en rojo**: una pieza que se suelta, se agranda o se gira encima de otra queda donde la dejaron, en rojo. Lo mismo si queda afuera del tablero. Mientras haya alguna roja, «¡Arrancar!» se ve apagado. Si igual lo tocan, la máquina no arranca, las piezas rojas laten y Chispa explica arriba del tablero qué hacer, sin tapar la pieza. Si la pieza se suelta fuera del tablero, vuelve a su lugar. Pruebas: `e2e/touch.spec.ts`.

## Pantalla principal (portada)
- **Una sola acción protagonista:** la tarjeta «Continuar» muestra la miniatura del próximo nivel, su mundo y sus estrellas; debajo, cuatro mosaicos (Mundos, Cuaderno, Taller libre, Tienda).
- **El invento del fondo a la vista** y tocable: un toque lo hace arrancar (no afecta el progreso).
- **Chispa anfitrión:** grande, saluda, reacciona al tocarlo y dice una frase según cómo viene el chico (cuánto falta para la próxima pieza, novedades del Cuaderno, algo que ya se puede comprar, un experimento para casa).
- **Progreso a la vista:** piezas del Gran Invento y del Gran Reloj, estrellas y rango.
- **Menú ⚙️** con Ajustes, Pantalla completa, Instalar, Copia de seguridad y Para familias.
- **Control para adultos** (`src/ui/gate.ts`): una multiplicación solo donde algo sale de la app (lo que pide Google para apps de familias): links externos, compartir o guardar la postal y la copia de seguridad. Para familias, Borrar progreso, borrar jugador, las pausas y el límite diario ya no lo piden (se confía en quien usa la app; borrar sigue pidiendo confirmación).
- **Copia de seguridad** (`src/ui/backup.ts`): archivo, envío o código de texto; recuperar sumando o reemplazando jugadores. Nada sale del dispositivo salvo que la familia lo elija.
- **Música por mundo** (`src/music.ts`): una pieza generativa distinta para la portada y cada uno de los 10 mundos.
- **Control automático de pantallas** antes de cada publicación (`e2e/`, ver `PUBLICAR.md`).

## Primera descarga liviana (división del código)
La portada ya no espera a todo el juego: el primer archivo pesa **≈48 KB comprimido** (antes ≈252 KB). Los niveles (lo más pesado: textos, fichas y soluciones), el tablero (`game.ts`), el motor de física y el dibujo del tablero, el Cuaderno, la historia, los Ajustes/Para familias, el editor y la copia de seguridad se bajan solos cuando hacen falta (`src/ui/lazy.ts`, `src/levels/load.ts`); la portada usa `src/levels/meta.gen.ts` (id, mundo y título de cada nivel, generado con `npx vite-node scripts/gen-level-meta.ts`; un test avisa si quedó desactualizado). Mientras la portada se muestra, los niveles y la máquina del fondo llegan en segundo plano. Si algo tarda, aparece un cartelito «Cargando…». El service worker guarda **todas** las partes al instalarse, leyendo `precache.json`, que arma el build (`vite.config.ts`), así que el juego entero anda sin internet. Si una actualización reemplazó archivos mientras la app estaba abierta, la página se recarga una vez sola.

## Ahorro de batería (tablets lentas)
Ajustes → Juego → «Ahorro de batería: Automático / Sí / No» (se guarda en la partida, por defecto Automático). En Automático se activa al toque si el navegador avisa pocos núcleos (≤ 4) y poca memoria (≤ 2 GB); si no, se miden ~2 s de cuadros de la máquina de la portada o del primer nivel y, si el cuadro típico pasa de 25 ms (menos de ~40 fps), se activa y queda recordado en ese dispositivo. Solo cambia el dibujo: resolución del lienzo hasta 1,25× (en vez de 2×), menos partículas, sin líneas de velocidad ni brillos difusos (lámpara, chispas, lupa, rayos). La física es la misma: los inventos funcionan exactamente igual. En una corrida de 10-8 a 1280×800 (pantalla 2×): 37–42 fps → 57–60 fps; con el procesador 4 veces más lento: 8–10 → 15–17 fps.

## Medalla «¡Otra forma!»
Si un nivel se gana con una solución claramente distinta de la de referencia (otras clases de piezas, o al menos la mitad de las piezas de referencia sin una igual a menos de 120 px y 40°; `src/core/creative.ts`, con tests), se gana la medalla 💡: aparece en la ventana de victoria («¡Encontraste otra forma! Los inventores de verdad hacen eso.»), en la tarjeta del nivel y en el conteo del Cuaderno. Logros: 1, 5 y 15 soluciones creativas (bronce, plata, oro); el de 5 habilita la «Lamparita de idea» para Chispa en la tienda. La economía sigue cerrando: quien completa todo puede comprar todo.

## Repetición en cámara lenta
En la ventana de victoria, «🐢 Cámara lenta» repite la corrida ganadora a 0,3× con los rastros prendidos; opcionalmente la cámara acompaña (con zoom suave) a la pieza que más se movió en esa corrida (se desactiva con «menos movimiento»). Se puede mirar o grabar como video para compartirlo: igual que «Grabar», el video vive solo en memoria y se borra al cerrar, salvo que la familia toque Guardar o Compartir. La ventana de victoria espera a que termine la repetición.

## Desafíos extra (rejugabilidad)

Al ganar un nivel se abren de 1 a 3 **desafíos extra** del mismo invento, sin tocar la física: *Sin <pieza>* (la pieza sale de la caja), *Con N piezas o menos* (menos que la solución de Chispa), *Juntá todas las chispas*, *En la Luna / en Júpiter / de vuelta en la Tierra* (otra gravedad) y *Más rápido* (ganar antes de T segundos). La regla vive en `src/core/challenge.ts` y se revisa al ganar; cada desafío de `src/levels/challenges.ts` trae una solución de referencia que `tests/challenges.test.ts` corre sin pantalla, y el test también comprueba que la solución original del nivel no alcanza (salvo un viaje de gravedad cuando es el único desafío del nivel). Las soluciones se buscaron con `scripts/challenge-search.ts`. Los desafíos superados se guardan por nivel (🎯 en la tarjeta), suman puntos de inventor y dan los logros 🎯 5, 🏹 25 y 🥇 60.

## La postal del invento
En la ventana de victoria, «🖼️ Postal» arma en el dispositivo una imagen de 1200×800 (`src/ui/postcard.ts`): el tablero tal como quedó al final de la corrida ganadora, con los caminos que hicieron las piezas en movimiento (los mismos datos de `PathRecorder` en `src/core/learn.ts`, dibujados como líneas punteadas de colores), un marco con los colores del mundo, el nivel, «Inventado por …», las estrellas, las medallas (🏅 elegante, 💡 otra forma, 🎯 desafíos extra, 🧩 piezas usadas), la fecha y Chispa (su SVG dibujado como imagen). Se ve una vista previa con «Guardar» y «Compartir» (en Android, la hoja para compartir; en la app, `shareImageNative` de `src/native.ts`). Igual que el video, la imagen vive solo en memoria y se libera al cerrar. Para que la ventana de victoria siga entrando en un celular, «Ver de nuevo», «Cámara lenta» y «Grabar» pasaron a «Más ▾» (una hoja con botones grandes); quedan a la vista Niveles, Postal, Más y Siguiente.

## Comparar entre hermanos (opcional, solo en este dispositivo)
En Para familias › Privacidad, un adulto puede activar «Comparar entre hermanos en este dispositivo» (apagado por defecto; se guarda en `chispa.device.v1`, no en la partida de un chico). Con eso prendido y más de un jugador, la ventana de victoria y la tarjeta del nivel muestran una sola línea amable (`src/siblings.ts`): «Benicio lo resolvió con 3 piezas · Vos con 2 🏅», «…¡igual que vos!», «…¡comparen sus inventos!» o «Clara también lo ganó: ¡pregúntenle cómo lo hizo!». Nunca hay tabla ni ranking, no se dice nada de quien todavía no lo ganó y solo se leen las partidas guardadas en el mismo dispositivo. Para eso cada partida guarda la menor cantidad de piezas con la que ganó cada nivel (`parts`, con migración y limpieza en las copias de seguridad).

## «🧪 Probá la pieza nueva» (patio de juegos antes de una mecánica)
Antes del primer nivel (en el orden de la campaña) que trae una de 14 piezas nuevas (resorte, cinta, cables y batería, molino y generador, Pipa, cañón y cuerda, engranajes, tijeras, polea, cohete, Rulo, panel solar, canilla y caño, lupa), la ficha del nivel ofrece «Antes, probá la pieza nueva» la primera vez que se abre (queda anotado en `seen`). Abre un Taller libre chiquito con unas pocas piezas ya armadas para que la nueva haga lo suyo al tocar ¡Arrancar!, una frase de Chispa, la caja con esas piezas sin límite, sin objetivo ni estrellas, y un botón grande «¡Listo, al desafío!» que lleva al nivel. Los armados son datos (`src/levels/playgrounds.ts`) y `tests/playgrounds.test.ts` verifica que cada uno sea válido, que su nivel sea de verdad el primero con esa pieza y que, corriendo sin pantalla, la pieza haga algo visible (se prende la lámpara, se mueve la caja, revienta el globo…).
