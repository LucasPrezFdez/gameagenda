# Registro de cambios

Cambios de GameAgenda por versión. Cada hito cierra una versión SemVer 0.x (§12.6 de `prototipe.md`). Las fechas van en formato dd-mm-aaaa.

## [Sin publicar]

### Añadido

#### Para el usuario

- **Política de privacidad, versión 7** (29-11-2026; en producción desde el 29-11-2026; DECISIONES §10.61): con Steam vinculado, de qué juegos se miran los logros en la actualización diaria. El registro de actividades, también en la 7.
- **Cuentas con email y contraseña** (26-11-2026; ADR-014, DECISIONES §10.58): en Ajustes › Cuenta y sincronización, «Crear cuenta» e «Iniciar sesión», como en cualquier web, para tener tus juegos en el móvil y en el PC. Es opcional: la app funciona igual sin cuenta, y siguen valiendo los códigos y las llaves de acceso. Tu contraseña nunca sale de tu dispositivo, y del email solo guardamos una huella. No enviamos correos: si olvidas la contraseña, entras con una llave o con tu código de recuperación y la cambias. Con sesión, cambias la contraseña o el email, o los quitas; «Desemparejar este dispositivo» pasa a ser «Cerrar sesión».
- **«Cuenta» en la barra lateral** (26-11-2026; en producción desde el 26-11-2026; ADR-014): en el PC, entre Catálogo y Ajustes, lleva a Ajustes › Cuenta y sincronización. En el móvil, en «Más opciones».
- **Steam vinculado, que se pone al día solo** (26-11-2026; ADR-014): al importar desde Steam con la sincronización activa, «Vincular a mi cuenta y actualizar sola cada día». Una vez al día, al abrir la app, entran solos los juegos nuevos y los platinados de tu biblioteca, con «Deshacer» en el aviso. En Ajustes › Cuenta y sincronización › Steam: «Actualizar sola» (en cada dispositivo), «Actualizar ahora» y «Desvincular Steam».
- **Lo que quitas de tu lista ya no vuelve al importar desde Steam** (26-11-2026; ADR-014): el resumen dice cuántos se han quedado fuera. Para volver a tenerlo, apúntalo a mano.
- **Política de privacidad, versión 6** (26-11-2026): cuenta la cuenta con email y contraseña (qué huellas se guardan y cuánto, y el freno de los intentos) y Steam vinculado (el número de tu cuenta de Steam, hasta desvincularla). El registro de actividades, también en la 6, con las actividades 8 y 9.
- **Un estado nuevo, Software, y la importación de Steam lo rellena** (21-11-2026; en producción desde el 21-11-2026; DECISIONES §10.57): para lo que no es un juego, como Wallpaper Engine. Al importar desde Steam, lo que la tienda da como programa entra ahí, y lo que ya tenías en otro estado también pasa ahí (se ve en el resumen y se deshace con «Deshacer»). Tiene su vista, en la etapa «Otros» de la barra, su atajo (8) y su icono (una ventana de programa, en verde lima).
- **Las pestañas de vista del móvil, con los estados primero** (21-11-2026; en producción desde el 21-11-2026; DECISIONES §10.56): Pendientes, después los estados y, al final, Próximos y Todos. Y la tira se desplaza sola hasta la vista que tengas abierta, aunque sea de las del final (en producción desde el 21-11-2026).
- **Política de privacidad, versión 5** (21-11-2026; en producción desde el 21-11-2026): cuenta que, al importar desde Steam, preguntamos a la tienda de Steam qué apps son programas, solo con sus números. El registro de actividades, también en la 5.
- **Las vistas de la barra lateral, por etapas** (21-11-2026; en producción desde el 21-11-2026; DECISIONES §10.56): primero Pendientes, Próximos y Todos; después «Ahora» (Jugando y Multijugador), «Por jugar» (Quiero jugar, En pausa y Sin empezar) y «Terminados» (Completado y Abandonado). Las vistas sin juegos no salen, salvo la que tengas abierta. Las pestañas del móvil siguen el mismo orden.
- **Un estado nuevo, Multijugador** (21-11-2026; en producción desde el 21-11-2026; DECISIONES §10.55): para los juegos sin final que se juegan a ratos, como Counter-Strike 2, Overwatch, PEAK o Golf It. No sale en Pendientes, porque no se acaba. En Todos va detrás de En pausa, y tiene su vista, su atajo (7) y su icono (tres personas, en magenta).
- **Mi lista, en cuadrícula, y la app a todo el ancho** (21-11-2026; en producción desde el 21-11-2026; DECISIONES §10.53):
  - un conmutador Lista / Cuadrícula en la cabecera de Mi lista enseña los juegos como portadas grandes, por secciones, con la prioridad, las marcas, el estado y «…» en cada una. Se recuerda aparte del Catálogo, y las flechas van en las cuatro direcciones;
  - en pantallas anchas, Mi lista y el Catálogo llenan la pantalla, en vez de quedarse en 1 440 px con márgenes enormes a los lados, y la cuadrícula del Catálogo pone más columnas.
- **Más columnas en las filas de Mi lista** (21-11-2026; en producción desde el 21-11-2026; DECISIONES §10.54): con la lista muy ancha, cada fila enseña las tres fechas (Apuntado, Empezado y Completado) en columnas alineadas y, desde 1 600 px, la nota, en el hueco que antes quedaba entre el título y el estado.
- **Llaves de acceso** (20-11-2026; en producción desde el 21-11-2026; ADR-013, DECISIONES §10.52): con la sincronización activada, «Crear una llave de acceso» guarda en el llavero de iCloud, Google o Windows una llave de tu agenda. En otro dispositivo, o si pierdes este, «Entrar con una llave de acceso» la abre con la cara, la huella o el PIN, sin escribir ningún código. Se ofrece al activar, tras el código de recuperación, que sigue valiendo; en Ajustes › Sincronización se ven y se quitan. El servidor solo guarda la parte pública de cada llave.
- **Política de privacidad, versión 4** (20-11-2026; en producción desde el 21-11-2026): cuenta qué se guarda de cada llave de acceso y cuánto duran sus retos (10 minutos como mucho). El registro de actividades suma la actividad 7.
- **Sincronización entre dispositivos** (07-11-2026; en producción desde el 16-11-2026; ADR-011, DECISIONES §10.36–§10.37): en Ajustes › Sincronización se activa con la declaración de edad y se guarda una vez un código de recuperación. Otro dispositivo se empareja con un código o un QR de 10 min. Los cambios se sincronizan solos al abrir la app, al volver a ella, al recuperar la red y poco después de apuntar algo. Hay lista de dispositivos para desemparejarlos, y «Borrar todos mis datos» borra también la copia del servidor. Si se borran los datos del navegador, la agenda vuelve sola o con el código de recuperación.
- **Atajo de iOS** (08-11-2026; en producción desde el 16-11-2026; ADR-011, DECISIONES §10.39): desde Ajustes › Sincronización se crea un token de solo escritura para la app Atajos del iPhone o el iPad, con la dirección y los pasos. Compartir un juego desde Safari o la app de Steam lo deja en un buzón, y la siguiente sincronización lo apunta en Quiero jugar, con un aviso. Lo que ya está en la lista no cambia. El token sale en «Dispositivos», donde se desempareja.
- **El nombre de un juego que aún no está en el catálogo** (08-11-2026, en la misma rama; DECISIONES §10.40): con la sincronización activada, un enlace de un juego recién publicado se apunta al instante como provisional, y su nombre llega de Steam en un segundo, si hay conexión. Sin sincronizar, espera a que llegue al catálogo.
- **Política de privacidad, versión 2** (19-11-2026, en la rama `steam-parte-2`; ADR-012): cuenta «Importar desde Steam» (qué se trae, que el número de la cuenta de Steam se queda en el servidor 15 min como mucho y que la biblioteca no se guarda en él), aunque la importación aún no se ve. El registro de actividades, también en su versión 2.
- **Política de privacidad y aviso legal** (08-11-2026, en la misma rama; DECISIONES §10.41): en `/privacidad` y `/aviso-legal`, enlazados desde Ajustes › Privacidad, Acerca de y la sincronización, que lleva al lado la primera capa. El nombre y el correo del responsable, desde el 16-11-2026.
- **El Catálogo, en cuadrícula** (10-11-2026; en producción desde el 20-11-2026; DECISIONES §10.45): un conmutador Lista / Cuadrícula junto a los filtros. La cuadrícula enseña las portadas en grande, como la búsqueda instantánea de SteamDB, con `(+)` sobre cada una y el estado de los juegos que ya están en la lista. Se recuerda, y el teclado funciona igual (← → ↑ ↓ entre tarjetas).
- **Pulido visual y animaciones** (10-11-2026; DECISIONES §10.44, opciones elegidas por el usuario en `docs/diseno/pulido/`):
  - la paleta se abre en el centro de la pantalla (PC), con el campo grande; la barra lateral marca lo activo con tinta y lleva los contadores en píldora; la cápsula del móvil, con una píldora de tinta que se desliza;
  - las portadas de las filas llevan sombra y, en el móvil, el título ocupa todo el ancho, con el estado debajo; las secciones llevan el punto de su estado; el contenido va centrado en pantallas anchas y las tarjetas cambian el filo por una sombra fina;
  - la ficha se tiñe con el color de la portada; el aviso con Deshacer es una píldora de tinta que enseña el tiempo que queda y se va con un fundido;
  - animaciones cortas donde explican lo que pasa: la fila se desliza a su sección nueva, el juego recién apuntado destella, el icono salta al poner una marca, los menús crecen desde su botón y los botones se hunden al pulsarlos. Cambiar de pantalla, filtrar y teclear en la paleta siguen siendo instantáneos, y con «reducir movimiento» no se anima nada.

- **Buscar antes en la primera visita** (06-11-2026; ADR-009, DECISIONES §10.30): mientras llega el catálogo completo, la paleta ya busca en los 20 000 juegos más populares. Lo dice junto a los resultados y, si no encuentra el juego, no da por hecho que no está en Steam ni resalta la fila «a mano», porque puede llegar unos segundos después. Al llegar el catálogo entero, repite la búsqueda abierta. El Catálogo y la ficha esperan al catálogo completo.
  - Con CPU ×4, en local, se puede buscar a los 556 ms (presupuesto: 1 500 ms, RNF-05). En producción, con la fibra del PC, a los 0,9 s, y el catálogo completo llega a los 2,0 s (`smoke:web`, 06-11-2026).
  - Si el catálogo completo falla, se sigue buscando en el de arranque, con «Reintentar», y la carga se repite sola.
  - Ajustes › Rendimiento añade «Búsqueda lista en la primera visita» (`search:boot`), para medirlo en el móvil (CA3.1).

#### Ingeniería

- **La micro-API, preparada al arrancar** (27-11-2026; DECISIONES §10.60): `worker/warm-up.ts` monta el *router* de Hono y prepara los esquemas de Zod en el ámbito global, y no en la primera petición de cada *isolate*. En local, esa primera petición baja de 7,5 a 4,6 ms; el arranque en `workerd`, de ≈50 a ≈59 ms. `test/warm-up.test.ts` comprueba que no falta ningún esquema y que no hace E/S.
- **`scripts/api-cpu.ts` vuelve a funcionar** (27-11-2026): desde el 19-11-2026, el arnés de las pruebas bajaba el tope de `redeem` a 1 MiB, y el escenario de Steam, con 1,7 MB, cortaba el *script* entero con `steam_import_too_large`. Ahora el *script* usa el tope de producción (`HarnessOptions.steamImportMaxBytes`) y llama a `warmUp()` como el Worker al arrancar. `scripts/api-cpu.test.ts` pasa una vez por cada escenario dentro de `npm test`, para que no vuelva a romperse sin verse.
- **CA4.6 medido en producción** (27-11-2026; DECISIONES §10.59; `docs/medidas/ca4.6-20261127-produccion.md`): de 206 peticiones a la micro-API del 16 al 27-11-2026, el p50 es de 2,4 ms y el p99, de 19,1 ms, por las peticiones frías y la importación de Steam. Ninguna se cortó: todas acabaron en `success`, sin `exceededCpu`. Con el criterio nuevo (abajo, en «Cambiado»), se cumple.
- **CA2.1 para M3, cumplido** (27-11-2026): 24 ejecuciones programadas de `catalog.yml` seguidas en verde, del 03 al 26-11-2026. M3 pedía 7.
- **Cuentas y Steam vinculado** (26-11-2026, en producción desde el 26-11-2026; ADR-014, DECISIONES §10.58):
  - micro-API: `/api/v1/account` (crear, entrar, ver, poner y quitar el email y la contraseña), con HMAC-SHA256 y el secreto `ACCOUNT_PEPPER`, `RL_LOGIN`, el freno por email (`login_throttle`), y `steam/link`, `refresh` (202 `unlinked` o `too_soon`) y `unlink`, con `steam_link`; migración `0005_cuentas.sql` e interruptor `ACCOUNTS_ENABLED`;
  - app: PBKDF2 en el dispositivo (`sync/account-key.ts`), `meta.account`, `AccountPanel.tsx` y `SteamLinkSection.tsx`, la actualización diaria (`steam/auto-refresh.ts` y su disparador) y `gatherSteamData`, compartida con la importación;
  - D1 deja las lápidas de `steam:` solo con `deletedAt`, en vez de purgarlas, y `planSteamImport` se las salta;
  - `legal-guard` exige la política de la versión 6 para encender las cuentas, y el servidor de los E2E manda al mundo de la prueba lo de Steam que lleva la cookie del dispositivo.
- **Importar desde Steam, parte 3: los logros, el resumen y aplicar** (20-11-2026, en producción y encendida; Fase 2; ADR-012, «Parte 3», y DECISIONES §10.50): ya se puede usar, en Ajustes › Datos.
  - en la micro-API, el pase de la importación (el SteamID64 cifrado, 15 min) en `redeem` y `POST /api/v1/steam/achievements` (`GetPlayerAchievements`, 40 juegos por petición y 8 a la vez, `RL_STEAM_ACH` y el tope diario);
  - en core, `planSteamImport` y `applySteamImport` (todos como Comprado; Platinado con el día del último logro; los nuevos según lo jugado, y los sin jugar en Sin empezar, nunca en Quiero jugar) y un alta compacta de 5 a 9 operaciones en vez de 15;
  - un estado nuevo, **Sin empezar**: lo tienes, pero no has decidido jugarlo. No sale en Pendientes; en Todos va el último, plegable, y tiene su vista, su atajo (6) y su icono (una caja);
  - en la app, los logros por lotes con su progreso, un resumen antes de tocar nada (con la lista de deseados como casilla), «Aplicar» por lotes y un solo «Deshacer»;
  - la política de privacidad y el registro de actividades, en su versión 3.
- **Importar desde Steam, parte 2: iniciar sesión y traer la biblioteca** (19-11-2026, en la rama `steam-parte-2`, apagada en producción; Fase 2; ADR-012 y DECISIONES §10.49). Lo verá el usuario con la parte 3 (revisar y aplicar):
  - en la micro-API, `POST /api/v1/steam/start`, `GET /api/v1/steam/callback` (las cinco comprobaciones de OpenID 2.0, con el `verifyLogin` de `steam-signin` portado a `fetch`) y `POST /api/v1/steam/redeem` (canje tipo PKCE, y `GetOwnedGames` y `GetWishlist` tal cual, en *streaming*). La migración `0003` (tickets y contador diario), un Cron Trigger cada 5 min que borra los tickets caducados, `RL_STEAM`, un tope de 50 000 llamadas a Steam al día y el interruptor `STEAM_ENABLED`, a `"0"`;
  - en la app, «Importar desde Steam» en Ajustes › Datos, con el botón oficial de Steam, la vuelta a la app en la pestaña, la PWA de iOS y la app de escritorio, los estados y el resumen. Solo existe en el *build* con `__STEAM_IMPORT__` (desarrollo, E2E o `VITE_STEAM_IMPORT=1`): en producción, el JS inicial y la precaché no cambian;
  - `scan-secrets.ts --key-only` sobre el *bundle* del Worker, en el CI, y `legal-guard`, que no deja `STEAM_ENABLED` a `"1"` sin la política al día.
  - probada a mano con Steam de verdad el 20-11-2026, con la cuenta del usuario: el inicio de sesión y la biblioteca (105 juegos y 7 deseados), a la primera. Las respuestas de prueba de la Web API, ajustadas a lo que manda Steam.
- **Micro-API, parte 5: el despliegue** (16-11-2026, en producción; ADR-011, «Despliegue», y DECISIONES §10.47):
  - la base D1 `ga-agenda`, creada en la jurisdicción UE;
  - `deploy-web` aplica las migraciones de D1 antes de desplegar, y su prueba de humo comprueba también la micro-API;
  - `SYNC_ENABLED` a `"1"`.
- **Micro-API, parte 4** (08-11-2026, en la rama `m4-sincronizacion`; ADR-011):
  - `POST /api/v1/inbox/token` y `POST /api/v1/inbox`, con el buzón en las respuestas de `sync` (`inbox`) y su confirmación (`inboxAck`);
  - `GET /api/v1/resolve/<appid>`, con `GetItems` sin clave y la caché de D1;
  - los límites `RL_INBOX` y `RL_RESOLVE`;
  - `scripts/legal-guard.test.ts`, que no deja encender la micro-API sin el responsable de los textos;
  - `scripts/api-cpu.ts`, la estimación local de CA4.6: el peor p99 es 2,38 ms, de 5 (`docs/medidas/ca4.6-20261108.md`).
- **Núcleo de arranque en el pipeline** (ADR-009, primera parte; 05-11-2026):
  - cada catálogo trae `boot.<hash>.tsv` con los 20 000 juegos más populares, el principio del núcleo: 773 KB, 269 KB en brotli 11. Va en `files.boot` y `counts.boot` del *manifest* firmado;
  - la puerta de integridad comprueba que es el principio del núcleo, y `assemble-catalog` y `catalog-smoke` lo conocen. Una versión anterior sin él sigue valiendo;
  - `catalog:frozen` lo genera también en el mini-catálogo de `fixtures/`.

  El primero lo publicó la ejecución programada del 06-11-2026 (`20261106.1`). `ga-catalog` lo sirve en 343 KB con brotli, porque Cloudflare lo comprime al vuelo con un nivel más bajo que el 11.
- **El cliente lo lee** (ADR-009, segunda parte; 06-11-2026): estado `boot` en el Worker, con prioridad sobre el núcleo, que se baja después. `smoke-web.ts` comprueba `none → boot → scan → full` en la primera visita y que la segunda no lo usa.
- **`applyRecent`, más barato** (06-11-2026; ADR-005, «Recientes»). Copia las columnas en bloques y no consulta un `Map` por fila, y da exactamente lo mismo: lo comprueba una prueba de propiedad contra la regla aplicada fila a fila.
  - Con 4 000 recientes, la primera llamada pasa de ≈21 a ≈10 ms sin estrangular.
  - En el reinicio con caché con CPU ×4, los recientes bajan de 116–152 a 55–57 ms. Hasta `scan` hay 60–90 ms menos con el mismo equipo cargado.
  - Los recientes crecen unos 200 al día, hasta llenar su ventana de 14 días.

### Cambiado

- **CA4.6 pide otra cosa** (27-11-2026; §15.7, DECISIONES §10.60): en producción, durante al menos una semana, una mediana de ≤5 ms de CPU por petición y ninguna petición cortada (`exceededCpu`), en vez de un p99 de ≤5 ms. El p99 se sigue apuntando. Cloudflare no corta por una petición suelta que se pase, y con poco tráfico el p99 lo marcan las primeras peticiones de cada *isolate*.
- **La app se adapta a cualquier pantalla** (20-11-2026, en producción; DECISIONES §10.51):
  - en pantallas anchas, el contenido crece hasta 1 440 px y las filas de Mi lista enseñan «Juego en» y una fecha según el estado; la ficha va junto a la lista, sin hueco entre las dos;
  - en la tablet, la barra lateral empieza encogida y Ajustes pone su índice en pestañas;
  - el móvil en horizontal usa la maqueta del móvil;
  - el título de cada pantalla se ajusta al ancho, de 24 a 32 px;
  - con el dedo, tocar un campo de texto ya no hace que iOS amplíe la página.
- **Mi lista con miles de juegos** (17-11-2026, en producción; Fase 2, parte 1; DECISIONES §10.48): desde 300 juegos a la vista, Mi lista pinta solo los cercanos a la pantalla. Con 5 000 juegos y CPU ×4, abrirla pasa de 8 s a 0,5 s, cambiar un estado de 2,4 s a 0,13 s y filtrar de 3,1 s a 0,4 s. El teclado (↑/↓, Inicio, Fin, `J` y `K` en la ficha), el asa `::` y el lector de pantalla funcionan igual que con pocos. Es lo previo a importar la biblioteca de Steam.
- **Importar una copia grande no congela la app** (17-11-2026, en producción; DECISIONES §10.48): la copia JSON se importa en lotes de 250 juegos, y la app sigue respondiendo entre uno y otro. Con 5 000 juegos y CPU ×4, la pausa más larga pasa de 5,1 s a unos 0,4 s.
- **Rediseño visual, dirección «Tinta»** (05-11-2026, en la rama `rediseno-visual`; DECISIONES §10.31 y §9.8). La app es casi monocroma y más limpia:
  - el acento es la tinta, y el color lo ponen las portadas y los iconos de estado;
  - las filas van sin tarjeta, dentro de una superficie por sección, con líneas finas;
  - las vistas pasan a pestañas subrayadas, en una línea que se desliza;
  - el estado de cada fila es un punto de color con el texto en gris, como en GitHub Projects, y la caja y la flecha solo salen al pasar el puntero;
  - las portadas son más grandes (40 × 60 px) y el texto va a 15 px.

  En el móvil, la lista empieza mucho antes: el rótulo de la primera sección sube de 436 a ≈280 px.
- **Iconos de estado y marcas nuevos,** macizos, de Phosphor (MIT). Platinado es un trofeo de platino al estilo de PlayStation y Próximo, una chincheta roja; los dos solo van en color con la marca puesta. Los avisos de las licencias de los iconos van en `licencias.txt`.
- **Navegación nueva** (06-11-2026, decisión del usuario; DECISIONES §10.33):
  - **En el PC,** una barra lateral de altura completa, como Linear o Notion, con la marca, el buscador y las secciones. Debajo:
    - las vistas de Mi lista con su contador, como las listas de Things (sustituyen a las pestañas de arriba);
    - «Jugando ahora» y «A continuación» con portadas, que abren la ficha;
    - un pie con los atajos y el catálogo.

    Se encoge a un riel de iconos (con las portadas) con su botón y lo recuerda.
  - **En el móvil,** una cápsula flotante con Mi lista, Catálogo y Ajustes, y el buscador como botón redondo aparte, como las apps de iOS 26. Pasa de dos barras apiladas abajo a una sola fila flotante. El filtro del Catálogo sube arriba.
- **`Ctrl+Mayús+Espacio` en la app de escritorio solo la pone delante** (06-11-2026, decisión del usuario; DECISIONES §10.32): ya no abre la paleta. Para apuntar, `Ctrl+K`. Llega sin reinstalar.
- **Logo nuevo, «Grafito»:** un marcapáginas blanco con un play hueco sobre zinc oscuro. Sale en la pestaña, en la app instalada (móvil, iPhone y escritorio) y en la cabecera. El color de tema deja el rosa.
- **Mi lista vacía lleva a apuntar** (16-11-2026, revisión; DECISIONES §10.46): un botón con forma de buscador, «Apunta tu primer juego…», abre la paleta; «Explorar el catálogo» pasa a secundario. En el iPhone, el aviso de Safari espera al primer juego. Próximos vacío lleva a lo que sale pronto en el catálogo.
- **Vista previa al compartir el enlace** (16-11-2026): etiquetas Open Graph con el nombre, una descripción y el icono.

### Corregido

- **Con Steam vinculado se perdían platinados** (29-11-2026; en producción desde el 29-11-2026; DECISIONES §10.61): si pasabas más de 14 días sin abrir la app, o vinculabas la cuenta y cancelabas el resumen, los platinados de antes no se marcaban nunca solos. Ahora cada dispositivo repasa desde su último repaso completo.
- **La prueba intermitente del CI** (29-11-2026; DECISIONES §10.62): `boot.spec.ts:273` dependía de la velocidad del equipo.
- **La cápsula del móvil en los textos legales** (20-11-2026, en producción; DECISIONES §10.51): «Ajustes» no se veía (blanco sobre blanco), la píldora se quedaba bajo «Mi lista» y a la derecha sobraba un hueco. Las listas de los textos legales tampoco llevaban viñetas.
- **El Service Worker servía la app en las navegaciones a `/api/`** (19-11-2026, en la rama `steam-parte-2`; ADR-012): con la app instalada, abrir una dirección de la micro-API en el mismo navegador enseñaba la app. Lo encontró el E2E de la vuelta del login de Steam, que es una navegación. Ahora van a la red.
- **Intro apuntaba otro juego** (16-11-2026, revisión; DECISIONES §10.46). Si se elegía una fila con ↑/↓ antes de que llegaran los resultados de la última tecla, Intro apuntaba la primera de los nuevos. Ahora apunta la elegida, o nada si ya no está.
- **Los enlaces de juegos para adultos** (`store.steampowered.com/agecheck/app/…`) no se reconocían y acababan en un alta a mano con la dirección como título.
- **La fila de Mi lista entre 768 y 1 000 px:** con la barra lateral abierta, el título se quedaba en nada o se cortaba con un hueco vacío al lado, porque las acciones rápidas, aun invisibles, ocupaban su sitio. Ahora salen sobre el final del título con el puntero encima, y con la lista estrecha no salen (quedan el menú «…» y los atajos).
- **Tamaño táctil del título de la fila** a 320 px: 24 px de alto como mínimo (WCAG 2.5.8).

- **Las filas se quedaban «encendidas» tras un clic** (06-11-2026, lo vio el usuario). Al pulsar «Empezar» o una marca, la fila (o la siguiente, si el juego cambiaba de sección) seguía resaltada y con sus acciones a la vista sin el ratón encima. Pasaba en Mi lista y en el Catálogo. Ahora salen solo con el puntero encima o con el foco puesto con el teclado (`:has(:focus-visible)` en vez de `:focus-within`).
- **Paleta en el móvil:** a 390 px, cada resultado medía 395 px dentro de una lista de 358, y el año y «Intro: Apuntar» quedaban debajo del botón (i).
- **El aviso de Deshacer** quedaba a 8,5 px del de las portadas en vez de a 8, por redondear la altura de este.

## [0.2.0] · M2 Catálogo vivo · 05-11-2026

El catálogo se actualiza solo cada día, firmado, y la app muestra portadas, la ficha completa y los próximos lanzamientos. La app es la versión 0.2.0 desde el 31-10-2026, porque el catálogo firmado la pide. La etiqueta llega con CA2.1: tres ejecuciones programadas seguidas en verde, las del 03, el 04 y el 05-11-2026. Trae también lo que se adelantó de M3 antes de etiquetar: la app de escritorio, los atajos, los gestos, el índice persistido y el resto de los apartados «Adelantado de M3».

### Añadido

#### Para el usuario

- **Catálogo al día, sin hacer nada:**
  - cada mañana se publica uno nuevo y la app lo adopta sola;
  - los juegos nuevos o renombrados en los últimos 14 días llegan con los recientes, aunque el núcleo local sea de hace unos días;
  - entran los ≈205 juegos bloqueados en España que faltaban en M1.

  En Ajustes › Datos se ve la edad del catálogo, y «Actualizar catálogo» baja el completo.
- **Portadas** en Mi lista, en la paleta (tras 150 ms sin teclear) y en la ficha. Sale la `library_capsule`; si falla, el `header`, y si falla también, una portada generada con las iniciales. Ocupan un hueco fijo de 2:3, para que no salte nada al cargar.
- **Aviso de primera capa** antes de la primera portada: las portadas vienen de servidores de Valve en EE. UU., que reciben tu IP. Tiene «Más información», «Entendido» y «Desactivar portadas». Va fijo abajo, debajo del aviso de Deshacer, y no tapa la paleta.
- **Ajustes › Privacidad:** «Cargar portadas» (activado por defecto) y «Datos de Steam que guardamos».
- **Ficha completa:** portada, lanzamiento o «Por confirmar» con cuenta atrás, reseñas, plataformas y Steam Deck. Sin detalles, la ficha básica de M1.
- **Vista Próximos** (`/?vista=proximos`), por lanzamiento: Ya disponibles (14 días), Esta semana, por meses, Más adelante y Por confirmar. Mi lista se puede ordenar también por lanzamiento.
- **Si el navegador no verifica firmas Ed25519**, sigue con el catálogo guardado y pide otro navegador. Sin catálogo guardado, avisa sin «Reintentar» y se puede apuntar a mano (RNF-12).

#### Ingeniería

- **Contrato de M2 en `core`:**
  - JSON canónico (RFC 8785) y los bytes que se firman;
  - claves públicas con `kid` y uso: `prod-1` y `dev-1`, que ningún *build* de producción acepta;
  - *shards* de detalles por FNV-1a mod 1024, con sus esquemas;
  - `applyRecent`, en menos de 200 ms con el núcleo real.
- **Pipeline diario** (ADR-007):
  - `GetAppList` con clave, que es la única petición que la lleva; Query y `GetItems`, sin ella;
  - recientes de 14 días, con `addedOn` y `renamedOn` en cada fila del estado;
  - detalles en 1 024 *shards* con su índice, y *kill switches* `covers` y `details`;
  - firma ed25519 solo en GitHub Actions;
  - si falla Query, se publican los nombres y crece `enrichmentAgeDays`;
  - puertas nuevas de integridad y de tamaño por despliegue, y códigos de salida 0–3.
- **`catalog.yml`**, cada día a las 04:17 UTC, con `CATALOG_SCHEDULE` = `on`:
  - canario de Steam y estado en la *Release* `catalog-state` (7 copias);
  - versión anterior conservada en cada despliegue (CA2.4);
  - prueba de humo de cada fichero publicado;
  - *issue* `catalogo` si falla y *dead-man switch* con healthchecks.io.

  Además, `npm run catalog:stage` sube desde el PC las páginas crudas, y el CI las vuelve a derivar sin red. `npm run catalog:publish` solo funciona en Actions.
- **Worker de búsqueda:**
  - verifica la firma con WebCrypto (en producción, solo claves `prod`) y aplica `recent`;
  - regla de los 7 días (CA2.4): con un núcleo local de 7 días o menos, solo baja el *manifest*, los recientes y lo que cambió;
  - ante un 404, relee el *manifest* una vez y reintenta de 1 min a 1 h;
  - una versión que solo cambia un *kill switch* se adopta sin reconstruir el índice;
  - el *manifest* se comprueba como mucho cada 12 h (`meta.catalog`, en IndexedDB, sin Dexie), y siempre al volver la red y con «Actualizar catálogo».
- **Cliente de detalles**, en un *chunk* diferido: comprueba el índice y cada *shard* (*hash* y Zod), los guarda en Cache Storage `gacat-details` y cede el hilo entre *shards*.
- **`ga-catalog` en su propia cuenta de Cloudflare** (https://ga-catalog.gameagenda-cat.workers.dev), con su *token*: el del pipeline no puede desplegar `ga-web` (§11.3, ADR-003).
- **Primera publicación** (31-10-2026, ejecución 41201112633, a mano):
  - versión `20261031.1`: 197 786 juegos, 3 562 alias y 197 607 con detalles;
  - 218 llamadas a Steam, 4 con clave, como mucho 0,334 por segundo;
  - 12 min 7 s en total y todas las puertas en verde.
- **Pruebas:**
  - 698 unitarias y 134 E2E en la lista local (Chromium y WebKit con un iPhone 15). En el CI, solo Chromium;
  - el mini-catálogo de `fixtures/` va firmado con `dev-1` y trae recientes y *shards* sintéticos;
  - `npm run perf` necesita antes `npm run catalog:frozen`, porque el catálogo tiene que ir firmado;
  - `npm run smoke:web`, prueba de humo de `ga-web` en producción con un Chromium real: primera y segunda visita, sin red y errores. Con `--profile`, mide la actualización de un cliente con el catálogo de ayer (CA2.4): espera a la comprobación del *manifest* y a la versión nueva, y comprueba ≤200 KB, sin núcleo y sin tareas largas.
- **ADR:**
  - 007 (pipeline y publicación) y 008 (portadas), aceptados al cerrar M2 (05-11-2026);
  - la parte de M2 del Worker en el ADR-005 y la cuenta nueva en el ADR-003.

#### Adelantado de M3: app de escritorio para Windows

Entra en `main` antes de la etiqueta, así que va en esta versión. Sus criterios (CA3.7 y CA3.8) se cierran con M3. Ver ADR-010.
- **`apps/desktop`**: ventana de Tauri 2 que carga `ga-web`.
  - **`Ctrl+Mayús+Espacio`** desde cualquier aplicación la pone delante con la paleta abierta, sin recargar la página; pulsado otra vez, la oculta.
  - **Bandeja:** «Abrir», el estado del atajo (con «Reintentar» si otra aplicación lo tiene), «Iniciar con Windows» y «Salir». Una sola instancia.
  - **Instalador** NSIS por usuario, sin derechos de administrador y sin firma: `npm run desktop:build`.
- **La página no puede invocar nada de Tauri:** sin *capabilities* ni órdenes propias, y `ga-web` como origen remoto. Lo vigila `apps/desktop/desktop.test.ts` en `npm run check`, que no necesita Rust.
- **Comprobado por el agente con la app instalada, el 31-10-2026:**
  - el atajo pone la paleta delante con el foco en 20 ms (p50), y de pulsarlo a la confirmación pasan 1,23 s (p50), con el tecleo simulado;
  - abre y apunta sin red;
  - la página no logró ninguna de 11 llamadas a Tauri.
- **CA3.7 con producción, el 02-11-2026**, en la app que instaló el usuario. Lo hizo el asistente, a petición suya, con tecleo simulado a 100 ms por carácter (`docs/medidas/ca3.7-20261102.md`):
  - 10 altas con el atajo desde otra ventana, con un p50 de 1,24 s y un máximo de 1,98 s del atajo a «Apuntado»;
  - todas sin recargar, y la segunda pulsación oculta la ventana.
- **CA3.8 con producción, el 02-11-2026**, también por el asistente y en la segunda pantalla (`docs/medidas/ca3.8-20261102.md`). Con ellos, el ADR-010 pasa a «aceptada»:
  - sin red (cortada solo a la app), abre, busca, apunta y lo conserva al reiniciar;
  - la página de producción no logra ninguna de 6 llamadas a Tauri;
  - con el atajo cogido por otra aplicación, el menú de la bandeja lo dice, y «Reintentar» lo recupera cuando se libera.

#### Adelantado de M3: atajos de teclado

Entran en `main` antes de la etiqueta, como la app de escritorio. Es la parte de teclado de CA3.4; los gestos van en el apartado siguiente (§9.4; DECISIONES §10.23).
- **Atajos de una tecla:**
  - `?` abre la ayuda, y `G` y luego `L`, `C` o `A` llevan a Mi lista, al Catálogo o a Ajustes;
  - en las filas y en la ficha: `J` y `K`, `1`–`5` (estado), `C`, `P` y `A` (Comprado, Platinado y Próximo), `N` (nota), `Supr` (quitar, con Deshacer), `Alt+↑/↓` (prioridad), `V` (Ver en Steam) y `F` (filtrar).
- **Ayuda de atajos:** con `?`, en el menú «Más opciones» y en Ajustes › Teclado y gestos.
- **«Atajos de una tecla»** en Ajustes › Teclado y gestos, activado por defecto: apaga todas las teclas sueltas (WCAG 2.1.4).
- **Pruebas:**
  - `keymap.test.ts` comprueba el mapa: ninguno usa `Ctrl+Alt`, `Alt+Mayús` ni teclas con AltGr, y cada tecla de la ayuda es un atajo de verdad;
  - `shortcuts.spec.ts` lo recorre solo con teclado (con axe sobre la ayuda) y prueba el ajuste apagado.

#### Adelantado de M3: gestos y reordenar arrastrando

El resto de CA3.4 (§9.4; DECISIONES §10.24). Cada gesto tiene su botón y ninguno borra.
- **Deslizar una fila de Mi lista con el dedo:**
  - a la derecha avanza el estado: Quiero jugar → Jugando, En pausa → Jugando y Jugando → Completado. Detrás de la fila se lee lo que va a pasar;
  - a la izquierda abre una bandeja con Comprado, Platinado y Próximo.

  Se activa al 40 % del ancho, se cancela volviendo atrás, vibra 10 ms en Android y no empieza a menos de 24 px de los bordes, para no chocar con el gesto «atrás».
- **Mantener pulsado:** en Mi lista abre el menú de estado; en la paleta, «Apuntar como…», como `Alt+Intro`.
- **↓ cierra la hoja de la paleta** en el móvil.
- **Asa `::` para ordenar** Quiero jugar y A continuación con el ratón, el dedo o el lápiz. La página se desplaza sola cerca de los bordes, `Esc` cancela y Deshacer lo devuelve.
- **«Gestos táctiles»** en Ajustes › Teclado y gestos, activado por defecto. El asa `::` no depende de él.
- **Pruebas:** `gesture-model.test.ts` (umbrales, zonas muertas, volver atrás, a qué estado avanza y dónde cae lo arrastrado), `agenda.test.ts` (mover antes o después de otra entrada) y `gestures.spec.ts`, con toques de verdad por CDP en Chromium y el arrastre con el ratón.

#### Adelantado de M3: auditoría WCAG 2.2 AA (CA3.5, parte automática)

§9.7; DECISIONES §10.28. Falta la pasada con lectores de pantalla, que hace el usuario.
- **Contraste en los dos temas:** `scripts/tokens-contrast.test.ts` comprueba en los tokens 32 pares por tema, de texto (≥4,5:1) y de componentes (≥3:1). Pasan todos.
- **axe** también en lo que se abre encima: la ayuda de atajos, «Apuntar como…», el alta a mano, Próximos y Ajustes › Rendimiento, en los dos temas.
- **`wcag.spec.ts`:** sin desplazamiento horizontal a 320 px en ninguna pantalla (el zoom al 400 %), el foco no queda tapado por las barras fijas, el anillo de foco de 2 px y el movimiento reducido, y los nombres accesibles empiezan por el texto visible.
- **Guía de la pasada con NVDA, Narrador, TalkBack y VoiceOver:** `docs/medidas/guia-lectores-pantalla-m3.md`.

#### Adelantado de M3: panel de rendimiento

§12.7; DECISIONES §10.27.
- **Ajustes › Rendimiento:** las medidas de este dispositivo, con n, p50, p75 y p95 frente a los presupuestos del móvil (tecla → resultados, toque → respuesta, INP, apuntar, LCP, Mi lista y poder buscar al abrir, y el índice). Debajo, la app, el navegador, el catálogo, el índice (restaurado o construido), `persist()` y el espacio usado.
- **Se suman las sesiones:** las 500 últimas de cada medida, guardadas solo en el dispositivo (`meta.perfSamples`).
- **«Copiar informe»**, «Exportar registro de errores» y «Borrar las medidas». No se envía nada.
- Es para medir CA3.1 en el iPhone, donde no hay `chrome://inspect`.
- **Pruebas:** `samples.test.ts` (percentiles, presupuestos y límite de 500) y `perf-panel.spec.ts` (medidas entre sesiones, informe, borrar, axe y 320 px).

#### Adelantado de M3: más vías de captura (CA3.3)

RF-07 (§9.2; DECISIONES §10.26).
- **«Compartir» en Android:** con la PWA instalada, GameAgenda sale en la hoja de «Compartir» (`share_target`). Un enlace de Steam se apunta al momento con Deshacer, también si viene dentro del texto, como lo manda la app de Steam. Sin enlace, se abre la paleta con el texto.
- **`Ctrl+V` con un enlace de Steam en cualquier pantalla** lo apunta, fuera de los campos de texto. Un `appid` que no está en el catálogo queda provisional, con el título del enlace.
- **Chip «Pegar enlace»** en la paleta vacía, con el dedo: lee el portapapeles y apunta el enlace (en iOS, con el «Pegar» del sistema).
- El acceso directo «Apuntar juego» ya estaba. La ayuda de atajos lleva `Ctrl+V`.
- **Pruebas:** `share.spec.ts`, con `/share`, `Ctrl+V` en varias pantallas y en un campo, un `Ctrl+V` de verdad en Chromium, el chip y el *manifest*.

#### Adelantado de M3: índice persistido (CA3.2)

No toca el pipeline (§8.8; DECISIONES §10.25).
- **El reinicio con el mismo catálogo restaura el índice de búsqueda** de `meta.searchIndex` en vez de reconstruirlo: pasa de `none` a `full` sin leer el TSV ni normalizar nada. Con CPU ×4 y el catálogo completo, del arranque a la primera consulta: 162 ms (peor de 2), frente a ≈1,9 s hasta `scan` y ≈4 s hasta `full` sin él. Va en dos fases: con lo principal ya responden los niveles 0–2, y el pajar del nivel 3 llega justo después (`docs/medidas/ca3.2-20261102.md`).
- **Cada índice que llega a `full` se guarda después,** a trozos que no quitan turno a las consultas (≈27 MB). Lo invalidan otra versión del catálogo (sus `sha256`) o de la app (el *hash* del *chunk* del Worker).
- **El formato va en un *chunk* diferido del Worker,** como uFuzzy: el de entrada queda en 38,1 KB de 40. `npm run size` comprueba que ningún *chunk* diferido del Worker importa otro: en WebKit, eso hacía volver a evaluar el Worker, y la búsqueda contestaba vacío.
- **Marca `search:index-restored`** (§12.4) en la interfaz cuando el índice se ha restaurado.
- **Pruebas:**
  - `search.persist.test.ts`, sobre el catálogo congelado: lo restaurado da las mismas listas que lo construido (el dorado, 600 pulsaciones, el nivel 4, el Catálogo y Vincular) y rechaza los formatos rotos;
  - `host.test.ts` y `search-index-store.test.ts`, para la clave, la invalidación y los fallos;
  - `search-index.spec.ts`, el reinicio en la app;
  - `npm run perf`, la cifra de CA3.2.

#### Adelantado de M3: versiones nuevas sin que se note

Es el hallazgo de CA3.8 (DECISIONES §10.29).
- **Una versión nueva de la app entra sola,** con una recarga en la misma ruta, cuando la página lleva 1 minuto oculta (una pestaña en segundo plano, o la app de escritorio en la bandeja) y no hay nada a medias.
  - Nunca con la página a la vista, ni con otra ventana de la app a la vista.
  - Antes, en la app de escritorio solo entraba tras «Salir» o al reiniciar Windows.
- **La app mira si hay versión nueva a los 10 s de arrancar y luego cada hora.** Con «Iniciar con Windows», al encender el PC la versión nueva entra en poco más de un minuto.
- **App de escritorio:** al ocultarse en la bandeja, también se oculta su WebView. Así la página sabe que está oculta, y deja de pintar. Hace falta reinstalarla.
- **Pruebas:** `update-policy.test.ts`, `work-in-progress.test.ts` y `pwa-update.spec.ts`. Este último usa `e2e-sw-plugin.ts`, que sirve un `sw.js` nuevo en la vista previa `e2e`.

#### Estado de los criterios de aceptación

| CA | Estado | Evidencia |
|---|---|---|
| CA2.1 Pipeline diario | Cumplido (05-11-2026; faltan 7 seguidas antes de cerrar M3) | Tres ejecuciones programadas seguidas en verde, del 03 al 05-11-2026. La primera publicación, lanzada a mano, salió en verde: 218 llamadas, 4 con clave, 0,334/s y 12 min 7 s. Ejecuciones programadas: la del 01-11-2026 (41301033690), en verde en 12 min 10 s, con `20261101.1`, 93 recientes y todas las puertas, también las de variación (+0,044 % de juegos). GitHub la arrancó a las 11:15 UTC, no a las 04:17. La del 02-11 (41444097606) publicó bien `20261102.1`, pero salió en rojo: justo después de desplegar, la prueba de humo vio 4 de ≈1 030 ficheros en 404 (ver «Corregido»). Desde el arreglo, en verde: la del 03-11 (41631319596, 12 min 30 s) con `20261103.1`, 198 213 juegos (+0,171 %) y 462 recientes, y la del 04-11 (41826370273, 12 min 31 s) con `20261104.1`, 198 490 juegos (+0,14 %) y 766 recientes, y la del 05-11 (42025966457, 12 min 55 s) con `20261105.1`, 198 684 juegos (+0,098 %) y 986 recientes, con 2 058 ficheros correctos en la prueba de humo. Las tres, con todas las puertas y arrancadas hacia las 12:00 UTC |
| CA2.2 Puertas | Cumplido con *fixtures*; falta un fallo real | `publish.test.ts` fuerza cada puerta y el «solo falla el enriquecimiento». El *issue* y el aviso del trabajo `report` no se han visto en un fallo real |
| CA2.3 Firma y *kill switch* | Cumplido en Chromium | `catalog-update.spec` (*manifest* manipulado), `covers.spec` (*kill switch* `covers`) y `host.test`. El WebKit de Playwright para Windows no trae Ed25519 |
| CA2.4 Actualización ligera | Cumplido | En producción (`docs/medidas/ca2.4-20261102.md`), un cliente con el catálogo `20261031.1` pasa a `20261101.1` bajando 34,5 KB en 4 ficheros (*manifest*, recientes, alias e índice de *shards*), sin núcleo y sin tareas largas en el hilo principal. En pruebas, `catalog-update.spec` y `host.test` (solo el *manifest* y los recientes); `assemble-catalog` y la prueba de humo del pipeline (versión anterior) |
| CA2.5 *Dead-man switch* | Pendiente | El *check* de healthchecks.io existe y respondió al `/start`. Falta probarlo deteniendo el cron |
| CA2.6 Portadas | Parcial | `covers.spec`: ninguna URL fuera de `asset_url_format`, y la cadena `library_capsule` → `header` → generada. Falta la agenda de 300 juegos reales (ADR-008) |
| CA2.7 Privacidad y clave | Cumplido | `covers.spec`: aviso antes de la primera portada, 0 peticiones con «Cargar portadas» apagado y 0 violaciones de CSP. La clave se busca en el *build*, `pipeline/out`, `pipeline/dist` y los artefactos |
| CA2.8 Ficha y Próximos | Cumplido | `details.spec`: ficha completa, sin detalles y Próximos, que solo pide los *shards* que hacen falta |

### Cambiado

- **El Catálogo lleva portadas** (02-11-2026, decisión del usuario; `DECISIONES.md` §10.22), con las mismas reglas que Mi lista. Sus filas solo piden los detalles con el desplazamiento parado, para no pedir un *shard* por cada fila que pasa de largo al arrastrar la barra.
- **La app pasa a la versión 0.2.0 antes de la etiqueta:** un *manifest* firmado pide `minClientVersion` 0.2.0.
- **`ga-catalog` cambia de cuenta y de origen:** del subdominio `gameagenda.workers.dev` a `gameagenda-cat.workers.dev`. `VITE_CATALOG_URL` y el `connect-src` de `ga-web` lo siguen.
- **`catalog:stage`** sube las páginas crudas de Steam y no `pipeline/out/` ni el estado, como decía el plan. Así, las puertas y la firma corren siempre en el CI (ADR-007).
- **`deploy-catalog.yml` se retira:** desplegaría el mini-catálogo sin firma encima del real.
- **El plan recoge lo construido en M2** (`DECISIONES.md` §10.19 y §10.20). Cambian:
  - §4.5–4.7: el estado y las cifras medidas;
  - §5.4: qué fallos hacen releer el *manifest*;
  - §7.6: tamaños medidos, `gacat-local.json` y lo que no entra en los detalles;
  - §8.7: el `status` con `catalog`;
  - §9.1, §9.2 y §9.5: orden por lanzamiento, reglas de Próximos y la regla 7, sin `:has()` en la raíz;
  - §11.2 y §11.3: el aviso de portadas, la cuenta propia de `ga-catalog` y los E2E sin Ed25519;
  - §12.3–12.5 y §13.3: los ganchos E2E y `catalog:stage`;
  - CA2.4: los ≤200 KB son comprimidos.

### Corregido

- **La prueba de humo de `catalog.yml` daba por fallida una publicación correcta** (02-11-2026, ejecución 41444097606). Justo después de desplegar, el CDN ya servía el *manifest* nuevo, pero aún daba 404 en 4 de los ≈1 030 ficheros; minutos después estaban todos. Ahora reintenta un 404 hasta 90 s y, si el fichero aparece, lo deja como aviso. La de `deploy-web` tenía la misma carrera con el `index.html` y también espera.
- **`ga-web` no volvía a abrir tras la primera visita** (desde el despliegue del 30-10-2026). Workers Static Assets redirige `/index.html` a `/`, y el Service Worker guardaba esa respuesta redirigida, que Chrome no acepta para una navegación: cada visita siguiente fallaba con `net::ERR_FAILED`, también sin red. Ahora guarda una copia sin la redirección, y quien tenía la versión rota se recupera solo en la siguiente visita (comprobado en producción). `vite preview` no redirige, así que hay un E2E nuevo que reproduce el 307.
- **Clave de Steam:** el cliente HTTP la mandaba a todas las peticiones, unas 220 con clave al día frente a las ≤10 del CA2.1. Ahora solo la lleva `GetAppList`.
- **`--from-raw`** vuelve a derivar con clave si las páginas crudas traen `GetAppList`, aunque no haya clave en el entorno.
- **Sin conexión**, el cliente de detalles no hace peticiones que fallarían igual.
- **Producción sin catálogo, el 31-10-2026, unos 20 min:** el cliente nuevo era todavía la 0.1.0 y rechazaba el catálogo firmado (`client-too-old`), así que la búsqueda solo ofrecía «Apuntar a mano». Lo arregla el paso a 0.2.0.
- **Tareas largas al teclear con CPU ×4:** dos reglas `.app:has(…)` del aviso de portadas obligaban a recorrer Mi lista entera en cada cambio del DOM. Con 500 entradas daban 40 tareas largas; ahora, 0, y el INP baja de 88 a 40 ms.
- **`host.test.ts`:** una prueba fallaba solo en el *runner* de GitHub por un orden de carga no fijado.
- **El menú de «Orden» de Mi lista sacaba una barra de desplazamiento horizontal** en ventanas de menos de ≈1 200 px, como la de escritorio (1 100 px): se abría hacia la derecha desde un botón pegado al borde y se salía 48 px. Lo encontró el usuario en la app de escritorio. Ahora se abre hacia la izquierda. Además, cualquier menú que no quepa en la pantalla se abre hacia el otro lado (`shouldFlipMenu`). Lo comprueba un E2E de 1 100 a 320 px.

### Seguridad

- ***Manifest* firmado con ed25519:**
  - en producción, el cliente solo confía en las claves `prod`;
  - la privada de `prod-1` solo existe en un secreto de GitHub;
  - el PC nunca firma con ella ni despliega, y `catalog:publish` se niega fuera de Actions.
- **El *token* del pipeline es de otra cuenta de Cloudflare:** no puede desplegar `ga-web`.
- **Portadas:**
  - solo se piden desde `asset_url_format`, y `library_capsule` y `header` solo se aceptan con forma de fichero de imagen (uno traía `manuals/…pdf#/../../../`);
  - van con `referrerpolicy="no-referrer"` y `crossorigin="anonymous"`;
  - la CSP solo admite imágenes propias y de `shared.akamai.steamstatic.com`.
- **La clave de Steam** se busca también en `pipeline/out`, en `pipeline/dist`, en los artefactos (que son públicos) y en las páginas crudas que sube `catalog:stage`.

### Pendiente

- **CA2.1 para M3:** 7 ejecuciones programadas seguidas en verde antes de cerrar M3 (§15.5). Las 3 primeras son las del 03 al 05-11-2026.
- **CA2.5:** probar el *dead-man switch* deteniendo el cron.
- **CA2.6:** la agenda de prueba con 300 juegos reales.
- **CA2.2 en un fallo real:** el *issue* `catalogo`, el `/fail` de healthchecks.io y `gh run download` desde el trabajo `report`.
- **Safari:** Ed25519 y el resto de la firma, en el dispositivo (§11.3).
- **R-04:** comprobar que un flujo sin `schedule` no se desactiva y que `…/enable` reactiva uno desactivado.
- **Medir:**
  - `recent` en régimen, a los 14 días;
  - lo que transfiere el núcleo completo (ADR-003);
  - el reinicio con caché hasta `scan`, que va justo: 1 893 ms frente a 2 000 con 4 000 recientes. Si se pasa, hay dos salidas: abaratar `applyRecent` (copias en bloque en vez de fila a fila) o esperar al índice persistido de M3.
- **De M1, en M3** ([issue #1](https://github.com/LucasPrezFdez/gameagenda/issues/1)): el Android de referencia y la pasada con NVDA.

### M0 · Esqueleto, cerrado después de M1 (30-10-2026)

Sin etiqueta propia: `v0.0.1` quedaría después de `v0.1.0`, así que M0 va dentro de la próxima versión (decisión del usuario). El detalle está en el [ADR-003](docs/adr/003-hosting-despliegue-y-ci.md).

#### Añadido

- **CI** (`.github/workflows/ci.yml`), con tres trabajos en paralelo:
  - `check`: Biome, `tsc`, Vitest, *build*, puerta de tamaño y búsqueda de la clave;
  - `e2e`: Chromium;
  - `perf`: solo informa.

  Las *actions* están fijadas por SHA, con permisos de solo lectura. La primera ejecución pasó en verde en 2 min 52 s.
- **Búsqueda de la clave de Steam en el *build*** (`scripts/scan-secrets.ts`): `x-webapi-key`, `STEAM_WEB_API_KEY` o la clave por su SHA-256 (`STEAM_KEY_SHA256`). Tiene pruebas con una clave falsa.
- **Despliegue en Cloudflare Workers Static Assets**, en el subdominio `gameagenda.workers.dev`:
  - `ga-web` (https://ga-web.gameagenda.workers.dev) lleva la CSP y las cabeceras de la §11.3 en `_headers`;
  - `ga-catalog` (https://ga-catalog.gameagenda.workers.dev) sirve el mini-catálogo, montado por `scripts/assemble-catalog.ts`. El *manifest* va en `no-cache`, los TSV como `text/plain` comprimidos con zstd, br o gzip, y el CORS solo admite a `ga-web`;
  - `deploy-web.yml` despliega `ga-web` tras cada `ci` en verde de `main`, y `deploy-catalog.yml` desplegaba `ga-catalog` a mano (en M2 lo sustituye `catalog.yml`). Los dos acaban con una prueba de humo. El primer despliegue automático, del 30-10-2026, tardó 33 s.
- **Comprobaciones de M0** (`docs/medidas/verificaciones-m0-20261030.md`): Ed25519 en WebCrypto, formato de la clave de Steam y campos de `Query` sin `include_basic_info`.

#### Corregido

- **Catálogo:** el Worker de búsqueda vuelve a pedir sin la caché HTTP (`cache: 'reload'`) un fichero con *hash* que falla. `ga-catalog` sirve también los 404 como `immutable`, y sin este reintento uno transitorio dejaría fuera esa versión del catálogo.

#### Pendiente

- Nada de M0. La variable `STEAM_KEY_SHA256` está puesta desde el 31-10-2026, así que el CI también busca la clave por su *hash*.

## [0.1.0] · M1 Apuntar · 30-10-2026

Primera versión: buscar en el catálogo completo de Steam y apuntar un juego en segundos, sin red tras la primera visita y con los datos en el dispositivo. De M0 solo están hechos los pasos 1–3: no hay `v0.0.1` ni despliegues.

### Añadido

#### Para el usuario

- **Paleta de captura** con `Ctrl+K`, con `/` (desactivable en Ajustes) y, en móvil, con la barra fija de abajo. Muestra hasta 8 resultados, «En tu lista», «¿Quizás buscabas…?» y una fila para apuntar a mano. `Intro` apunta en Quiero jugar, `Ctrl+Intro` apunta y deja la paleta abierta, `Alt+Intro` apunta con otro estado y `Mayús+Intro` abre la ficha. Tecleando sin pausa, `Intro` espera hasta 500 ms al resultado de la consulta completa.
- **Búsqueda local en todo el catálogo** de Steam (núcleo `20261029.1`, 197 031 juegos), en un Web Worker: exactos y alias, siglas, romanos ↔ arábigos, nombre en español, CJK, `appid:` explícito y nivel difuso diferido. Mientras se construye el índice, un escaneo lineal da los mismos resultados.
- **Mi lista:** vista «Pendientes» por secciones (Jugando ahora, A continuación, Quiero jugar…) y una vista por estado; filtros de compra y de texto y orden (prioridad, fecha de apuntado o nombre), en la URL.
- **Estados** (Quiero jugar, Jugando, En pausa, Completado y Abandonado) y **marcas** (Platinado, Comprado y Próximo) a dos toques, con fechas automáticas que no se sobrescriben. Platinado marca también Completado. Orden manual desde el menú de la fila.
- **Deshacer:** aviso de 8 s que se pausa con el foco o el puntero, `Ctrl+Z` con hasta 20 niveles y «Deshacer último cambio» en el menú.
- **Ficha básica** (`/juego/<id>`): datos del núcleo; edita estado, marcas, fechas, nota y «Juego en», con Deshacer.
- **Catálogo virtual** con contador, +18 oculto por defecto, filtros en la URL, `Inicio`, `Fin`, `RePág` y `AvPág`, y apuntar con `+` o `(+)`.
- **Juegos manuales** con «Vincular» cuando hay una única coincidencia exacta en el catálogo.
- **Enlaces de Steam pegados en la paleta**, en los seis formatos de la §9.2: apuntan `steam:<appid>`. Si el juego aún no está en el catálogo, queda provisional con el título del *slug* (o «Juego de Steam <appid>») y se completa cuando llega una versión del catálogo que lo trae.
- **Datos en el dispositivo:** IndexedDB con Dexie y `persist()`, y pestañas coherentes entre sí. En Ajustes › Datos:
  - exportar JSON (con lápidas y HLC) y CSV;
  - importar JSON (fusiona; reimportar no duplica) o CSV (solo altas), hasta 10 MB y con copia previa;
  - «Borrar todos mis datos» y exportar el registro de errores.
- **Avisos:** guardado fallido con «Exportar» y «Reintentar» (sin IndexedDB, la app sigue en memoria y lo dice); sin conexión; Safari de iOS sin instalar; y exportar tras 30 días sin copia, aplazable 7 días con «Ahora no» (RNF-08).
- **PWA** que abre sin red tras la primera visita, con un Service Worker propio, el *manifest* en español, un icono propio y el acceso directo «Apuntar juego».
- **Ajustes:** tema (el del sistema, claro u oscuro, sin parpadeo al abrir), +18 visible, `/` y «Acerca de», con la versión, el SHA y el aviso de marca de Valve.

#### Ingeniería

- **`packages/core`**, sin E/S y con un *subpath* por módulo:
  - búsqueda: `normalize`, `catalog-format` (núcleo TSV `#gacat-core v1`, alias y esquema del *manifest*, lectura por trozos con `step(deadline)`), `search` (niveles 0–4, puente de escaneo y construcción incremental `none` → `scan` → `full`), `search-quality` y `bench`;
  - agenda: `entries`, `sync` (HLC, `merge()` con LWW por campo y compactación de la `outbox`), `steam-link` y `schemas` (Zod 4, exportación e importación JSON y CSV).
- **Worker de búsqueda** con el protocolo de la §8.7. Construye en bloques de ≈6 ms que ceden el turno y guarda el catálogo en Cache Storage `gacat-<versión>`. Sin red, usa el último catálogo válido. Un *plugin* de Vite sirve `CATALOG_DIR` en `/catalog-dev/`.
- **Pipeline del catálogo sin clave** (`npm run catalog:build -- --keyless`, pasos 0–5 de la §4.5):
  - cliente HTTP con la política de la §4.7 y contratos Zod;
  - plan B para el nombre base;
  - páginas crudas para reanudar y para volver a derivar sin red (`--from-raw`);
  - informe de cobertura (`--compare`) y puertas de publicación;
  - pruebas sin red sobre respuestas grabadas en `fixtures/steam/`.

  `npm run catalog:frozen` genera el mini-catálogo de 298 juegos de `fixtures/catalog/`.
- **Pruebas:** 536 unitarias (Vitest, con propiedades de fast-check de 1 000 casos) y 108 E2E en Chromium y en WebKit con un iPhone 15 emulado (6 se saltan a propósito). Incluyen axe en cada pantalla, con los dos temas.
- **Calidad de búsqueda**, sobre la copia congelada (`fixtures/catalog-frozen/`, 196 665 juegos): dorado top-1 94,9 % y top-5 99,0 %; exactos 99,9 % en el top 5; prefijos 93,1 % en el top 10. El escaneo y el índice dan las mismas listas.
- **`npm run perf`**, un proyecto de Playwright con su propio puerto (`PERF_PORT`):
  - una página de prueba con el núcleo de búsqueda en el hilo principal y CPU ×4;
  - la app real con 500 entradas: LCP, INP, `ui:feedback`, `capture:palette-to-confirm`, `app:list-visible`, `search:ready` y tareas largas atribuidas con Long Animation Frames (traza con `PERF_TRACE=1`);
  - la comprobación de que CDP no estrangula el Worker dedicado.
- **Puerta de tamaño** (`npm run size`, al final de `npm run check`): JS inicial ≤150 KB y chunk de entrada del Worker ≤40 KB, en brotli 11. Hoy son 114,9 KB y 32,7 KB. También falla si el *build* de producción lleva la página de prueba de `perf`.
- **Rendimiento:**
  - filas de Mi lista con `content-visibility: auto` y paleta sin maquetación forzada: la pulsación sin estrangular baja de 30 a 21 ms de p95 (29-10-2026);
  - *builder* hasta `scan` más rápido: con ×4, de ≈2,2 s a 1,55–1,64 s;
  - fuentes de reserva CJK y emoji calentadas en ratos ociosos: su primera maquetación baja de 30–130 ms a ≤4 ms.
- **Monorepo** (M0, pasos 1–3) con npm *workspaces* y versiones exactas: TypeScript 7.0.2, Biome 2.6.4, Vitest 5.0.5, Playwright 1.64.1, Vite 8.3.5 + React 19.3.1 y `wrangler` 4.155.0, con `npm run setup` y `npm run check`. Biome vigila las fronteras de la §14.3 con `noRestrictedImports` por carpeta y `noUndeclaredDependencies`.
- **ADR** 001 (arquitectura), 002 (stack y repositorio), 004 (datos del usuario) y 005 (búsqueda en un Web Worker), aceptados, y 006 (alcance y formato del catálogo), propuesto. El índice está en `docs/adr/README.md` y las mediciones, en `docs/medidas/`.

#### Estado de los criterios de aceptación

| CA | Estado | Evidencia |
|---|---|---|
| CA1.1 Completo | Cumplido | `catalog:build --keyless` del 29-10-2026: 197 031 juegos y todas las puertas. Los 225 juegos del volcado que faltan tienen su motivo (ADR-006) |
| CA1.2 Listable | Cumplido en Chromium; falta el Android | `catalog.spec` y `full-catalog.spec` (a mano, con 197 031 filas) |
| CA1.3 Buscable | Cumplido | Puertas de `core` sobre la copia congelada (`npm test`; el CI está aplazado) y en cada `catalog:build` |
| CA1.4 Apuntar en <3 s | Cumplido en escritorio y en móvil emulado; falta el Android | E2E «apuntar 5 juegos» (mediana ≤3 s); `perf`: p50 de 1 265,6 ms |
| CA1.5 Rendimiento | Cumplido | `npm run perf`, entero en verde (`docs/medidas/perf-m1-20261030.md`), y puerta de tamaño. La pulsación de escritorio va justa: 31,2 ms frente a 33,3 |
| CA1.6 Estados y marcas | Cumplido | `list.spec` y `agenda-dexie.spec` (≤2 toques, `ui:feedback` ≤100 ms); `undo()` probado como propiedad |
| CA1.7 Carrera de Intro | Cumplido | `palette.spec`: Intro con `delay: 0` y `Ctrl+Intro` |
| CA1.8 Sin red | Cumplido en Chromium | `search.spec`, `agenda-dexie.spec` y `pwa.spec`, sin red tras la primera visita |
| CA1.9 Datos | Cumplido | `data.spec` y `links.spec`; propiedades de exportar → importar en `core` |
| CA1.10 Accesibilidad | Parcial: falta NVDA | `a11y.spec` (axe) y la captura solo con teclado en `palette.spec` |
| CA1.11 Puente de búsqueda | Cumplido en el PC; falta el Android | `search.spec` (`scan` → `full` sin perder la consulta); `perf`: escaneo listo en 1 644 ms y p95 de 23,9 ms |
| CA1.12 Ficha básica | Cumplido | `agenda-dexie.spec`, `navigation.spec` y `palette.spec` (`Mayús+Intro`) |

### Cambiado

Respecto al plan 0.2 y al prototipo de búsqueda medido:

- **Presupuesto de escritorio de la pulsación:** ≤16 ms a ≥120 Hz y ≤2 fotogramas por debajo (≈33 ms a 60 Hz); con ×4 sigue en ≤50 ms (`DECISIONES.md` §10.17). Chromium retiene la respuesta del Worker hasta el primer fotograma tras la tecla. Cambian RNF-02, la §8.9, la §12.4, CA1.5 y ADR-005, y `npm run perf` mide la frecuencia con `requestAnimationFrame`.
- **Pintado y estilos** (§10.18): la interfaz pinta desde una agenda en memoria con `useSyncExternalStore` y guarda en Dexie después del fotograma. Los estilos son hojas CSS normales con *tokens*, una por pantalla. Cambian D-02, D-03, la §6.1, la §9.5 y la §14.
- **App de escritorio:** la app para Windows (Tauri 2, `Ctrl+Mayús+Espacio`) pasa de Fase 2 a M3 (§10.16). No forma parte de esta versión.
- **`merge()`:** reenvía todo el estado del juego manual cuando cambia `mergedInto` (§7.4 y ADR-004). Sin eso, el resultado dependía del orden de llegada de las operaciones.
- **Búsqueda:** los niveles 1 y 2 reúnen siempre `limit` filas nuevas (§8.3). `normalize` quita también los apóstrofos después de NFKD, para ser idempotente («ŉ»).
- **Herramientas:** Biome 2.6.4 y `wrangler` 4.155.0 en lugar de 2.6.3 y 4.154.0, y `@tanstack/react-virtual` 3.14.24. `core.longpaths` y `core.autocrlf` van en la configuración del repositorio, no en la global (§13.2).

### Eliminado

- `dexie-react-hooks`, que no se llegó a usar: `useLiveQuery` pintaría lo guardado y no lo pulsado (§10.18).
- CSS Modules, del plan.

### Seguridad

- **CSP de `ga-web`** (§11.3), aplicada en `vite preview`: los E2E fallan ante una violación. Para cumplirla, Zod va en modo `jitless`, el Service Worker se registra sin *scripts* en línea y no hay `<select>` nativo, porque en WebKit viola `style-src 'self'`.
- **Clave de Steam:** el catálogo de M1 se construye sin clave. El pipeline solo lee `STEAM_WEB_API_KEY` del entorno o de `.env.local`, que git ignora. `fixtures:record` borra y falla ante cualquier fichero grabado que contenga la clave, algo con su forma o la cabecera `x-webapi-key`. La búsqueda de la clave en el *build* llega con el CI.
- **Catálogo:** el Worker valida el *manifest* con su esquema y comprueba el sha256 de cada fichero con WebCrypto. La firma del *manifest* llega en M2.
- **CSV:** las celdas que empiezan por `=`, `+`, `-` o `@` llevan `'` delante (inyección de fórmulas). La importación JSON rechaza las HLC más de 5 min por delante.
- **Conocido:** `npm audit` da 4 avisos leves de `deepmerge`, que llega a través de `workbox-build` y solo se usa en el *build*. No se ha tocado, porque la versión que propone npm (`workbox-build` 5.1.4) rompe cosas.

### Pendiente

- **Android de referencia:** faltan las mediciones en el dispositivo (CA1.2, CA1.4, CA1.11 y RNF-02). La §15.4 permite cerrar M1 con `npm run perf` y pasarlas a M3 con un *issue*. Si el Intro pasa de 50 ms en ese dispositivo, la §9.5 prevé virtualizar Mi lista por secciones.
- **Pasada con NVDA** de apuntar → cambiar estado → Deshacer (CA1.10): no se ha hecho.
- **M0, pasos 4–8, aplazados:** CI (`ci.yml`), despliegues de `ga-web` y `ga-catalog`, comprobaciones «a verificar en M0», ADR-003 y `v0.0.1`. Por eso aún no se ha probado nada en `ga-web`: los E2E y `perf` usan `vite preview` y `/catalog-dev/`.
- **Catálogo sin clave** (ADR-006): faltan ≈204 juegos bloqueados en España, que se pueden apuntar pegando el enlace, y ≈750 nombres traducidos no tienen su nombre base. Se corrige en M2 con `GetAppList`.
- **Fuera de M1** (§15):
  - M2: pipeline diario, portadas, ficha completa y vista Próximos;
  - M3: índice persistido, núcleo de arranque, atajos de una tecla, gestos, «Compartir» y la app de escritorio;
  - M4: sincronización.
