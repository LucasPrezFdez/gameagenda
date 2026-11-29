# Decisiones cerradas para redactar `prototipe.md`

**Fecha:** 28-10-2026 · **Estado:** cerradas por el arquitecto (el usuario pidió «decide tú»).
**Para quién:** para cada redactor de una sección de `prototipe.md`. Este documento **manda** sobre cualquier fuente anterior (investigación, líneas paralelas, panel, borradores). Si una fuente lo contradice, se sigue este documento. Si crees que una decisión es un error grave, **no la cambies en tu sección**: aplícala y explícalo en `deviations_from_brief` de tu respuesta.

---

## 1. Lo que pidió el usuario (literal; es la vara de medir)

1. «quiero crear una app que funcione a modo de agenda. En ella obviamente tiene que poderse listar todos los juegos que haya en steam para empezar. Realiza un estudio de como hacerlo de manera profesional, decide tu. Crea el plan en un prototipe.md.»
2. «ten en cuenta que la principal funcion de la app va a ser apuntar juego que quieras jugar. Tambien tendras las opciones de poner juegos que has completado, platinado, comprado, etc. Tiene que ser rapida y agil»

Consecuencia: **apuntar un juego en segundos** es lo primero; los estados son lo segundo; la velocidad es un requisito duro; el catálogo completo de Steam es el punto de partida; otras plataformas llegan después.

---

## 2. ADR-001 — Arquitectura del prototipo: PWA local-first con catálogo estático (ACEPTADA)

**Contexto:** captura rápida en móvil y escritorio; ≈196 600 juegos de Steam; las APIs de Steam no envían CORS; la Web API key es confidencial; los endpoints sin clave no están documentados; un solo desarrollador en Windows 11 sin Docker.

**Opciones evaluadas** (tres propuestas independientes puntuadas por tres evaluadores con criterios distintos):

| Evaluación | A · PWA local-first + snapshot estático | B · Tauri 2 nativo | C · Cuentas + sync desde el día 1 | Orden |
|---|---|---|---|---|
| Velocidad y UX de captura | **48** | 45 | 45 | A > C > B |
| Viabilidad para una persona en este PC | **42** | 25 | 29 | A > C > B |
| Robustez, cumplimiento y futuro | 42,5 | 44 | **48** | C > B > A |

Fallos fatales: B no permite apuntar desde el móvil hasta muy tarde y obliga a mantener dos clientes; C exige un backend multiusuario antes de poder apuntar el primer juego; A, tal como estaba escrita, importaba datos de Steam sin autenticar al usuario (corregido: login OpenID obligatorio antes de cualquier llamada por usuario, en Fase 2).

**Decisión:** **A**, con injertos de B y C:
- de B: rigor de búsqueda (orden de normalización, niveles de *ranking*, alias), ids naturales, `manifest.json` como plano de control (firma ed25519 y *kill switches*);
- de C: contratos de respuesta, puertas de publicación con consultas de humo, credencial de dispositivo en cookie `__Host-` `HttpOnly`, una sola función `merge()` compartida y sincronización ligera **dentro del prototipo** (último hito, M4);
- de A: catálogo estático con *hash* de contenido, *shards* de detalles, coste 0 €.

**Consecuencias:** buscar y apuntar funcionan **sin red** tras la primera visita; un único cliente web para móvil y escritorio; Steam nunca está en el camino crítico; coste 0 €/mes; no hay atajo global del sistema en Windows hasta la app de escritorio con Tauri, que llega en M3 (§10.16); iOS no tiene *Web Share Target* (se cubre con «Pegar enlace» y, en M4, un Atajo de iOS que envía a un buzón).

---

## 3. Decisiones

**D-01 Plataforma.** PWA instalable (Android, iOS, escritorio) con un solo código. Sin servidor propio hasta M4, salvo *hosting* estático. Tauri 2 es un envoltorio de la misma web, con atajo global `Ctrl+Mayús+Espacio`, nunca un segundo motor. Llega en M3, no en Fase 2 (§10.16).

**D-02 Framework.** **React 19.3.1 + Vite 8.3.5 como SPA**, TypeScript 7.0.2. **Sin SvelteKit** (motivos: `svelte-check` exige TypeScript 6 porque TS 7.0 no tiene API hasta la 7.1; Kit 3 deja obsoletos muchos tutoriales; cinco pantallas no necesitan meta-framework). **Sin librería de enrutado**: un *router* propio mínimo sobre la History API. Rutas: `/` (Mi lista), `/catalogo`, `/juego/<id>` (por ejemplo `/juego/steam:730`), `/ajustes`, `/apuntar` (abre la paleta; atajo del *manifest*) y `/share` (destino de «Compartir»). Estilos: CSS nativo con variables (*tokens*), una hoja por pantalla, sin CSS Modules; sin Tailwind. Estado: una agenda en memoria con `useSyncExternalStore` + estado local de React, sin `useLiveQuery` (§10.18); sin Redux ni similares. El presupuesto de JS inicial está en la §5 de este documento (≤150 KB brotli, medido).

**D-03 Datos del usuario en el cliente.** **Dexie 4.4.7** (IndexedDB), sin `dexie-react-hooks` (§10.18). **No** se usa SQLite WASM en el cliente. El modelo relacional (SQL) es la referencia lógica y el esquema de **D1** (SQLite) del servidor en M4. Tablas Dexie: `entries`, `outbox`, `settings`, `meta` (versión de catálogo, índice persistido, etc.). `navigator.storage.persist()` en la primera escritura; exportación/importación JSON (con marcas HLC) y CSV desde M1.

**D-04 Identificadores naturales.** Una entrada por juego y usuario. `id` = clave del juego:
- `steam:<appid>` (entero sin decimales; ojo: no construirlo a partir de un `REAL`);
- `manual:<uuidv7>` para juegos que no están en el catálogo;
- en el futuro `igdb:<id>` solo para juegos que no estén en Steam.
Dos dispositivos que apuntan el mismo juego sin conexión convergen en la misma fila. **Vincular** un juego manual con Steam = fusionar sus campos en `steam:<appid>` (LWW por campo) y dejar el manual como lápida con `mergedInto: "steam:<appid>"`. Nunca se vincula automáticamente por similitud; solo se **propone** cuando hay exactamente una coincidencia exacta tras normalizar («Hades» ≠ «Hades II»).

**D-05 Estados y marcas (modelo de producto).**
- **Estado** (exclusivo, siempre hay uno). Identificadores en inglés, etiquetas en español:
  `want_to_play` «Quiero jugar» (por defecto) · `playing` «Jugando» · `on_hold` «En pausa» · `completed` «Completado» · `dropped` «Abandonado».
- **Marcas** (independientes, un toque): `platinum` «Platinado» · `owned` «Comprado» · `next` «Próximo» (fija el juego en «A continuación», arriba de Quiero jugar). Se guardan como registro abierto `flags`, para añadir marcas propias (el «etc.» del usuario) sin migraciones; la interfaz de marcas personalizadas llega en Fase 2.
- **Reglas:** marcar Platinado ⇒ si el estado no es Completado, pasa a Completado (con Deshacer) y fija `completedAt` si estaba vacío. Quitar Platinado no cambia el estado. Cambiar después el estado (rejugar → Jugando) **no** quita Platinado.
- **Fechas automáticas y editables:** `addedAt`; `startedAt` (la primera vez que pasa a Jugando); `completedAt` (la primera vez que pasa a Completado; no se sobrescribe); `platinumAt` (al marcar). **No se inventan fechas** para Comprado: `ownedAt` queda vacío salvo que el usuario la ponga.
- **Otros campos:** `note` (texto libre), `platform` «Juego en» (opcional; lista cerrada: PC, Steam Deck, PS5, PS4, Xbox Series, Xbox One, Switch 2, Switch, Móvil, Otra), `rank` (orden manual dentro de Quiero jugar; los juegos nuevos entran **al final**), copia de `title` y de la portada (para pintar Mi lista sin catálogo).
- **Sin diálogos de confirmación:** cambios optimistas + aviso con «Deshacer» (8 s, se pausa con foco o puntero) + `Ctrl+Z` con varios niveles en escritorio. Solo se confirma «Borrar todos mis datos».

**D-06 Preparado para sincronizar desde M1.** Cada entrada lleva marcas **HLC por campo** y cada cambio se añade a `outbox` (`opId` uuidv7, `entryId`, `field`, `value`, `hlc`). Borrar = lápida (`deletedAt` + HLC). `merge()` vive en `packages/core`, es **LWW por campo** y repara invariantes de forma determinista (la regla Platinado ⇒ Completado se evalúa con los relojes). La importación JSON pasa por el mismo `merge()`. El transporte de sincronización llega en M4.

**D-07 Pipeline del catálogo** (Node 24, sin dependencias salvo **Zod 4.6.7** para los contratos; se ejecuta igual en el PC y en GitHub Actions):
1. **Columna vertebral (con clave):** `IStoreService/GetAppList/v1`, `include_games=true`, `max_results=50000`, clave en la cabecera `x-webapi-key` → ≈4 llamadas. Es la lista autorizada y no depende de la región.
2. **Enriquecimiento masivo (sin clave):** una pasada diaria de `IStoreQueryService/Query` (`sort=2`, `count=1000`, `start` += 950 con solapamiento de 50, contexto `spanish`/`ES`, `data_request` con release, assets, reviews y basic info) → ≈207 llamadas. Medido el 28-10-2026: 1 000 juegos por página, 688 687 B sin comprimir / 63 251 B gzip, 1,4 s, solo con `data_request` vacío.
3. **Huecos y clasificación (sin clave):** `IStoreBrowseService/GetItems` (lotes ≤200, `include_best_purchase_option=false`) para los `appid` de (1) que no devuelve Query (primero ES, luego US) y para los que desaparecen respecto al estado anterior: `unlisted:true` → **Retirado** (se conserva con insignia y va el último); `success 15` + `appid 0` → se elimina; bloqueado por región → se conserva.
4. **Normalizar y construir** los ficheros de D-08.
5. **Puertas (si falla una, no se publica y se abre un *issue*):** ≥190 000 juegos y −2 %/+5 % respecto a la versión anterior; ≤1 % de nombres cambiados; `appid` centinela (730, 570, 1245620, 1086940, 367520); sin `appid` duplicados ni nombres vacíos; tamaño máximo del núcleo; **consultas de humo** sobre el índice construido («hollow knight» → 367520 en el puesto 1; «baldurs gate» → 1086940 entre los 3 primeros; «counter strike» → 730; «elden» → 1245620 entre los 3 primeros). Si falla solo el enriquecimiento, se publican los nombres con el último enriquecimiento conocido y `enrichmentAgeDays` crece.
6. **Publicar** con `wrangler deploy` del Worker `ga-catalog`, guardar el estado y avisar a un *dead-man switch* (healthchecks.io).
- **Estado entre ejecuciones:** `state/master.ndjson.gz` (appid, nombre, `last_modified`, `price_change_number`, clasificación, último enriquecimiento) como *asset* de una *Release* de GitHub (`catalog-state`), con las 7 últimas copias.
- **Calendario:** diario a las 05:17 Europe/Madrid (clave `timezone` del `schedule`) + `workflow_dispatch`. Una ejecución a la vez. Si los *runners* compartidos reciben 429, la ejecución se puede lanzar desde el PC con el mismo comando.
- **Política HTTP:** un único *worker*, ≤0,4 peticiones/s, *backoff* exponencial con *jitter* y pausa global ante 429; reintentos limitados ante 5xx; 403 con clave → parar y alertar.
- **Presupuesto:** ≈4 + ≈207 + ≈20 ≈ **230 llamadas/día** (0,23 % del límite de 100 000), ≈10–15 min.
- **Sin clave (M1 o si la revocan) = plan B:** la enumeración sale de la pasada de Query (que ya recorre todo el catálogo sin clave) y se contrasta con el volcado `jsnli/steamappidlist` **solo en desarrollo**. La clave hace falta a partir de M2 para la columna vertebral documentada.

**D-08 Formato publicado del catálogo** (Worker `ga-catalog`, ficheros inmutables con *hash* en el nombre salvo el *manifest*):
- `manifest.json` (`Cache-Control: no-cache`): `version` (`AAAAMMDD.N`), `generatedAt`, recuentos, para cada fichero su ruta + `sha256` + tamaño, `enrichmentAgeDays`, `minClientVersion`, `killSwitches` (p. ej. `covers`, `details`) y **firma ed25519** sobre el JSON canónico, verificada con una clave pública incluida en la app.
- `core.<hash>.tsv`: una cabecera (`#gacat-core v1`, versión, columnas) y una fila por juego **ordenada por rango estático** (popularidad descendente), de modo que el orden de las filas es el desempate de la búsqueda. Columnas: `appid`, `name` (nombre base), `nameEs` (solo si difiere), `flags` (bits: próximamente, acceso anticipado, adulto [descriptores 3 o 4], gratis, retirado, fecha por confirmar), `year`, `pop` = `min(63, floor(2·log2(reseñas+1)))`. Las claves normalizadas se calculan en el cliente.
- `recent.<hash>.tsv`: altas y renombrados de los últimos 14 días respecto al núcleo vigente (mismas columnas). El cliente lo aplica siempre.
- `aliases.<hash>.tsv`: `alias` → `appid` (lista curada en el repo + siglas generadas para los ≈5 000 juegos con más reseñas: cs2, rdr2, gta5, ff7…).
- `details/<nnnn>.<hash>.json`: 1 024 *shards* (`fnv1a32(appid) mod 1024`) con, por `appid`: `asset_url_format` y nombres de fichero de `library_capsule` y `header`, fecha de lanzamiento (o texto «Por confirmar»), resumen de reseñas, plataformas y Steam Deck. Un *shard* sin cambios conserva su *hash*.
- **Cliente:** comprueba el *manifest* al arrancar (si han pasado ≥12 h) y al recuperar la conexión; aplica `recent` siempre; vuelve a descargar el núcleo solo si cambió **y** el local tiene más de 7 días, o si el usuario pulsa «Actualizar catálogo». Cada despliegue sustituye el conjunto de ficheros, así que el pipeline **vuelve a incluir los ficheros de la versión anterior** y el cliente, ante un 404, relee el *manifest*.
- **Contenido:** solo tipo juego (0), incluidos «próximamente» y gratuitos; contenido adulto (descriptores 3 o 4) **oculto por defecto** con opción en Ajustes; **sin DLC** en el prototipo (Fase 2: DLC notables por umbral de reseñas, con insignia «DLC»); retirados conservados con insignia; lista negra **exacta** de basura (`TestApp`, `UNTITLED`…; nunca por prefijo, por «Untitled Goose Game»); SKU regionales duplicados → se prefiere el visible en ES.

**D-09 Búsqueda instantánea** (en un *Web Worker* de módulo; nunca en el hilo principal):
- **Normalización** (idéntica en pipeline, Worker y tests, con vectores de prueba JSON compartidos): quitar ™ ℠ ® © y **todas** las formas de apóstrofo (' ’ ‘ ʼ) **antes** de NFKD; NFKD; quitar diacríticos; minúsculas; ligaduras (ß→ss, æ→ae, œ→oe, ø→o, ł→l, đ→d); `&` → `and`; resto de signos → espacio; colapsar espacios. Apóstrofos **eliminados**, nunca convertidos en espacio («baldurs gate» debe encontrar Baldur's Gate 3).
- **Claves indexadas:** nombre base, nombre en español, clave sin artículo inicial (the/a/an/el/la/los/las) para «empieza por el título», romanos 1–20 ↔ arábigos como tokens extra (sin tocar «I Am Bread» ni «Mega Man X»: solo romanos aislados tras otra palabra), alias/siglas y bigramas CJK/kana/hangul (6,3 % de los nombres).
- **Índice:** diccionario de tokens ordenado + *postings* en *typed arrays* con los ids en orden de rango estático, *bitsets* precalculados para 1 letra y salida temprana.
- **Niveles de *ranking*:** exacto (o alias exacto) > empieza por el título (con o sin artículo) > todos los tokens como prefijos de palabra > subcadena (solo si hay pocos resultados) > difuso con uFuzzy 1.0.19 («¿Quizás buscabas…?», solo si hay <5 resultados y tras una pausa al teclear). La popularidad **solo desempata dentro de un nivel**. Los «próximamente» no se penalizan; los retirados van al final; +18 oculto por defecto; los juegos ya apuntados se marcan con su estado y no se duplican (no se les da prioridad).
- **Números y `appid`:** un número suelto («2077», «1942») es una búsqueda de título; un `appid` solo se reconoce en un enlace de la tienda o con prefijo explícito (`appid:730`).
- **Carrera de Intro:** cada consulta lleva un número de secuencia; Intro actúa sobre los resultados de la consulta **actual** (espera hasta 500 ms si aún no han llegado) y nunca sobre los de un prefijo anterior.
- **Disponibilidad:** antes de que el índice esté listo se puede apuntar a mano y pegar enlaces; en M3 se persiste el índice construido por versión de catálogo (restauración en ≈0,1–0,4 s) y se añade un núcleo de arranque con los ≈20 000 juegos más populares que se descarga primero.

**D-10 Superficies de captura.**
- Paleta única para apuntar y buscar: `Ctrl+K` o `/` en escritorio; en móvil, barra «Apunta un juego…» fija abajo, al alcance del pulgar. Intro (o tocar la fila entera, ≥56 px) apunta en «Quiero jugar»; `Ctrl+Intro` apunta y sigue apuntando; `Alt+Intro` o pulsación larga abre el selector de estado/marcas; `Mayús+Intro` abre la ficha. En móvil el campo lleva `autocomplete="off"`, `autocorrect="off"`, `autocapitalize="off"`, `spellcheck="false"`, `enterkeyhint="go"` y letra ≥16 px.
- Pegar un enlace de la tienda (`Ctrl+V` en cualquier pantalla) apunta ese `appid`. Si el `appid` no está en el catálogo local, se guarda como **provisional** con el título sacado del *slug* de la URL y se resuelve después (en M4, con la micro-API).
- Android (PWA instalada, Chromium): destino de «Compartir» que apunta al instante con Deshacer, y acceso directo «Apuntar juego» en el *manifest*. iOS: chip «Pegar enlace» y, en M4, un Atajo de iOS que hace POST del enlace compartido a `/api/v1/inbox` con un *token* de solo escritura y revocable.
- **Nunca** atajos con `Ctrl+Alt` ni teclas que necesiten AltGr (teclado español); no se interceptan atajos del navegador salvo `Ctrl+K`.

**D-11 Portadas.** Se cargan del CDN de Valve: `https://shared.akamai.steamstatic.com/store_item_assets/` + `asset_url_format` con `${FILENAME}` sustituido. Cadena: `library_capsule` → `header` → *placeholder* generado (iniciales + color). **Nunca** adivinar rutas antiguas sin *hash*. `loading="lazy"`, tamaño fijo, `referrerpolicy="no-referrer"` y `crossorigin="anonymous"` (el CDN envía CORS: así la respuesta no es opaca y la caché del Service Worker no se dispara de cuota), caché LRU de ≈300 portadas. Interruptor «Cargar portadas» en Ajustes, junto al aviso de que la IP llega a Valve. En los resultados de búsqueda la portada es una mejora progresiva: el texto se pinta primero y nunca se espera a una imagen.

**D-12 Hosting.** Cloudflare **Workers Static Assets**, en `workers.dev` durante el prototipo:
- `ga-web`: la app; se despliega en cada *push* a `main`. En M4 incorpora la micro-API **Hono 4.13.14** en `/api/*` en el **mismo origen** (el *script* solo se ejecuta para `/api/*`; el resto son *assets* estáticos gratuitos). Así la cookie `__Host-` es de primera parte y la CSP usa `connect-src 'self'`.
- `ga-catalog`: los datos del catálogo; los despliega el pipeline a diario. Envía `Access-Control-Allow-Origin` solo para el origen de la app (fichero `_headers`).
- **No** activar la caché de Workers sobre los *assets* (factura peticiones que de otro modo son gratis). Dominio propio: opcional, más adelante.
- Coste del prototipo: **0 €/mes**.

**D-13 Sincronización ligera (M4).** Micro-API en `ga-web` + **D1 en la jurisdicción UE**.
- Sin email ni contraseña. Una «agenda» en el servidor tiene dispositivos emparejados.
- Credencial de dispositivo: cookie `__Host-` `HttpOnly` `Secure` `SameSite=Lax` con un *token* de 256 bits; el servidor guarda solo su *hash*.
- **Emparejar:** un dispositivo ya emparejado genera un *token* de un solo uso (≥128 bits, caduca en 10 min) que se muestra como QR y como texto para copiar; el dispositivo nuevo lo canjea **desde dentro de la app** (en iOS, la app de la pantalla de inicio tiene un almacén de cookies distinto del de Safari). El servidor guarda solo *hashes*. Código de recuperación de 128 bits que se muestra una vez.
- Protocolo: `POST /api/v1/sync` por ida y vuelta (sube las operaciones de `outbox` pendientes y baja los cambios desde la última secuencia del servidor), secuencia por agenda en el servidor y el mismo `merge()` en cliente y servidor. Sincroniza al ganar foco, al recuperar la conexión y al cambiar la visibilidad, en una sola pestaña (Web Locks).
- También en M4: `/api/v1/inbox` (Atajo de iOS) y `/api/v1/resolve/<appid>` (resuelve `appid` desconocidos o retirados con `GetItems` sin clave, con caché).
- Pruebas: propiedades (fast-check) sobre `merge()` y Playwright con dos contextos de navegador.

**D-14 Cuenta de Steam = Fase 2 (después del prototipo).** «Iniciar sesión con Steam» (OpenID 2.0) con `steam-signin` 1.0.5 en el Worker, canje del *ticket* tipo PKCE (por el almacén de cookies separado de iOS) y pruebas con un túnel `cloudflared` (la librería descarta el puerto del *realm*). **Ninguna llamada a Steam por usuario, con o sin clave, antes de un login verificado**; no se importan perfiles pegados. La importación solo **propone** (Comprado desde `GetOwnedGames` excepto `family_shared`; Quiero jugar desde la lista de deseados; Platinado solo como sugerencia por la beta de Achievement Sets) y el usuario confirma. Las respuestas de Steam no se guardan en D1.

**D-15 Privacidad y legal.**
- Nombre neutro «GameAgenda»; sin «Steam» en el nombre ni en el icono; aviso de marca en «Acerca de».
- Sin analítica de terceros ni *cookies* no necesarias → sin banner.
- Aviso de primera capa en cuanto se cargan portadas (M2): la IP llega a Valve (EE. UU.).
- Política completa, aviso legal y registro de actividades (Facilita RGPD) antes del primer probador externo y antes de la sincronización (M4).
- Pantalla «Datos de Steam que guardamos» (qué, dónde —dispositivo, Cloudflare UE, Valve EE. UU. vía CDN— y botón de borrar).
- Al activar la sincronización: declaración de edad ≥14 años (preparada para pasar a 16).
- Retención documentada, incluido D1 Time Travel (7 días en el plan gratuito).

**D-16 Seguridad.** CSP estricta por cabecera (`_headers`) basada en *hashes*, sin `unsafe-inline`; `img-src` limitado a los CDN de Steam; `connect-src 'self'` + el origen de `ga-catalog`. Texto de Steam siempre como texto (nunca HTML inyectado). Zod en cada respuesta de Steam, en cada entrada de la micro-API y en la importación. La clave de Steam solo en un secreto de GitHub y en `.env.local` del PC; el CI falla si el *build* contiene el valor de la clave o la cadena `x-webapi-key`. Versiones exactas (`.npmrc` `save-exact=true`), *actions* fijadas por SHA, Dependabot semanal, *token* de Cloudflare con el mínimo permiso. Rate limiting en todas las rutas sin autenticar de la micro-API (M4).

**D-17 Calidad y CI.**
- GitHub, repositorio **privado** (plan Free): secretos de repositorio (no hay secretos por entorno ni protección de ramas en privado Free) y 2 000 min/mes de Actions.
- Un `ci.yml` de ≤10 min en `ubuntu-latest`: Biome, `tsc`, Vitest, Playwright (Chromium; WebKit en local), puertas de tamaño, búsqueda de la clave en el *build*.
- **Rendimiento:** se mide con Playwright + estrangulamiento de CPU ×4 por CDP y un observador de tareas largas (falla si una tarea del hilo principal supera 50 ms mientras se teclea o se apunta). En CI se informa; la puerta dura es `npm run perf` en local + un Android de gama media real (`chrome://inspect`, *port forwarding* a `localhost`). El iPhone se comprueba por un túnel HTTPS y un panel de rendimiento dentro de la app (p50/p95).
- El CI **nunca** llama a Steam: usa *fixtures* grabados (`STEAM_MODE=fixtures`). Hay un canario diario en vivo dentro del pipeline.
- Trunk-based; Conventional Commits (tipo en inglés, descripción en español); SemVer 0.x por hito; CHANGELOG en español; ADR en formato MADR en `docs/adr/`.

**D-18 Repositorio** (npm workspaces, Node 24.21, sin pnpm):
`apps/web` (SPA + `apps/web/worker/` con la micro-API desde M4) · `packages/core` (normalización, índice y *ranking*, parser de enlaces de Steam, códecs TSV/*shards*, reglas de estados y marcas, HLC y `merge()`) · `pipeline/` (scripts `.ts` ejecutados por Node 24 con *type stripping*) · `fixtures/` (respuestas de Steam grabadas y un mini-catálogo) · `docs/adr/` · `.github/workflows/` (`ci.yml`, `deploy-web.yml`, `catalog.yml`).

**D-19 Idioma.** Código e identificadores en inglés; interfaz, documentación, ADR y CHANGELOG en español de España. La app solo en español en el prototipo (inglés en Fase 2).

---

## 4. Hitos (canónicos: usa estos nombres y este alcance)

| Hito | Objetivo | Alcance resumido | Esfuerzo (días ideales) |
|---|---|---|---|
| **M0** Esqueleto | Que todo se pueda construir, probar y desplegar | Repo, workspaces, Biome, TS, Vitest, Playwright, CI, despliegue de `ga-web` y `ga-catalog` con un *fixture*; pedir la clave de Steam el primer día; comprobaciones «a verificar en M0» (compresión del TSV, `_headers` y CORS también en los 404, campos de Query sin `basic_info`, estrangulamiento del Worker, importación de la clave Ed25519) | 2–3 |
| **M1** Apuntar | Catálogo completo de Steam buscable y listable + apuntar en «Quiero jugar» en <3 s | Snapshot construido en el PC (D-07 sin clave); Worker de búsqueda con niveles y puente de escaneo; paleta; Mi lista con estados y marcas de un toque y Deshacer; ficha básica; Catálogo con lista virtual de todos los juegos y contador; juego manual; pegar enlace; exportar/importar; `persist()`; arnés de rendimiento y E2E | 9–12 |
| **M2** Catálogo vivo | Catálogo diario automático y portadas | Pipeline en GitHub Actions con clave, puertas, *manifest* firmado, *kill switches*, *shards* de detalles; portadas y ficha; aviso de privacidad de primera capa; *dead-man switch* | 4–5 |
| **M3** Rápida y ágil | Cumplir los presupuestos en dispositivos reales y multiplicar las vías de captura | Índice persistido, núcleo de arranque, atajos de teclado completos, gestos móviles, destino de «Compartir» y accesos directos, pegar en cualquier pantalla, panel de rendimiento, accesibilidad WCAG 2.2 AA, medición en el Android de referencia y en iPhone; app de escritorio para Windows (Tauri 2, `Ctrl+Mayús+Espacio`; §10.16) | 4–6 |
| **M4** Sincronización | Una sola agenda en el móvil y el PC, y copia fuera del dispositivo | Micro-API Hono + D1 UE, emparejamiento, `sync`, buzón para el Atajo de iOS, resolución de `appid` desconocidos, código de recuperación, política de privacidad completa | 4–6 |
| **Fase 2** | Después del prototipo | Steam OpenID + importación; IGDB y otras plataformas; DLC notables; marcas propias; avisos de lanzamiento; inglés | — |

Total del prototipo (M0–M4): **23–32 días ideales** de una persona (día ideal ≈6 h; ajustado el 28-10-2026 por el alcance añadido en la §10 y el 29-10-2026 por la app de escritorio, §10.16).

---

## 5. Cifras canónicas (usa estas; si citas otra, di de dónde sale)

| Dato | Valor |
|---|---|
| Juegos de Steam (GetAppList, volcado del 27-10-2026) | **196 595** (18 sin nombre → 196 577 útiles) |
| Juegos según Query (28-10-2026) | 196 621 en US (≈133 882 publicados + ≈62 686 próximamente + 53 en ningún estado); 196 615 en ES |
| DLC | 63 919 (GetAppList) / 63 079 (Query) — fuera del prototipo |
| Juegos solo para adultos (descriptor 3) | ≈9 700 |
| Cambios de juegos al día | ≈3 300 |
| Índice `[appid, nombre]` de todos los juegos | 5,98 MB JSON · 2,64 MB gzip · **1,91 MB brotli** (TSV: 1,80 MiB brotli) |
| Búsqueda (Node 24, este PC) | índice de prefijos **0–0,3 ms**/consulta (construcción 220–330 ms, ≈16 MiB); escaneo por subcadena 7–14 ms; uFuzzy ≈5 ms; Fuse.js ≈394 ms (descartado); FlexSearch/Orama/MiniSearch 67–316 MB de *heap* (descartados) |
| Búsqueda en navegador (Edge 156, núcleo real de 196 665 juegos, medido el 28-10-2026; **sustituye a la medición anterior del escaneo**) | Índice D-09, pulsación p95: **2,1 / 8,7 / 17 ms** (×1/×4/×10, hilo principal); listo en 0,86 / 4,56 / 11,4 s; restaurar el índice persistido 0,15 / 0,55 / 1,37 s; ≈40 MiB. Escaneo lineal: p95 9,3 / 42 / 96 ms; listo en 0,41 / 1,72 / 3,55 s. Calidad del índice: dorado (98) top-1 94,9 % y top-5 98,0 %; 2 000 exactos 99,9 % en top-5; prefijos de 4 letras 93,7 % en top-10 |
| Presupuestos | tecla → resultados **≤50 ms p95** en el Android de referencia (CPU ×4 en CI) y, en escritorio, ≤16 ms a ≥120 Hz y ≤2 fotogramas por debajo (§10.17); toque → respuesta visible **≤100 ms**; **INP p75 ≤200 ms**; **LCP ≤2,5 s**; reinicio con caché ≤2 s (Mi lista visible ≤1 s); apuntar un juego **p50 ≤3 s** (desde abrir la paleta hasta ver la confirmación); búsqueda lista ≤1,5 s tras la primera carga (M3) |
| JS inicial (medido hoy con Vite 8.3.5, *build* de producción) | React 19.3.1 + React DOM solos: 219,6 KB sin comprimir · 67,7 KB gzip · **58,5 KB brotli**. Con Dexie 4.4.7 + `dexie-react-hooks` + `@tanstack/react-virtual`: 353,4 KB · 108,6 KB gzip · **94,5 KB brotli** |
| **Presupuesto de JS** | JS inicial (lo necesario para pintar Mi lista y abrir la paleta) **≤150 KB brotli**; Worker de búsqueda en un *chunk* aparte **≤40 KB brotli**; Catálogo (con `@tanstack/react-virtual`), Ajustes, exportar/importar y uFuzzy en *chunks* diferidos. Puerta de tamaño en CI. (Un objetivo de ≤100 KB gzip es inalcanzable con React + Dexie: la base ya pesa 108,6 KB gzip.) |
| Pipeline | ≈230 llamadas/día, ≤0,4 peticiones/s, ≈10–15 min |
| Coste | 0 €/mes en el prototipo |

---

## 6. Stack con versiones exactas (comprobadas en npm el 28-10-2026)

| Pieza | Versión |
|---|---|
| Node.js (LTS de mantenimiento hasta 2028-04-30) | 24.21.0 (Node 26 es Active LTS desde hoy: migración posterior) |
| npm (workspaces) | 11.19 |
| TypeScript | 7.0.2 (6.0.3 solo si alguna herramienta necesita la API del compilador) |
| React / React DOM | 19.3.1 |
| Vite / `@vitejs/plugin-react` | 8.3.5 / 6.1.2 |
| `vite-plugin-pwa` (modo `injectManifest`) / `workbox-window` | 2.0.0 / 7.4.1 |
| Dexie | 4.4.7 |
| `@tanstack/react-virtual` | 3.14.24 |
| `@leeoniya/ufuzzy` | 1.0.19 |
| Zod | 4.6.7 |
| `uuid` (v7) | 14.0.3 |
| Hono (M4) / `wrangler` / `@cloudflare/workers-types` | 4.13.14 / 4.155.0 / 5.20261028.1 |
| `steam-signin` (Fase 2) | 1.0.5 |
| Biome | 2.6.4 |
| Vitest / fast-check | 5.0.5 / 4.10.2 |
| Playwright (`@playwright/test`) | 1.64.1 |
| Tauri CLI (M3) | 2.12.4 |

Compatibilidades comprobadas: `vite-plugin-pwa` 2.0.0 admite Vite 8; `@vitejs/plugin-react` 6.1.2 y Vitest 5.0.5 requieren Vite 8; `@tanstack/react-virtual` admite React 19. No usar `@cloudflare/vitest-pool-workers` (su última versión requiere Vitest 4): la micro-API se prueba con `app.request()` de Hono sobre Vitest 5. No usar InstantDB (cierra su nube el 2027-08-31) ni `passport-steam` (sin publicar desde 2023). Prisma no se usa.

---

## 7. Nombres canónicos (glosario)

- **GameAgenda** (la app) · **Mi lista** (pantalla principal; vista por defecto «Pendientes») · **paleta** (buscador para apuntar, `Ctrl+K`) · **Catálogo** (todos los juegos de Steam) · **ficha** (detalle de un juego) · **Ajustes**.
- **entrada** (un juego en la agenda del usuario) · **estado** · **marca** (Platinado, Comprado, Próximo) · **juego manual** · **juego provisional** (`appid` pegado que aún no está en el catálogo local).
- **pipeline del catálogo** · **núcleo** (`core`) · **recientes** (`recent`) · **alias** · ***shards* de detalles** · ***manifest*** · ***kill switch*** · **puertas de publicación** · **consultas de humo**.
- **micro-API** (`/api/v1/*` en `ga-web`, desde M4) · **emparejar** un dispositivo · **buzón** (`/api/v1/inbox`) · **código de recuperación**.
- Hitos: **M0, M1, M2, M3, M4** y **Fase 2**. No uses P0/P1/P2 ni otros nombres de fase.

---

## 8. Guía de estilo para `prototipe.md`

- **Español de España**, tono profesional e impersonal en el plan («se usa», «la app hace»); la interfaz y los ejemplos de *microcopy* tutean al usuario.
- Tipografía: comillas «», coma decimal (1,91 MB), espacio como separador de millares (196 600; 3 300), unidades con espacio (50 ms, 100 %), fechas `DD-MM-AAAA` en el texto. Distingue MB de MiB cuando importe.
- Identificadores técnicos, rutas, endpoints y código en inglés y entre comillas invertidas. Nombres de teclas como en el teclado español: Intro, Mayús, Supr, Ctrl, Alt.
- **Prohibido** en el texto final: referencias internas del proceso de planificación (T1, T2, T3, T4, «línea», «track», «juez», «panel» como jerga interna, «brief», «borrador», «workflow», «agente», «DECISIONES.md») y rutas temporales (`AppData\Local\Temp`, *scratchpad*). En la §5 sí se puede contar que se evaluaron tres arquitecturas con tres criterios.
- Cada dato tiene **una sección «hogar»**; las demás remiten a ella con «(ver §7.3)». No repitas tablas enteras de otras secciones.
- Prefiere tablas y listas a la prosa larga. Diagramas en Mermaid (`flowchart`, `sequenceDiagram`, `erDiagram`, `stateDiagram-v2`). *Wireframes* en ASCII dentro de bloques de código de ≤78 columnas.
- Cada fichero empieza por `## N. Título` y sus subsecciones son `### N.M Título`. No incluyas índice general ni título de documento.
- Para afirmaciones factuales sobre Steam, normativa o librerías, cita la fuente (URL) en línea o al final de la subsección; las de la investigación del 28-10-2026 se pueden marcar «(verificado el 28-10-2026)».
- Lo que no se ha comprobado se marca como «**a verificar en M0**» (o en el hito que toque), nunca como hecho.

---

## 9. Reparto de secciones (cada redactor escribe **solo** sus ficheros en `docs/planificacion/secciones/`)

| Fichero | Sección | Tamaño orientativo | Fuentes principales |
|---|---|---|---|
| `02-vision.md` | §2 Visión, principios y objetivos medibles | ≤5 KB | §1 de este documento; `investigacion/03b-producto-ux-y-stack-resumen.txt`; `lineas-paralelas/T1-*.revisado.md` (§0) |
| `03-requisitos.md` | §3 Requisitos (RF/RNF con ids, MoSCoW por hito, modelo de estados con diagrama) | ≤10 KB | T1, T2 y T4 revisados; D-05; §4–5 de este documento |
| `04-estudio-steam.md` | §4 Estudio: cómo obtener todos los juegos de Steam | ≤13 KB | `borradores/04-steam-data.md` (adaptar a D-07/D-08); `investigacion/01-*.txt` |
| `05-arquitectura.md` | §5 Arquitectura (diagramas, flujos, alternativas evaluadas, ADR-001 y lista de ADR) | ≤14 KB | §2–3 de este documento; `panel-arquitectura/*.json` |
| `06-stack.md` | §6 Stack con versiones | ≤6 KB | §6 de este documento; `panel-arquitectura/*.json` |
| `07-modelo-datos.md` | §7 Modelo de datos (modelo lógico, esquema Dexie, HLC/outbox/`merge()`, formatos del catálogo, DDL de D1 para M4) | ≤14 KB | `lineas-paralelas/T2-*.revisado.md`; D-03–D-08, D-13 |
| `08-busqueda.md` | §8 Búsqueda instantánea | ≤12 KB | benchmark revisado (`lineas-paralelas/T3-*.revisado.md`, se genera ahora); D-09 |
| `09-ux.md` | §9 UX y pantallas | ≤18 KB | `lineas-paralelas/T1-*.revisado.md`; D-05, D-10, D-11 |
| `10-cuenta-steam.md` | §10 Integración con la cuenta de Steam (Fase 2) | ≤6 KB | `borradores/10-steam-account.md`; `investigacion/02-*.txt`; D-14 |
| `11-seguridad-privacidad.md` | §11 Seguridad, privacidad y cumplimiento | ≤8 KB | `borradores/11-legal.md`; `investigacion/02-*.txt`; D-12–D-16 |
| `12-calidad-ingenieria.md` | §12 Calidad e ingeniería | ≤8 KB | `lineas-paralelas/T4-*.revisado.md`; D-16, D-17 |
| `13-entorno-desarrollo.md` | §13 Entorno de desarrollo en este PC | ≤5 KB | T4 revisado; `ESTADO-SESION.md` §3 |
| `14-estructura-repo.md` | §14 Estructura del repositorio | ≤4 KB | D-18; T4 revisado |
| `15-roadmap.md` | §15 Roadmap e hitos con criterios de aceptación | ≤12 KB | §4 de este documento; T4 revisado |
| `16-riesgos.md` | §16 Riesgos y mitigaciones | ≤6 KB | T4 revisado; riesgos del panel |
| `17-multiplataforma.md` | §17 Multiplataforma (Fase 2) | ≤4 KB | `borradores/17-future.md`; `investigacion/02-*.txt` |
| `18-preguntas-abiertas.md` | §18 Preguntas abiertas | ≤4 KB | `ESTADO-SESION.md` §7; preguntas abiertas que estas decisiones no resuelven |

La §1 (Resumen ejecutivo) y la §19 (Referencias) se escriben al final, cuando estén todas las demás.

**Nota sobre el JS inicial:** el presupuesto es el de la §5 de este documento (medido el 28-10-2026). Su hogar en `prototipe.md` es la §6; las demás secciones remiten a ella.

---

## 10. Ajustes tras la redacción (28-10-2026, 13:00) — mandan sobre lo anterior

Resueltos a partir de las mediciones y de los conflictos detectados entre secciones:

1. **Ranking (D-09):** se adopta la variante medida. El **nivel 0 (exacto o alias exacto) va siempre primero**; los niveles 1 y 2 se ordenan juntos por `pop + 6` (nivel 1) y `pop + 0` (nivel 2), con el orden de filas como desempate; después van el nivel 3 (subcadena) y el 4 (difuso). Medido: «wukong» pasa del puesto 12 al 2; dorado top-1 94,9 % y top-5 99,0 %; exactos 99,9 %; prefijos 93,2 %. El modo estricto queda como alternativa documentada. Umbrales de los niveles 3 y 4: los de la §8.4 de `prototipe.md`.
2. **Puente de búsqueda en M1 (D-09):** mientras el índice se construye (4,56 s con CPU ×4), el Worker responde con un **escaneo lineal** sobre los nombres normalizados, con los mismos niveles (listo en 1,72 s con ×4; p95 42 ms). Estados del Worker: `none` → `scan` → `full` (y `boot` en M3). La construcción del índice cede el turno para atender consultas. El índice persistido y el núcleo de arranque siguen en M3, con objetivo de restauración ≤0,4 s con ×4 (hoy 0,55 s).
3. **Normalización (D-09):** se añaden las formas de apóstrofo ‛ ʻ ´ ′ ＇ y el acento grave (U+0060), la recomposición NFC tras quitar diacríticos y ð→d, þ→th, ı→i (ver §8.1 de `prototipe.md`).
4. **Pipeline (D-07):** `data_request` de Query = `include_release`, `include_assets`, `include_reviews`, `include_platforms` + `include_best_purchase_option:false`; **sin `include_basic_info`** (pesa ≈2,6× y D-08 no usa sus campos; la ficha no muestra descripción ni desarrollador). Verificado el 30-10-2026: sin él siguen llegando `is_free` y los demás campos de D-08 (`docs/medidas/verificaciones-m0-20261030.md`). Presupuesto: ≈4 + ≈208 + ≈5–20 ≈ **220 llamadas/día (≤230)**, ≈50 MB gzip al día, ≈11–13 min. Consulta de humo «counter strike» → 730 **entre los 3 primeros** (el exacto «Counter-Strike», appid 10, va antes). El catálogo es la unión de GetAppList y Query.
5. **Orden del núcleo (D-08):** no retirados por reseñas descendentes; a igualdad, **`appid` descendente** (lo más reciente primero); los retirados al final. Tamaños reales del núcleo D-08 (196 665 juegos): 7,00 MB · 3,05 MB gzip -9 · 2,59 MB brotli 5 · 2,25 MB brotli 11; núcleo de arranque (20 000): 269 KB brotli 11 / 345 KB gzip; `aliases` (3 563 pares, formato `alias compacto TAB appid`): 16 KB brotli. El *manifest* lista `core`, `recent`, `aliases` y un índice de *shards* (`details/index.<hash>.json`); cada *shard* se verifica por el *hash* de su nombre.
6. **«A continuación» (D-05):** agrupa las entradas con la marca Próximo cuyo estado es **Quiero jugar o En pausa**. En los demás estados la marca se conserva sin efecto.
7. **Relojes (D-06/D-13):** la micro-API rechaza operaciones con HLC **más de 5 min por delante** de su reloj; cada respuesta de `sync` incluye la hora del servidor y el cliente corrige con ese desfase la parte física de su HLC y vuelve a sellar las operaciones rechazadas. El nodo de la HLC es aleatorio por sesión o pestaña.
8. **Medición de rendimiento (D-17):** el estrangulamiento de CPU por CDP **no afecta a los Workers dedicados** (medido). La prueba de búsqueda con ×4 ejecuta el núcleo de búsqueda en el hilo principal de una página de prueba (medido después en el Chromium de Playwright: tampoco con `Target.setAutoAttach`; ver §8.9 de `prototipe.md`); el Worker real se valida en el Android de referencia. INP, toque → respuesta y tareas largas se miden en la app real con ×4.
9. **Puertas de calidad de búsqueda en CI:** el CI no llama a la red, pero sí ejecuta el dorado, los 2 000 exactos y los prefijos sobre una **copia congelada y comprimida del núcleo real** en `fixtures/` (≈3 MB gzip, se renueva a mano como mucho una vez por hito). `catalog.yml` ejecuta las mismas puertas sobre el núcleo recién construido antes de publicar.
10. **Hitos:** M1 incluye una **ficha básica** (datos del núcleo y todos los campos de la entrada); M2 trae la **ficha completa** (portada y datos de los *shards*) y la vista **Próximos** de Mi lista (`/?vista=proximos`). M3 y M4 pueden intercambiarse si se usa la app en dos dispositivos desde el principio o en un iPhone sin instalar; el orden por defecto es M3 → M4.
11. **Otros detalles aceptados:** `workbox-build` 7.4.1 como dependencia de desarrollo; Vitest 5.0.5 admite Vite ^6.4, ^7 y ^8; `not_found_handling: single-page-application` en `ga-web`; ADR en `docs/adr/NNN-titulo.md`; migración a Node 26 al cerrar M4; carpeta `scripts/` en la raíz; esquemas Zod en `packages/core/src/schemas/`; la búsqueda del valor de la clave en `ci.yml` compara *hashes* SHA-256 (variable `STEAM_KEY_SHA256`); `deploy-web.yml` se lanza con `workflow_run` tras el CI en verde; *build* `e2e` con un catálogo de prueba firmado con una clave de desarrollo; la importación CSV solo crea entradas nuevas; los números de la interfaz usan espacio fino irrompible como separador de millares a partir de 5 cifras.
12. **Firma del *manifest*:** la clave privada ed25519 vive **solo** en un secreto de GitHub. Si hay que ejecutar el pipeline desde el PC (429 en los *runners* compartidos o falta de minutos), el PC solo descarga y construye, y sube el resultado como *asset* de una *Release* de preparación (`catalog-staging`); después se lanza `catalog.yml` con `workflow_dispatch` (`source=staging`), que pasa las puertas, firma y publica. El PC nunca firma ni despliega `ga-catalog`.
13. **Esfuerzo:** M0 = 2–3 días y M1 = 9–12 días; total M0–M4 = **22–30 días ideales** (ver §4). Semanas acumuladas (día ideal ≈6 h): a 10 h/semana, ×0,6; a 15 h/semana, ×0,4; a 30 h/semana, ×0,2 (M4: 13,2–18 / 8,8–12 / 4,4–6 semanas).
14. **Prototipo de búsqueda medido:** el código, el dorado, los vectores y los resultados del 28-10-2026 están en `docs/planificacion/prototipo-busqueda/`; el núcleo real congelado y sus alias, en `fixtures/catalog-frozen/core.20261028.1.tsv.gz` y `aliases.20261028.1.tsv`.
15. **Accesibilidad:** axe sin violaciones graves ni críticas en cada hito; pasada con NVDA al cerrar M1; con NVDA, Narrador, TalkBack y VoiceOver al cerrar M3.
16. **App de escritorio en M3 (29-10-2026, decisión del usuario; sustituye a lo que D-01 y la §4 dejaban en Fase 2):** el envoltorio Tauri 2 con `Ctrl+Mayús+Espacio` entra en M3 como una vía más de captura (ADR-010; RF-30; CA3.7 y CA3.8). Sigue siendo la misma web: carga el origen de `ga-web`, no tiene lógica propia y la página no recibe órdenes de Tauri. M3 pasa de 3–4 a **4–6 días** y el total M0–M4, a **23–32 días ideales** (a 15 h/semana, 9,2–12,8 semanas). ADR renumerados por orden de escritura: 010 app de escritorio (M3), 011 sincronización (M4) y 012 cuenta de Steam (Fase 2). Hasta M4, la app de escritorio tiene su propia agenda (WebView2 no comparte datos con el navegador; R-18). El CI no compila Rust: el instalador NSIS sin firma se genera en el PC. Versiones comprobadas en crates.io el 29-10-2026: `tauri` 2.12.5, `tauri-build` 2.7.4, `tauri-plugin-global-shortcut` 2.4.1, `tauri-plugin-single-instance` 2.5.5 y `tauri-plugin-autostart` 2.7.0; `@tauri-apps/cli` 2.12.4. Si casi todo se apunta en el PC (PA-01), la app de escritorio pasa a justo después de M1.
17. **Presupuesto de escritorio de la pulsación (30-10-2026, decisión del usuario; cambia RNF-02, §8.9, §12.4 y CA1.5):** tecla → resultados p95 **≤16 ms con pantallas de ≥120 Hz y ≤2 fotogramas por debajo** (≈33 ms a 60 Hz). El presupuesto con CPU ×4 (≤50 ms) no cambia. Motivo, medido el 29-10-2026: el Worker responde en 0,2 ms, pero Chromium retiene su mensaje hasta el primer fotograma tras la tecla (`DeferRendererTasksAfterInput`) y, a 60 Hz, el suelo es p95 ≈17 ms; la app da 19,7–21,0 ms a 60 Hz y 14,8 ms a 120 Hz. Se descarta precalcular en el Worker la siguiente tecla: cambiaría la §8.7 y gastaría CPU en el móvil. `npm run perf` mide la frecuencia con `requestAnimationFrame` y aplica el límite que toca (ADR-005).
18. **Datos y estilos tal como se han construido (30-10-2026; cambia D-02, D-03, §6.1, §9.5 y §14):** la interfaz pinta desde una agenda en memoria con `useSyncExternalStore` y guarda en Dexie después del fotograma; las pestañas se coordinan con el evento `storagemutated` de Dexie (ADR-004). `useLiveQuery` pintaría lo guardado y no lo pulsado, así que `dexie-react-hooks`, que no se llegó a usar, se retira. Los estilos son hojas CSS normales con *tokens*, una por pantalla: CSS Modules no hacía falta.
19. **Catálogo de M2 tal como se ha construido (31-10-2026; cambia §4.5–4.7, §5.4, §7.6, §8.7, §11.3, §12.3–12.5, §13.3 y CA2.4; sustituye la parte del PC del punto 12):** ADR-007.
    - **Desde el PC se suben las páginas crudas de Steam**, no `pipeline/out/` ni el estado. `catalog.yml` (`source=staging`) vuelve a derivar el catálogo sin red con el código de `main`. Así, las puertas y la firma corren siempre en el CI, y no hace falta otra orden de «puertas y firma sobre un catálogo ya hecho».
    - **`ga-catalog` va en su propia cuenta de Cloudflare** (`gameagenda-cat.workers.dev`), con su *token*: «Workers Scripts: Edit» abarca toda la cuenta y el pipeline procesa datos no confiables.
    - **La versión anterior se baja del `ga-catalog` publicado**, no del estado: es lo que tienen los clientes, y el estado no carga con el catálogo entero.
    - **El cron va en UTC** (04:17) y solo corre con la variable `CATALOG_SCHEDULE` = `on`.
    - **Recientes:** el estado guarda en cada fila su `addedOn` y su `renamedOn`, y un renombrado incluye los cambios de `nameEs`.
    - **«Falla el enriquecimiento»** es un error de Query o una cobertura menor del 95 % de `GetAppList`.
    - **Versión de la app y `minClientVersion`:** la app compara la versión de su `package.json`, y un *manifest* firmado pide la 0.2.0. Por eso el número sube junto con el cliente que verifica la firma: el 31-10-2026 no se hizo y la búsqueda se quedó unos 20 min sin catálogo.
    - **Fallos al bajar un fichero:** solo un error HTTP hace releer el *manifest* al momento; un fallo de red espera al reintento, de 1 min a 1 h. Un *kill switch* necesita otra `version` del catálogo.
    - **CA2.4:** los ≤200 KB son bytes transferidos, es decir, comprimidos.
    - **E2E en WebKit:** el WebKit de Playwright para Windows no trae Ed25519. El *build* `e2e` tiene un gancho que acepta el mini-catálogo firmado con `dev-1` sin verificarlo, y `webkit-movil` prueba además, con el gancho apagado, el camino real sin Ed25519 (RNF-12).
20. **Interfaz de M2 tal como se ha construido (31-10-2026; cambia §9.1, §9.2, §9.5 y §11.2):** ADR-008.
    - **Portadas activadas por defecto** (interés legítimo con oposición en un toque). Esperan a que se haya pintado el aviso de primera capa. La paleta nunca lo hace salir, porque taparía el campo de captura. ~~El Catálogo no lleva portadas en M2: pediría un *shard* por fila al desplazarse.~~ Cambiado el 02-11-2026: ver el punto 22.
    - **Próximos:** fechas en UTC, semana de lunes a domingo, un grupo por mes durante 12 meses, la precisión de trimestre o de año a Más adelante y las fechas ya pasadas a Por confirmar.
    - **Orden por lanzamiento** de lo más antiguo a lo más nuevo, con Por confirmar y los juegos sin datos al final.
    - **Nada de `:has()` en la raíz de la app** (§9.5, regla 7). Dos reglas `.app:has(…)` hacían recorrer Mi lista en cada cambio del DOM. Medido con 500 entradas y CPU ×4: 40 tareas largas, que pasan a 0, y el INP baja de 88 a 40 ms.
21. **App de escritorio tal como se ha construido (31-10-2026; cambia §6.1, §12.5, §13, §14.1, §16 R-18 y §17.3):** ADR-010.
    - **`ga-web` va como origen remoto, no local.** La ventana se crea en código con `ga-web` como URL externa y sin `frontendDist`. Con `frontendDist` apuntando a la URL de producción, Tauri 2.12.5 trata ese origen como local, y cualquier *capability* u orden propia que se añadiera después le llegaría a la página, contra el CA3.8.
    - **Sin `capabilities/` ni órdenes propias**, y con `withGlobalTauri` apagado. `apps/desktop/desktop.test.ts` lo vigila en `npm run check`, sin Rust.
    - **El atajo abre la paleta con un evento fijo** (`gameagenda:capture`) que la parte nativa ejecuta en la página. En Mi lista o en `/apuntar`, la paleta se abre ahí mismo; desde otra pantalla, la página va a `/apuntar`.
    - **Los enlaces `https` de fuera se abren en el navegador del sistema**: sin esto, WebView2 descartaba «Ver en Steam» sin avisar.
    - **El *crate* `windows` 0.62.2**, el mismo que ya usa Tauri, es la única dependencia nueva.
22. **Portadas también en el Catálogo (02-11-2026, decisión del usuario tras probar la app de escritorio; cambia §9.1, §9.5 y el punto 20):** ADR-008.
    - **Las filas del Catálogo llevan portada, como Mi lista**, con las mismas reglas: «Cargar portadas», el *kill switch* `covers`, el aviso de primera capa y la cadena `library_capsule` → `header` → generada.
    - **Solo piden sus detalles con el desplazamiento parado**, 150 ms después del último movimiento (el `isScrolling` del virtualizador). Mientras se desplaza, una fila tampoco se observa. Así, arrastrar la barra por 197 000 juegos no pide un *shard* por fila: lo comprueba un E2E, en el que, sin esa condición, se piden 5 *shards* durante el desplazamiento.
    - **Coste:** cada pantalla parada pide como mucho los *shards* de sus filas, unos 7,5 KB con brotli cada uno, y se guardan en `gacat-details`. Quien recorra mucho el Catálogo puede llegar a los ≈7,5 MiB de los 1 024. Las imágenes van por la caché HTTP del navegador: el Service Worker no las guarda, así que no echan las de Mi lista.
23. **Atajos de teclado de M3 tal como se han construido (02-11-2026; cambia §9.4 y la parte de teclado de CA3.4):** lo que la §9.4 no decía.
    - **`J` y `K` en la ficha** recorren Mi lista tal como se ve, con su vista, filtros y orden, y sustituyen la entrada del historial: Atrás vuelve a la lista y no recorre todas las fichas.
    - **`1`–`5` sobre un juego que no está en la lista** (Catálogo o ficha) lo apuntan en ese estado, como «Apuntar como». Las marcas, la nota y `Supr` solo valen para juegos de la lista.
    - **`F` no actúa en la ficha:** va al filtro de la pantalla que hay detrás solo si se ve (a ≥1 280 px, al lado).
    - **«Atajos de una tecla» es un solo interruptor** para todas las teclas sueltas, también el `+` del Catálogo de M1. El de `/` sigue aparte, como en M1. `Alt+↑/↓` lleva modificador y no se apaga (WCAG 2.1.4 solo pide apagar los de una tecla).
    - **El recorrido solo con teclado del E2E se hace en escritorio.** En el iPhone de Playwright, Tab no pasa por los enlaces, igual que en Safari por defecto. En el móvil, CA3.4 se cumple con los gestos y sus botones, que son la parte siguiente.
24. **Gestos de M3 tal como se han construido (02-11-2026; cambia §9.4 y completa CA3.4):** lo que la §9.4 no decía.
    - **«Avanzar el estado»** es Quiero jugar → Jugando («Empezar»), En pausa → Jugando («Retomar») y Jugando → Completado («Completar»). Completado y Abandonado no avanzan: la fila sigue al dedo unos píxeles y vuelve. Ningún gesto lleva a Abandonado ni quita nada.
    - **← abre una bandeja con las tres marcas** (Comprado, Platinado y Próximo) detrás de la fila. Un toque en una marca la cambia y cierra la bandeja; tocar fuera, desplazar la página o `Esc` la cierran sin cambiar nada, y tocar la propia fila no abre la ficha.
    - **La pulsación larga** (500 ms sin moverse más de 10 px) abre en Mi lista el menú del botón de estado, y en la paleta es `Alt+Intro`: «Apuntar como…» o, si ya está en la lista, la ficha (RF-06). En el Catálogo no hace nada: tiene `(+)` y los atajos `1`–`5`.
    - **Deslizar y mantener pulsado son solo del dedo y del lápiz.** Con el ratón ya están los botones de la fila; un arrastre del ratón seleccionaría texto o abriría la ficha.
    - **El asa `::`** sale en Quiero jugar y A continuación con orden por prioridad y dos filas o más, y va con el ratón, el dedo o el lápiz. La página se desplaza sola cerca de los bordes y `Esc` cancela. Al soltar, la agenda deja la entrada antes o después de la fila sobre la que cae (`move` con `{ before }` o `{ after }`): así vale también con la lista filtrada. Es `aria-hidden`: el teclado tiene `Alt+↑/↓` y todos, «Subir» y «Bajar» en el menú de la fila y en la ficha (WCAG 2.5.7).
    - **↓ cierra la hoja de la paleta** en el móvil (<768 px), solo con su lista arriba del todo. Usa el mismo umbral: el 40 % del ancho, no del alto.
    - **Ajuste «Gestos táctiles»** en Ajustes › Teclado y gestos, activado por defecto: apaga deslizar, la pulsación larga y ↓. El asa `::` no se apaga, porque es un control a la vista.
    - **`preventDefault()` en `touchmove` mientras el gesto es nuestro:** sin eso, Chrome trataba el deslizamiento como un desplazamiento lanzado y se tragaba el toque siguiente, que es el de la bandeja. Lo encontró el E2E: el toque llegaba como `pointerdown` y `pointerup`, sin `click`.
    - **El clic que manda el navegador al soltar un gesto se descarta** durante 400 ms, salvo en lo que el gesto acaba de abrir (la bandeja o el menú de estado): ese clic va a lo que se pulsó, no ahí.
    - **Al avanzar el estado con el dedo, el foco no se mueve.** La regla de pasar el foco a la fila siguiente (§9.5, regla 3) vale solo si el foco estaba en la fila que sale; con el dedo suele estar en la página, y moverlo la desplazaría.
    - **E2E con toques de verdad:** `gestures.spec.ts` usa `Input.dispatchTouchEvent` de CDP en Chromium, que pasa por `touch-action` y por los gestos del navegador como en un Android. El WebKit de Playwright no tiene cómo deslizar, así que esas pruebas, y la del arrastre con el ratón, corren en Chromium (también en el CI). Los botones equivalentes ya los prueban `list.spec.ts` y `shortcuts.spec.ts`.
25. **Índice persistido tal como se ha construido (02-11-2026; cambia §7.2, §7.6, §8.8 y §8.9; CA3.2):** lo que el plan no decía. El ADR-009 lo recogerá junto con el núcleo de arranque.
    - **La clave** es el formato (`INDEX_FORMAT`), la ruta del *chunk* del Worker y los `sha256` del núcleo, de `recent` y de los alias, los mismos que deciden si dos catálogos dan el mismo índice (`sameIndex`). La ruta lleva el *hash* del contenido, así que un índice construido por otro código no vale. Con `vite dev`, la ruta no cambia: allí no se guarda nada.
    - **Dos filas de `meta`:** `searchIndexKey` (la clave) y `searchIndex` (≈27 MB). Al arrancar se lee primero la pequeña, en la misma transacción.
    - **Una versión nueva no se restaura con el índice anterior:** no se puede usar el de otro núcleo. Si se cierra la app antes de que acabe la construcción en segundo plano, el arranque siguiente construye como en M1 (`scan` en ≈2 s). El plan decía que se seguiría usando el anterior mientras tanto: haría falta guardar los dos, y no se ha hecho.
    - **Se guarda después de `full`,** a trozos que ceden el turno, solo sin construcción en marcha y con tiempo en el bloque. Con el catálogo completo, sin estrangular: ≈200 ms tras `full`.
    - **Formato:**
      - las listas de cadenas, en UTF-8 unidas con `\n`: restaurarlas es la mitad de caro que clonar 197 000 cadenas sueltas, y ocupan la mitad que una cadena unida, que pasa a 2 bytes por carácter con un solo nombre fuera de Latin-1;
      - los nombres y las claves base no se parten: se decodifican una vez y `nameOf` y `keyOf` recortan cada fila. Con CPU ×4, partirlos costaba 74 ms cada uno, el 60 % de restaurar. Por eso el buscador pide nombres y claves por función (`KeyData`), y el nivel 4 crea sus bloques de 20 000 claves al usarlos;
      - el pajar, en UTF-8: la construcción deja sus textos a 2 bytes por carácter y, al decodificarlos, la parte de 1 byte vuelve a serlo (ocupa la mitad, y `indexOf` va ≈20 % más deprisa en Node);
      - los *bitsets* se guardan, y la tabla fila → alias se rehace;
      - una cadena con un surrogado suelto no cabe en UTF-8: entonces no se guarda nada y se construye en cada arranque.
    - **Dos fases** (por la tarde del mismo día, a petición del usuario): en el *runner* del CI, leer los ≈27 MB de IndexedDB tardaba el doble que en el PC, y el trabajo «Rendimiento (informa)» salía en rojo (463 ms). Ahora el pajar del nivel 3 (≈5 MB) va en su propia fila de `meta` (`searchIndexHaystack`) y se lee después, como prevé la §8.8; los niveles 0–2 ya responden con lo principal. Si el pajar falta o no cuadra, el índice se construye en segundo plano desde la caché y se vuelve a guardar. El diccionario de tokens tampoco se parte: es una columna (`TokenList`, con `length` y `at()`, que un `string[]` ya cumple). `INDEX_FORMAT` pasa a 2.
    - **Medido con CPU ×4 y el catálogo completo** (`npm run perf`), en dos fases: del arranque a la primera consulta respondida, 162 ms (peor de 2), con IndexedDB en 119 ms y restaurar en 73 ms. En una fase, 275 ms (lo que sigue). Se reparten así: IndexedDB 124 ms, restaurar 114 ms y la primera consulta 21 ms. En la app real, la búsqueda está lista 782 ms después de recargar. Al principio, con los nombres y las claves partidos, salían 473 ms.
    - **Un *chunk* diferido que no importa nada:** el formato (`@gameagenda/core/search-persist`) va aparte, como uFuzzy, para que el de entrada del Worker siga bajo los 40 KB (38,1 KB). Al arrancar se pide a la vez que se lee IndexedDB. Primero importaba código del *chunk* de entrada, y WebKit volvía a evaluar ese módulo: un segundo *host* sin catálogo contestaba vacío a cada consulta. Lo encontró el E2E en `webkit-movil`. Ahora `persist.ts` solo importa tipos y devuelve las partes del índice; el buscador lo monta `searcherFromParts`, desde el *chunk* de entrada. `npm run size` comprueba que ningún *chunk* diferido del Worker importa otro.
    - **Los E2E que paran la construcción** (`hold`) no restauran, para que se queden donde piden.
26. **Captura de M3 tal como se ha construido (02-11-2026; cambia §9.2 y completa RF-07; CA3.3):** lo que la §9.2 no decía.
    - **`/share` mira `url`, `text` y `title` por ese orden**, y basta con que el enlace vaya dentro del texto: es como lo manda la app de Steam («Mira este juego… https://store.steampowered.com/app/…»). Que la app de Steam lo haga así de verdad sigue **a verificar en el Android de referencia**, como «Compartir» con la PWA instalada (*issue* #1).
    - **Con un enlace, se apunta al momento** con su aviso y Deshacer, y la entrada `/share?…` del historial pasa a ser `/`: Atrás no vuelve a compartir. Si ya estaba en la lista, el aviso lo dice y no se duplica. Sin enlace, la paleta se abre con el texto ya buscado.
    - **`Ctrl+V` va con el evento `paste`, no con `navigator.clipboard`:** así no pide permiso para leer el portapapeles. Solo actúa fuera de los campos de texto, los menús y los diálogos (las mismas reglas que las teclas sueltas), y solo con un enlace de Steam. Otro texto no se toca.
    - **El chip «Pegar enlace» va en la paleta vacía, y solo con el dedo** (`pointer: coarse`). Con teclado ya está `Ctrl+V`, y en el PC `readText()` pediría permiso. En iOS sale el «Pegar» del sistema, el tercer toque de la §9.2. Si no hay enlace o no deja leer, se dice junto al campo.
    - **Los tres esperan al catálogo como mucho 500 ms**, como Intro sobre un enlace en la paleta: un arranque en frío desde «Compartir» puede no tener aún el catálogo, y entonces el juego queda provisional y se resuelve después.
    - **La ayuda de atajos** lleva `Ctrl+V`.
    - **E2E:** `share.spec.ts` prueba `/share` y `Ctrl+V` en las dos plataformas, con eventos `paste` sintéticos, más un `Ctrl+V` de verdad con el portapapeles en Chromium. El chip se prueba en Chromium móvil, con `readText` simulado. La PWA instalada, la hoja de «Compartir» de Android y el «Pegar» de iOS solo se pueden probar en el dispositivo.
27. **Panel de rendimiento tal como se ha construido (02-11-2026; cambia §9.1 y §12.7):** lo que la §12.7 no decía.
    - **Se mide siempre, desde el arranque,** con `PerformanceObserver`: las medidas de la §12.4 que ya hacía la app, el INP y el LCP. No hay que encender nada antes de una sesión de medida. Cuesta un observador por tipo y una escritura en IndexedDB 2 s después del último cambio, y `npm run perf` lo confirma: ninguna tarea larga al teclear o apuntar.
    - **Se guardan en `meta.perfSamples`,** las 500 últimas de cada medida, para sumar sesiones: cada reinicio da una muestra de arranque, y CA3.1 pide tres sesiones. Con varias pestañas a la vez gana la última que guarda; para medir basta una.
    - **Los presupuestos son los del móvil** (§3): el panel es para el Android de referencia y el iPhone (CA3.1). En escritorio, tecla → resultados tiene el suyo, por fotogramas (§8.9), que mide `npm run perf`.
    - **El INP es la entrada más lenta de cada interacción,** con `durationThreshold` de 16 ms, el mínimo de Event Timing: las interacciones más rápidas no se ven, así que el p75 sale por lo alto. Safari no tiene Event Timing: allí el INP queda sin muestras, y el panel lo dice.
    - **El LCP es el último antes de la primera tecla o toque,** una muestra por carga, también en los reinicios.
    - **«Copiar informe»** copia texto plano. Si no se puede escribir en el portapapeles, el informe sale en un campo para copiarlo a mano. No se envía nada.
    - **La tabla se desplaza sola** a 320 px: su zona desplazable se puede enfocar con el teclado (axe: `scrollable-region-focusable`).
28. **Auditoría WCAG 2.2 AA de M3 tal como se ha hecho (02-11-2026; cambia §9.7; CA3.5):** lo que la §9.7 no decía.
    - **El contraste se comprueba en los tokens, no solo en pantalla.** axe solo mide el texto que ve en cada prueba, y no mide el anillo de foco ni los bordes (1.4.11). `scripts/tokens-contrast.test.ts` lee `tokens.css` y comprueba 32 pares en cada tema: el texto y el secundario sobre los tres fondos (≥4,5:1); el acento, el borde de los controles y los iconos (≥3:1); cada estado y cada marca sobre su chip y sobre la superficie; y el texto de los gestos armados. Pasan todos sin tocar ningún color. Va en `scripts/` porque necesita leer el fichero desde Node.
    - **El zoom al 400 % se prueba a 320 px de ancho,** que es a lo que equivale en un PC de 1 280 px, en cada pantalla y con la paleta abierta.
    - **2.4.11 se prueba con el teclado,** en una ventana de 390 × 480: cada fila enfocada al bajar con `↓` queda entre la cabecera y las barras de abajo, gracias al `scroll-padding` de la §9.7.
    - **2.5.3 con la regla experimental de axe** `label-content-name-mismatch`, en Mi lista con juegos: sin hallazgos. No se activa en el resto de pruebas, por si da falsos positivos.
    - **Los lectores de pantalla no se pueden automatizar aquí:** la pasada de apuntar → cambiar estado → Deshacer con NVDA, Narrador, TalkBack y VoiceOver la hace el usuario, con `docs/medidas/guia-lectores-pantalla-m3.md`. La de NVDA es la misma de CA1.10 (*issue* #1).
29. **Versiones nuevas de la app sin que se note (02-11-2026, decisión del usuario; cambia §5.2 y §17.3):** lo que el plan no decía.
    - **El problema:** el Service Worker no usa `skipWaiting`, así que una versión nueva espera a que no quede ninguna ventana de la app. En la app de escritorio, la ventana vive en la bandeja, y la versión nueva solo entraba tras «Salir» o al reiniciar Windows (hallazgo de CA3.8, `docs/medidas/ca3.8-20261102.md`).
    - **Cuándo entra:** cuando la página lleva 1 minuto seguido oculta (una pestaña en segundo plano, o la app de escritorio en la bandeja) y no hay nada a medias. Entonces pide el relevo al Service Worker en espera (`SKIP_WAITING`) y se recarga en la misma ruta. A la vista no se recarga nunca.
      - «A medias» es: texto escrito en el campo con el foco; un diálogo, un menú o la lista de la paleta abiertos; un aviso a la vista (8 s, con su Deshacer); o el catálogo aún cargando.
      - Si hay algo a medias, se vuelve a mirar cada minuto.
      - La lógica está en `pwa/update-policy.ts` y `pwa/work-in-progress.ts`.
    - **Nunca con otra ventana de la app a la vista:** el Service Worker solo toma el relevo si las demás ventanas están ocultas. Al activarse borra la precaché anterior, y una ventana a la vista seguiría con el código anterior y sin ella. Una pestaña oculta que se queda con el código anterior (porque otra puso la versión nueva) se recarga con las mismas reglas.
    - **La app mira si hay versión nueva** (`registration.update()`) a los 10 s de arrancar, luego cada hora, y también al ocultarse si hace más de una hora que no mira. El navegador de la app de escritorio no la buscaba solo al abrirla (en 30 s, comprobado el 02-11-2026), y la app puede pasar días sin recargar. Con «Iniciar con Windows», al encender el PC la versión nueva entra en poco más de un minuto.
    - **En la app de escritorio, el WebView se oculta con la ventana** (`Webview::hide` y `show`, sin funciones inestables de Tauri). Sin eso, la página seguía en `visible` dentro de la bandeja y pintaba a ritmo completo (84 fotogramas cada 500 ms), y la regla anterior no se cumplía nunca. Con el cambio, pasa a `hidden` y a 0 fotogramas (medido el 02-11-2026 con CDP en crudo).
      - Ojo al medirlo: Playwright, al conectarse por CDP, emula una página activa, y `visibilityState` sale siempre `visible`.
      - El atajo no se resiente: la paleta tiene el foco a los 32–87 ms de pulsarlo (antes, p50 de 37 ms).
      - Con `--autostart`, ya nace oculta. Los guardados de Mi lista no esperan al fotograma más de 50 ms, y el atajo sigue abriendo la paleta.
      - Hace falta el instalador nuevo.
    - **Pruebas:**
      - `update-policy.test.ts` y `work-in-progress.test.ts`;
      - `pwa-update.spec.ts` (Chromium), con la página oculta por `visibilityState` y el reloj de Playwright: la versión entra tras el minuto y en la misma ruta; con texto en la paleta, no, y al vaciarla, sí; y no entra con otra pestaña a la vista.
      - **En la app de escritorio instalada, con producción (02-11-2026):** se abrió con `--autostart`, oculta, con `index-CYfpGTZv.js`, mientras se publicaba otra versión, y no se tocó nada más. Encontró la nueva y la dejó en espera a los 51 s; a los 112 s ya iba con ella (`index-D8AJgvtc.js`), sin mostrarse y sin «Salir».
      - Playwright no intercepta la petición de `sw.js` con la que el navegador busca versión nueva. Por eso, la vista previa `e2e` sirve un `sw.js` con otro byte cuando la prueba lleva la *cookie* `ga-e2e-sw` (`e2e-sw-plugin.ts`).
30. **Núcleo de arranque tal como se ha construido (04-11-2026, en la rama `m3-arranque`; cambia §4.6, §7.6, §8.8, §9.2, §9.6 y §12.4; RNF-05):** lo que el plan no decía. Lo recoge el ADR-009 con el índice persistido (§10.25).
    - **Es el prefijo del núcleo:** sus 20 000 primeras filas (`BOOT_ROWS`), en su orden y con las seis columnas, +18 incluidos. Como el núcleo va por reseñas (D-08), son los más populares sin otra lista que mantener, y la puerta de integridad lo comprueba fila a fila. Con un núcleo más corto, como el mini-catálogo de `fixtures/catalog`, lleva todas sus filas.
    - **El *manifest* lo cita en `files.boot` y `counts.boot`,** que el esquema de `core` ya admitía como opcionales desde M2. La firma se verifica sobre el JSON tal como llega, así que la app 0.2.0 lo ignora: `minClientVersion` no cambia.
    - **Puertas:** integridad (prefijo exacto, versión, recuento y `sha256`), tamaño (≤512 KiB con brotli 11; hoy, 269 KB) y humo (las mismas consultas sobre un índice del núcleo de arranque, con los mismos alias). Además, `assemble-catalog` comprueba su cabecera antes de desplegar, y `catalog-smoke` avisa si llega sin comprimir. Una versión anterior sin él, como las de M2, sigue valiendo.
    - **Solo en la primera visita:** se baja con los alias, antes que el resto, y se guarda en `gacat-<versión>` sin el *manifest*, así que una visita cortada lo reutiliza. Se indexa solo hasta `scan`, con prioridad sobre el núcleo; nunca se guarda su índice, y ni una actualización ni un reinicio con caché lo usan.
    - **En `boot`, lo que no está no se da por inexistente:** la paleta avisa junto a los resultados y, sin resultados, no resalta la fila manual ni dice que el juego no está en Steam, para que `Intro` no apunte a mano un juego que llega unos segundos después. La ficha y `lookup` responden solo si todo lo pedido está en él; el Catálogo y `matchExact` esperan a `scan`. Al pasar a `scan`, el cliente repite la consulta abierta y vuelve a buscar los provisionales.
    - **Si falla el núcleo en `boot`,** se sigue buscando en el de arranque, se anuncia el error con «Reintentar» y la carga se repite sola con la espera creciente de las actualizaciones (1 min … 1 h). «Actualizar catálogo» y la vuelta de la red durante la primera carga esperan a que acabe: nunca hay dos descargas a la vez.
    - **Medidas** (`npm run perf`, CPU ×4, catálogo completo, en local): `boot` en 613–759 ms en la página de prueba y `search:ready` de la app en 841–859 ms (≤1 500 ms). La medida `search:boot` del panel de rendimiento (p95 ≤1,5 s) es la que servirá en el dispositivo (CA3.1). El Worker pesa 38,7 KB de 40.
    - **Revisión con verificación (05-11-2026):** de 10 hallazgos, se arreglan 3.
      - Al salir de `boot`, las sugerencias del nivel 4 no se volvían a pedir, y las que calculaba el núcleo de arranque aún podían llegar y pintarse: ahora el Worker abandona la tarea en cuanto llega la consulta repetida, y el cliente las vuelve a pedir con la respuesta nueva.
      - El reintento de la carga en `boot` hacía una comprobación del *manifest* de más si el núcleo llegaba antes por «Reintentar» o por la vuelta de la red. Ahora cada reintento sabe si repite la carga o una actualización, y el de la carga se cancela al llegar el núcleo.
      - No se cambian: el aviso a 0 % mientras baja el núcleo de arranque (dura lo que tarda en poder buscarse, ≤1,5 s); bajar el núcleo a la vez que el de arranque (se repartirían el ancho de banda y la primera búsqueda llegaría más tarde); la paleta en `boot` con un error definitivo (no se da: esos errores salen al leer el *manifest*, antes que el núcleo de arranque); y tres de coste despreciable (el núcleo de arranque se queda en la caché hasta la versión siguiente, `lookup` dos veces en `boot` y el «20 000» fijo del aviso).
    - **Entra en `main` después de cerrar M2,** sin romper las ejecuciones programadas: primero el pipeline (`e78eea2`, con el *merge* `947efd4` del 05-11-2026); después, una ejecución programada que publique el núcleo de arranque, comprobada con `catalog-smoke`; y al final, el cliente.
      - La del 06-11-2026 (42214891787, en verde) publicó `20261106.1` con `files.boot` y `counts.boot` = 20 000 (773 256 bytes); el fichero responde con 200 e `immutable`.
      - El cliente entró en `main` ese mismo día, después del rediseño «Tinta» y de la navegación nueva (§10.31–10.33). Solo chocaron `docs/adr/README.md` y este fichero.
31. **Rediseño visual, dirección «Tinta» (05-11-2026, en la rama `rediseno-visual`, decisión del usuario; cambia §9.8):** el usuario pidió un aspecto minimalista y limpio. El encargo está en `docs/planificacion/prompts/rediseno-visual.md`; la auditoría, las opciones y las medidas, en `docs/diseno/rediseno-visual/propuesta.md`. Va en una rama aparte: si no convence, no se integra. El número 30 lo tiene el núcleo de arranque, en `m3-arranque`.
    - **Cómo se eligió:** dos direcciones, «Papel» (cálida, con el rosa) y «Tinta» (monocroma), se inyectaron como CSS encima de `ga-web` de producción con Playwright, con el catálogo y las portadas de verdad (`scripts/rediseno-capturas.ts`). El usuario eligió «Tinta».
    - **Qué cambia:**
      - neutros fríos y el acento en tinta, y `--danger` para lo que hacía el rosa de error y de borrar;
      - menos cajas: filas sin tarjeta dentro de una superficie agrupada por sección, con líneas finas desde el título (`--line`);
      - las vistas, en pestañas subrayadas, y la compra, en píldoras, cada una en una línea que se desliza. A 390 px, la primera sección sube de 436 a ≈280 px;
      - el estado, como un punto de color con el texto en gris, sin caja. Es «Punto», como en GitHub Projects: al usuario no le gustaba la píldora con el icono. Se comparó con «Etiqueta» (Notion, Jira) y «A la izquierda» (Linear, Things) en `docs/diseno/rediseno-visual/estado.mjs`. Se ve de 28 px y se toca en 44, y en el móvil estrecho el texto se queda;
      - portadas de 40 × 60 px con filo (`--row-h` de 76 px; el Catálogo sigue en su hueco de 72 px);
      - texto a 15 px, seis tamaños, tres pesos, tres radios y dos sombras.
    - **Iconos de estado y marcas:** el usuario pidió mejorarlos con diseños profesionales. Se compararon Phosphor, Fluent, Tabler y Heroicons (MIT), descargados con `npm pack` y leídos como datos, y se eligieron los macizos de Phosphor: los únicos con los ocho conceptos y el mismo lenguaje.
      - Platinado es un trofeo propio con la forma de los de PlayStation, a tres tintas de platino; Próximo, una chincheta roja. Las dos solo van en color con la marca puesta, y ambos cambios los pidió el usuario.
      - `--platinum` y `--next` pasan a platino y rojo, y `public/licencias.txt` lleva los avisos de Phosphor y de Lucide.
    - **Logo «Grafito»:** el usuario descartó el rosa porque tenía que ir con la B. Es el marcapáginas de Phosphor con el play hueco sobre un degradado de zinc, siguiendo las guías de iconos de Microsoft y Apple.
      - `scripts/generar-iconos.ts` saca todos los tamaños de dos originales (`public/icons/icon.svg` y `icons/icon-sangre.svg`), con el `.ico` de escritorio vía `tauri icon`.
      - El color de tema deja el rosa por el fondo de la B, claro y oscuro.
    - **Arreglos que salieron por el camino:**
      - en la paleta del móvil, la columna implícita de la lista se ensanchaba hasta el título más largo (395 px en 358) y el año quedaba bajo el botón (i): ahora es `minmax(0, 1fr)`;
      - el hueco entre el aviso de Deshacer y el de portadas usaba `offsetHeight`, que redondea, y con medias alturas salía de 8,5 px: ahora usa `getBoundingClientRect`.
    - **Medido (05-11-2026, CPU al 5 %):**
      - `check` en verde (945 pruebas) y los E2E de Chromium y WebKit (177, con axe, 320 px y foco);
      - JS inicial de 131,2 KB brotli frente a 130,4 KB en `main`, y 133 pares de contraste;
      - `npm run perf` en verde en 2 de 3 pasadas. La otra dio una tarea larga de 52 ms, sin fotograma largo, que no se repitió. INP de 32–64 ms, reinicio con caché hasta `scan` en 1 768 ms y restaurar el índice en 171 ms.
      - **Tras «Punto» (05-11-2026, CPU al 10 %):** todo en verde a la primera. `check` (945), los E2E de Chromium y WebKit (177) y `perf` entero: 0 tareas largas, INP de 40 ms, LCP de 680 ms, `scan` en 1 898 ms (justo bajo 2 000) y restaurar el índice en 182 ms.
    - **Quedan:**
      - el instalador de escritorio con el icono nuevo (`npm run desktop:build`);
      - la pasada con lectores de pantalla (CA3.5) sobre la interfaz nueva, que hace el usuario.
32. **El atajo de escritorio solo pone la app delante (06-11-2026, decisión del usuario; cambia RF-30, §9.2, §17.3 y CA3.7):** el usuario pidió que `Ctrl+Mayús+Espacio` dejara de abrir la paleta y solo pusiera la app en primer plano.
    - **Cómo:** `App.tsx` deja de escuchar `gameagenda:capture`; `desktop/desktop-capture.ts` se conserva sin uso, por si se recupera. La parte nativa no cambia, así que no hace falta reinstalar: con la ventana detrás, la muestra, la pone delante y le da el foco, y sigue lanzando el evento, que la página ya no atiende; con la ventana delante, la oculta. Para apuntar, `Ctrl+K` o `/`.
    - **Pruebas:** `desktop.spec.ts` comprueba ahora lo contrario: el evento no abre la paleta, no cambia de pantalla ni recarga, y con la paleta abierta no la cierra ni le borra el texto.
    - **CA3.7:** el p50 de 1,24 s del 02-11-2026 se midió con el atajo abriendo la paleta. Ahora el recorrido es atajo, `Ctrl+K`, nombre e `Intro`.
    - **Pendiente:** en el próximo instalador, quitar de `main.rs` el `eval` de `CAPTURE_SCRIPT` y su comentario, y la prueba que fija el evento en `desktop.test.ts`.
33. **Navegación nueva entre Mi lista, Catálogo y Ajustes (06-11-2026, decisión del usuario; cambia §9.1):** al usuario no le gustaba («bastante malo»). Había una barra lateral de 200 px para tres secciones y, en el móvil, las pestañas y la barra del buscador apiladas abajo, unos 116 px.
    - **Cómo se eligió:** dos opciones basadas en apps de referencia, inyectadas como CSS encima del *build* y comparadas en `docs/diseno/navegacion/navegacion.mjs`:
      1. pestañas en la cabecera (GitHub, Vercel) con una cápsula flotante en el móvil (iOS 26);
      2. barra lateral de altura completa (Linear, Notion) con la barra de Material 3 en el móvil.

      El usuario se quedó con la barra lateral para el PC, pero «que se pueda encoger», y con la cápsula para el móvil.
    - **PC:** `.app-sidebar` agrupa la cabecera y la navegación en una columna fija de altura completa:
      - arriba, la marca, el botón «Barra lateral» (`aria-expanded`, con `title` «Encoger…» o «Desplegar…») y «Más opciones»; debajo, el buscador, y luego las secciones;
      - encogida (`data-sidebar="collapsed"`, ajuste `sidebarCollapsed`, que se lee antes del primer pintado), la columna pasa de 248 a 64 px con una transición de `grid-template-columns`;
      - los nombres se ocultan solo a la vista y salen en `title`; el buscador queda en una lupa de 40 px que, al abrir la paleta, se despliega hacia el contenido;
      - `--header-h` pasa a 0 en el PC, porque no hay cabecera encima del contenido, y los avisos se centran con `--sidebar-w`.
    - **Móvil:** `.app-sidebar` va con `display: contents`, así que la cabecera vuelve a la rejilla, arriba.
      - Las secciones van en una cápsula flotante de 60 px, a 12 px del borde; el buscador es un botón redondo de 56 px a su derecha. El campo sigue ahí, invisible, para el teclado de iOS.
      - Donde no hay buscador (Catálogo, Ajustes, ficha), la cápsula ocupa todo el ancho, y el filtro del Catálogo sube arriba.
      - `--tabbar-h` y `--capturebar-h` pasan a 64 y 8 px.
    - **Orden del DOM:** sigue al visual: marca, encoger, «Más opciones», buscador y secciones (antes, el buscador iba antes que «Más opciones»).
    - **Pruebas:**
      - `sidebar.spec.ts`: encoger, nombres accesibles y `title`, recordarlo al recargar y la lupa que abre la paleta; en el móvil, la cápsula flotante y sin botón de encoger;
      - `check` (945) y los E2E de Chromium y WebKit (179), en verde.
      - `perf`: 1 o 2 tareas largas de 51–60 ms al apuntar, las mismas que dio `main` medido justo después en las mismas condiciones (CPU al 16 %). Son del equipo, no del cambio.
    - **Lo que llena la barra lateral (06-11-2026, opción 1 «Todo junto», elegida por el usuario frente a «Solo Jugando ahora»; páginas `relleno.mjs`):** al usuario le sobraba el espacio vacío debajo de las secciones. `SidebarLibrary` solo se monta en el PC (≥768 px) y lleva, en este orden:
      - **Vistas**, como las listas de Things: Pendientes, Jugando, Quiero jugar, En pausa, Completado, Abandonado, Próximos y Todos, con su punto de color (el de «Punto»; aro en las que no son un estado) y su contador. Los contadores aplican el filtro de compra, y el de Próximos sale cuando se saben las fechas (`useReleases`).
        - Los enlaces conservan la compra, el orden y la búsqueda, como las pestañas, y la vista abierta sale de la URL (`aria-current`).
        - Con la barra desplegada, las pestañas de vista de Mi lista no se ven en el PC; vuelven con la barra encogida y en el móvil.
      - **Jugando ahora** y **A continuación**, como la biblioteca de Spotify o de Steam: hasta 4 juegos de cada uno, con portada de 28 px, que abren la ficha. Encogida, solo las portadas, con el nombre en `title`.
      - **Un pie anclado abajo** con «Atajos de teclado» y el catálogo («Catálogo: 188 370 juegos», o si está cargando o sin cargar).
      - Se desplaza dentro de la barra si no cabe.
      - **Pruebas:**
        - `sidebar.spec.ts`: contadores, vista abierta, conservar la compra, «Jugando ahora» abre la ficha y las pestañas vuelven al encoger;
        - los E2E que pulsaban las pestañas usan `viewControl`: en el PC, el enlace de la barra; en el móvil, la pestaña;
        - `check` (945), los E2E (181) y `perf` entero en verde con la CPU al 5 %: 0 tareas largas, INP de 40 ms y `scan` en 1 802 ms.

34. **Micro-API de M4, la base (06-11-2026, en la rama `m4-sincronizacion`; cambia §5.2, §6, §7.7, §11.4 y R-10):** lo que el plan no decía. Lo recoge el ADR-011 («propuesta»).
    - **Rama:** M4 va en `m4-sincronizacion` hasta que exista la base de D1 en Cloudflare y el *token* de `deploy-web` tenga permiso de D1. Con el *binding* de D1 en `wrangler.jsonc` de `main`, cada despliegue fallaría hasta entonces.
    - **Encaminamiento:** `main: ./worker/index.ts` y `run_worker_first: ["/api/*"]`. Lo que llegue al *script* fuera de `/api/*` vuelve a los *assets* con `env.ASSETS.fetch()`. La variable `SYNC_ENABLED` vale `"0"`, y con ella toda `/api/*` responde 503 hasta publicar los textos legales (CA4.7).
    - **Contrato en `core`:** `@gameagenda/core/api`, con los esquemas Zod de peticiones (estrictos) y respuestas (abiertos), los códigos de error y el formato de los códigos.
    - **Tipos del entorno escritos a mano** (`apps/web/worker/env.ts`), sin `@cloudflare/workers-types`: son seis métodos de D1, `ratelimits` y `ASSETS`, y así la D1 de las pruebas, sobre `node:sqlite`, implementa la misma interfaz. Hono pasa a la 4.13.16 (parche).
    - **Cookie indicio `__Host-ga_sync=1`,** sin secreto y legible por la app, junto a la credencial `HttpOnly`: con IndexedDB borrada, la app sabe que sigue emparejada sin preguntar al servidor en cada arranque (CA4.3).
    - **Códigos:** 28 símbolos de Crockford (140 bits), en 7 grupos de 4. El emparejamiento se canjea con `DELETE … RETURNING`. Usado, caducado e inventado dan la misma respuesta.
    - **Recuperación:** el código sigue valiendo tras canjearlo. Ruta nueva, `POST /api/v1/recovery`, para crear otro y anular el anterior.
    - **Revocar y canjear borran la fila:** el esquema pierde `revoked_at` y `used_at`, y gana `label`, `created_at` y `last_seen_at` en `device`, `created_at` en `agenda` e `inbox_item`, `recovery_hash` único e índices para las cascadas.
    - **Edad:** el cliente manda la `minAge` que pidió declarar, y si no coincide con la variable `MIN_AGE` (14), el servidor responde 409. El proyecto de ley que la sube a 16 seguía en el Congreso el 06-11-2026 (R-10).
    - **Límites:** `RL_AGENDA`, 5 por minuto, y `RL_REDEEM`, 10 por minuto, por el SHA-256 de la IP.
    - **Pruebas:** 32 de la micro-API con `app.request()` y 4 de los códigos de `core`. También `wrangler dev` con `workerd` y D1 locales: `STRICT`, `WITHOUT ROWID` y `RETURNING` funcionan, el *fallback* de la SPA sigue igual y el límite real da 429 en la quinta alta del minuto.
    - **Sin verificar hasta desplegar:** si el plan gratuito admite la jurisdicción UE de D1 y el *binding* `ratelimits`; la documentación no lo dice.

35. **`POST /api/v1/sync` y el mantenimiento de D1 (06-11-2026, en la rama `m4-sincronizacion`; cambia §7.7 y §11.2; CA4.1):** lo que el plan no decía. Lo recoge el ADR-011.
    - **El LWW, en la `merge()` de `core` y no en SQL.** El servidor lee la `seq` y las filas de las entradas tocadas, aplica el lote con `applyOps()` y escribe lo que cambia (`worker/sync-plan.ts`). Así hay una sola implementación. El desempate por valor del SQL de la §7.7 comparaba UTF-8, y el de JavaScript compara UTF-16.
    - **Concurrencia optimista:** `UPDATE agenda … WHERE seq = <leída>` con un `write_id` nuevo, y el `INSERT` solo escribe si sigue siendo el suyo. Si choca, se repite hasta 3 veces; después, 503 `busy`. La purga sube la `seq` 1 para que un `sync` en curso lo note.
    - **Rechazos por acción:** si una operación no vale, se rechazan todas las de su HLC (`invalid`). Las que van más de 5 min por delante, como `clock`.
    - **`purgedSeq` en la petición:** sin él, cada página de un *reset* volvería a ser un *reset*. Hay *reset* si `0 < cursor < purged_seq` y la app no ha visto esa purga.
    - **Cursor por delante del servidor** (D1 vuelto atrás): baja desde 0, y la app, al ver un cursor menor, vuelve a subirlo todo.
    - **Lotes de 200, no de 500:** con 500 operaciones, filtrar y planificar cuesta en Node p99 4,9 ms en caliente y 8,5 ms en frío, cerca de los 10 ms de CPU del plan gratuito. Con 200, p99 ≈2,3 ms. El servidor admite hasta 1 000 por petición.
    - **Mantenimiento diario** (Cron Trigger a las 03:17 UTC): *tokens* caducados y agendas sin sincronizar en 13 meses; los lunes, la purga de lápidas y esqueletos de más de 90 días.
    - **La cookie y `last_sync_at`** se renuevan al sincronizar, como mucho una vez al día.
    - **Pruebas:** 14 de ejemplo, 6 del mantenimiento y las 3 propiedades de CA4.1 con 1 000 casos cada una, con los generadores de `core`. Fallan las tres con un servidor en el que gana lo último que llega. Comprobado también en `workerd` local, con la purga de un lunes lanzada por la API local de `wrangler dev`.
36. **Cliente de la sincronización tal como se ha construido (07-11-2026, en la rama `m4-sincronizacion`; cambia §5.3, §7.2, §7.4, §7.7, §9.6 y §11.4; CA4.2 y CA4.3):** lo que el plan no decía. El detalle está en el ADR-011, «Cliente».
    - **Fachada en el *chunk* inicial y motor diferido** (`apps/web/src/sync/`). Quien no sincroniza no hace ninguna petición a `/api` ni descarga Zod. `"sideEffects"` en `packages/core` mantiene el inicial en un solo *chunk*: 136,9 KB brotli.
    - **Disparadores** (amplían RF-26): arranque, foco, `online`, volver a la vista, ocultarse con `outbox` y 2 s tras escribir. Hay Web Lock `gameagenda-sync` y espera exponencial de 5 s a 5 min. El aviso «Sincronización fallida» sale tras 3 fallos.
    - **Arreglos tras una revisión independiente con verificación adversarial**, sobre la primera versión (`0d8b9ba`):
      - El *reset* no deja entradas a medias: las páginas solo bajan, se acumulan y se aplican juntas al final. Las páginas que avanzan no cuentan para el tope de 100 peticiones.
      - **La app ya no purga por su cuenta.** La purga de D1 fuerza un *reset* en todos los dispositivos (`purged_seq = seq + 1`). Antes, una escritura vieja subida tras una purga dejaba réplicas distintas a la vista.
      - D1 vuelto atrás: el servidor no escribe un lote con el cursor por delante de su `seq`. Hay además una **época** por agenda (migración `0002_epoca.sql`); el *runbook* del restore la cambia.
      - Sin `meta.syncState`, el motor no escribe nada (ronda `aborted`), y `updateRecord()` no resucita estados. Así no quedan carreras al desemparejar o borrar con una ronda en vuelo.
      - «Borrar todos mis datos» espera el Web Lock. Con un 401 no da por borrada la agenda del servidor: lo dice y no borra nada.
      - La `outbox` se lee y se compacta una vez por ronda; con 1 000 juegos se pasa de 1 246 ms a 33 ms.
      - `join()` no sube el contenido de lápidas de más de 90 días.
      - `referrerPolicy: 'no-referrer'` en las peticiones a la micro-API.
      - El reloj se guarda al escribir.
37. **Ajustes › Sincronización (07-11-2026, en la rama `m4-sincronizacion`; cambia §6, §9.1, §9.5–§9.9, §11.2 y §11.4):** lo que el plan no decía. El detalle está en el ADR-011.
    - Sección `sincronizacion`, entre Privacidad y Rendimiento, con cuatro vistas: sin sincronizar, código de recuperación una vez, emparejada y desemparejada. El aviso de las dos cookies y el hueco de los textos legales van en las vistas que las crean.
    - El QR lleva `<origen>/emparejar#código` y usa **`uqr` 0.1.3** (MIT, sin dependencias) en su propio *chunk*. `/emparejar` quita el código de la URL antes de pintar, y canjear exige pulsar.
    - La cuenta atrás va con un plazo local y el foco sigue a cada cambio de vista, también al 401. Hay huecos reservados (§9.5, regla 3).
38. **E2E de sincronización contra la micro-API real (07-11-2026; cambia §12.1 y §12.3):** `vite preview --mode e2e` sirve `createApp()` con la D1 de `node:sqlite`. Cada prueba tiene su «mundo», elegido con la *cookie* `ga-e2e-api`, y hay rutas de apoyo en `/__e2e/*`.
    - El WebKit de Playwright guarda las cookies `__Host-` por HTTP, pero no las envía. Por eso hay un espejo HTTPS en el puerto + 10 000, con un certificado de `node:crypto`. Chromium va por HTTP: no registra el Service Worker con un certificado autofirmado.
    - Los E2E de CA4.2 y CA4.3 (`e2e/sync.spec.ts`) usan dos contextos y los disparadores naturales.
39. **Buzón del Atajo de iOS (08-11-2026, en la rama `m4-sincronizacion`; cambia §5.2, §7.7, §9.2 y §11.4; RF-08; CA4.5):** lo que el plan no decía. El detalle está en el ADR-011, «Buzón del Atajo de iOS».
    - **El *token*** es un `device` de tipo `inbox` (256 bits, como la credencial de la app; D1 guarda su SHA-256), que se crea con la cookie desde Ajustes, se ve una vez y se revoca en «Dispositivos». Puede haber varios. No vale como cookie de la app.
    - **`POST /api/v1/inbox`** lleva el *token* en `Authorization: Bearer …` y no mira `Origin` ni la cookie. Acepta un texto con un enlace de Steam (`findSteamLink`) y guarda solo el enlace canónico de la tienda (`canonicalStoreUrl`). Un juego que ya espera no se repite. Hay un límite por *token* (`RL_INBOX`, 30 por minuto) y un tope de 200 pendientes por agenda (409 `inbox_full`). Las respuestas llevan un `message` en español, que es lo que enseña el Atajo.
    - **En `sync`:** la respuesta trae `inbox` (50 como mucho) solo en la última página, y la petición siguiente lo confirma con `inboxAck`. La app los apunta con todo bajado, como un enlace pegado, en Quiero jugar y sin tocar lo que ya está en la lista. Lo hace con la agenda de la pestaña (`links/inbox-capture.ts`, fuera de la transacción) y solo confirma lo que después está vivo en IndexedDB.
    - **Los pasos del Atajo** van en Ajustes, junto al *token*. Están sin probar en un iPhone: falta comprobar que el Atajo no envía `Origin` y que manda bien la cabecera y el JSON.
40. **`GET /api/v1/resolve/<appid>` (08-11-2026, en la rama `m4-sincronizacion`; cambia §5.2, §7.3 y §11.4; CA4.5):** el nombre de un juego que no está en el catálogo local.
    - El servidor pregunta a `GetItems` sin clave, sin `data_request`, en español y para España. Si está bloqueado en España, pregunta para EE. UU. Guarda en `resolve_cache` el nombre (30 días) o «no lo conoce» (1 día). Si Steam falla, vale la caché aunque sea vieja; sin caché, 502 `steam_unavailable`. Hay límite por IP (`RL_RESOLVE`, 30 por minuto).
    - **«Steam no lo conoce» es un 200 con `name: null`, no un 404.** Con un 404, el navegador anotaría un error en la consola por cada juego que aún no existe, y los E2E lo cuentan.
    - **La app lo pide sin cookies** (`credentials: 'omit'`) ni `Referer`, desde `catalog-refresh.ts`. Solo para lo que no está en el catálogo entero (`scan` o `full`; en `boot` puede estar en el núcleo), una vez por sesión y juego (desde la §10.43, una vez cada 7 días, también entre sesiones). Sin red, o con 429, 5xx o 503, espera y lo vuelve a intentar. Los juegos apuntados después de cargar el catálogo se buscan 50 ms después de llegar: así el nombre llega en ≤1,5 s (CA4.5, comprobado en E2E).
    - **Solo lo usa quien sincroniza** (decisión del usuario, 08-11-2026; la primera versión lo usaba todo el mundo). La app solo pregunta con la sincronización emparejada o restaurándose (`canResolve` en `catalog-refresh.ts`), y al activarla pregunta lo que esperaba. Así sigue valiendo que quien no sincroniza no hace ninguna petición a `/api`, y lo comprueba su E2E con un juego provisional. La ruta sigue sin credencial (§5.2) y con su límite por IP. Sin sincronizar, el provisional espera al catálogo.
41. **Textos legales (08-11-2026, en la rama `m4-sincronizacion`; cambia §9.1, §11.1 y §11.2; CA4.7):**
    - **La política de privacidad completa** (`/privacidad`, art. 13 RGPD) y **el aviso legal y las condiciones de uso** (`/aviso-legal`, art. 10 LSSI) son datos en `apps/web/src/legal/texts.ts`, que la pantalla pinta como texto (§11.3). La primera capa (art. 11 LOPDGDD) va junto a «Activar sincronización», «Emparejar» y el código de recuperación, con el enlace a la política. Ajustes › Privacidad enlaza la política, en «Datos de Steam que guardamos», y Acerca de, los dos textos.
    - **Bases:** sincronización, buzón y `resolve`, art. 6.1.b. Portadas y seguridad, art. 6.1.f.
    - **Transferencias:** Cloudflare y Valve declaran estar adheridos al Marco de Privacidad de Datos UE-EE. UU., y el DPA de Cloudflare incluye además las cláusulas tipo. Comprobado en sus páginas el 08-11-2026.
    - **Plazos:** los de la §11.2, más el buzón (hasta que se apunta), la caché de `resolve` (30 días) y los contadores. Una prueba ata los plazos del texto a las constantes del código.
    - **El responsable** va en `legal/controller.ts`, sin rellenar hasta que lo dé el usuario: los textos dicen «pendiente». `scripts/legal-guard.test.ts` falla si `SYNC_ENABLED` vale `"1"` en `wrangler.jsonc` sin nombre y correo.
    - **El registro de actividades** (art. 30 RGPD) va en `docs/legal/registro-actividades.md`, interno.
    - **La pantalla va en el *chunk* de Ajustes.** Con uno propio, Rolldown partía el inicial en tres ficheros: 140,7 KB brotli frente a 138,9 en un solo fichero.
42. **CA4.6, estimado en local (08-11-2026):** `node scripts/api-cpu.ts` mide la CPU de cada ruta con `createApp()` y le resta el tiempo de D1 (`docs/medidas/ca4.6-20261108.md`). El peor p99 en caliente es 2,38 ms (`sync` con 200 operaciones). La primera petición de un *isolate* nuevo cuesta ≈6 ms. La medida que cierra CA4.6 es la de producción, en el panel de Workers (parte 5).
43. **Revisión de los arreglos de la parte 3 y de la parte 4 (08-11-2026; `code-review` sobre `4b46155^..HEAD`):** 10 hallazgos, verificados uno a uno. Se arreglan 9, cada uno con su prueba:
    - **El buzón guardaba el enlace canónico sin tope.** `encodeURIComponent` multiplica un *slug* raro, y un enlace de más de 2 048 caracteres rompía el esquema de la respuesta de `sync` para toda la agenda, para siempre. Ahora se guarda sin *slug* si pasa de `INBOX_URL_MAX` (512).
    - **Lo del buzón podía pisar un juego que llegaba en la misma página.** La agenda de la pestaña relee lo que escribe el motor un poco después. Ahora el motor confirma sin apuntar lo que ya está vivo en IndexedDB, y `inbox-capture` espera antes a `agenda.whenIdle()`.
    - **Todas las respuestas del buzón llevan `message`,** también las de error que salen antes de la ruta: el interruptor, el tipo de contenido, el tamaño y el cuerpo. Los mensajes están en `INBOX_MESSAGES` de `http.ts`.
    - **La respuesta de Steam se lee con tope de verdad** (`readCapped`, ahora común), no entera antes de mirar su tamaño.
    - **`resolve` en la app:**
      - un juego que falla él solo (`later` de alcance `one`, con 502 `steam_unavailable`) ya no para a los demás; sin red, con 429 o con 503, todo espera (`all`);
      - lo que llega mientras se pregunta también se pregunta;
      - cada juego, como mucho una vez cada 7 días, también entre sesiones (`meta.resolveAsked`, nueva clave de la §7.2, que es de este dispositivo y se borra con «Borrar todos mis datos»);
      - la agenda solo se vuelve a recorrer cuando crece, no con cada cambio de estado o de nota.
    - **`LegalScreen` usa el `LegalParts` de Ajustes,** ahora que va en su mismo *chunk*, y deja de tener su copia.
    - **Se descarta uno:** acotar el `receive()` de la agenda (`importContext`, `refreshFromCatalog`) a ahora + desfase + 5 min. `core` rechaza con `RangeError` cualquier acción con una HLC que no sea posterior a la de su entrada, así que acotarlo rompería las acciones sobre esas entradas. Lo que va más de 5 min por delante lo vuelve a sellar el motor en la siguiente ronda.
    - **De paso:** la decisión del usuario sobre `resolve` (§10.40), y las pruebas inestables. `data.spec.ts:50` falla en WebKit unas 4 de cada 12 veces, también sin M4; ahora espera al catálogo antes de cada navegación (`catalogSettled`) y pasa 12 de 12. `boot.spec.ts:273` no se reproduce en 40 ejecuciones, ni con 8 *workers*; se deja como está.

44. **Pulido visual y animaciones (10-11-2026, elegido por el usuario).** Sobre «Tinta» (§10.31) y la navegación (§10.33). El usuario pidió un aspecto más profesional y animaciones «nada exageradas», sin animar lo que va mejor quieto, y eligió entre varias opciones de cada cosa en una página con capturas de la app real y demostraciones en vivo (`docs/diseno/pulido/`, montada en `.cache/pulido/index.html`). Los números 34 a 43 son de M4, en su rama.
    - **Aspecto:**
      - **Barra lateral (PC), «Marca de tinta»:** lo activo lleva una marca de tinta en el borde y los contadores de las vistas van en píldora. El buscador cerrado pierde el borde (es un botón más de la barra: lupa, texto y tecla) y su texto cabe entero.
      - **Cápsula del móvil, «Tinta»:** la sección activa es una píldora de tinta, como el botón del buscador.
      - **Filas, «Relieve»:** el mismo tamaño; la portada lleva sombra (`--shadow-cover`) y el título, más peso.
      - **Fila en el móvil, «Estado debajo»:** a ≤479 px el título ocupa todo el ancho y el estado baja a la segunda línea, junto a las marcas (con dos o más, solo sus iconos) o a la fecha de salida. Es solo CSS (`display: contents` en `.entry-row__main`).
      - **Cabeceras de sección, «Con punto»:** nombre en letra normal con el punto del estado (`data-section`); la pista de ordenar solo sale con el puntero o el foco en la sección (en táctil se queda).
      - **Pantallas anchas, «Centrado»:** la columna de 960 px, centrada en su hueco.
      - **Tarjetas, «Relieve»:** `--shadow-card` en vez del filo (en oscuro sigue siendo un filo: una sombra no se vería). La lista del Catálogo conserva el filo: es una lista virtual de millones de píxeles de alto y una sombra difuminada de ese tamaño hacía perder fotogramas al desplazarse en WebKit (`covers.spec.ts`).
      - **Paleta, «Centrada»:** en el PC, al abrirla sale al centro con el campo grande y los resultados en una pieza; su hueco en la barra se queda. Las teclas van en un pie propio.
      - **Ficha, «Ambiente»:** la portada, desenfocada, tiñe la cabecera (`.sheet__ambient`, con la misma imagen que ya cargó la portada: sin peticiones nuevas y nada si las portadas están apagadas).
      - **Aviso, «Píldora de tinta»:** invertido, ajustado a su texto y centrado.
      - **Estados vacíos, «Centrado»:** sin caja de trazos.
    - **Movimiento** (ritmo «Medio»: `--motion` sigue en 160 ms; todo se apaga con «reducir movimiento»):
      - paleta: «Aparecer» en el PC y «Fundir y subir» en el móvil; cerrar es instantáneo;
      - menús y ayuda de atajos: «Crecer desde el botón». Los menús, solo con puntero fino: en WebKit móvil, elegir una opción con el menú aún animándose retrasaba el fotograma de la respuesta de ≈15 a 55–99 ms (CA1.6; tres rondas intercaladas de `agenda-dexie.spec.ts`), así que con el dedo salen de golpe;
      - cambio de estado: «Deslizar» (`list-motion.ts`, FLIP con la Web Animations API). Solo con cambios de la agenda y con la misma vista, filtros y orden; mide nada más que las filas cercanas a la pantalla y no bloquea nada. Soltar una fila arrastrada no se anima;
      - juego recién apuntado: «Destello» (hasta 3 altas a la vez; una importación no destella);
      - poner una marca: «Salto del icono» (`popIcon`, al pulsar el botón);
      - aviso: salida con fundido (130 ms más montado) y una línea con el tiempo que queda (8 s, se para con el aviso);
      - cápsula del móvil: la píldora se desliza (solo CSS, con `data-route`);
      - ficha: «Empuje corto» en el móvil (al volver, la lista entra desde la izquierda: `data-from`) y «Deslizar» como panel entre 768 y 1 279 px;
      - botones: «Hundirse» al pulsar.
    - **Sin animación, a propósito:** cambiar de pantalla (elegido por el usuario), los resultados de la paleta al teclear, filtrar y ordenar, y los esqueletos.
    - **Dos fallos encontrados al comprobarlo:** la compilación minimiza `160ms` a `.16s`, y `motionMs()` lo leía como 0,16 ms (acepta las dos unidades); y `useListMotion` devolvía un objeto nuevo en cada pintado, lo que reenganchaba los gestos y rompía el mantener pulsado (ahora es estable).
    - **`npm run perf` (10-11-2026, CPU al 16 %, CPU ×4 y 500 entradas):** todo pasa menos «tareas largas al teclear o apuntar», que tampoco pasa en `main` medido justo después: 4 tareas de 51–55 ms en la rama y 2 de 50–53 ms en `main`. INP de 64 ms (48 en `main`) y `ui:feedback` de 72,8 ms como máximo (58,8), dentro de sus presupuestos (200 y 100 ms). Con la paleta abierta no se miden las filas: esa medida metía una tarea de 90 ms en el Intro que apunta.
45. **El Catálogo, también en cuadrícula (10-11-2026, pedido por el usuario: «como la búsqueda instantánea de SteamDB»).** Un conmutador Lista / Cuadrícula junto a los filtros; se recuerda en el ajuste `catalogView` (`list` por defecto, así que nada cambia para quien no lo toque).
    - **Tarjeta:** la portada de 2:3 (la misma `library_capsule` de las filas, sin peticiones nuevas), el nombre y los datos debajo; `(+)` en la esquina de la portada y, si el juego ya está en la lista, su estado en una píldora. Toda la tarjeta abre la ficha (el enlace del nombre la cubre).
    - **Virtualización:** la misma lista virtual sobre la ventana, con una fila virtual por fila de tarjetas. Las columnas salen del ancho (tarjeta de 148 px como mínimo, entre 3 y 8 columnas). Nunca menos de 3: con 2, en un móvil estrecho el alto total pasaría el límite de Firefox (§9.1); con 3 a 320 px son unos 13 Mpx.
    - **Igual que en la lista:** las ventanas de 200 filas del Worker, las portadas solo con el desplazamiento parado, el foco itinerante y los atajos (`+`, `1`–`5`, `V`…). En la cuadrícula, ↑ y ↓ cambian de fila de tarjetas y ← y → van a la de al lado.
    - **Solo en el Catálogo.** Mi lista sigue en filas: allí la fila lleva el estado, las marcas, el orden a mano y los gestos, que en una tarjeta no caben.
    - **Pruebas:** `catalog.spec.ts` (columnas, teclado, `(+)`, que se recuerda y sin desplazamiento horizontal), en Chromium y WebKit.

46. **Arreglos de la revisión del 16-11-2026 (pedidos por el usuario).** Una revisión completa (código, pruebas, diseño y producto) encontró estos fallos en producción; el usuario pidió empezar por los rápidos. El 45 es de la vista en cuadrícula, en su rama.
    - **Intro apuntaba otro juego** (`Palette.tsx`, `onEnter`). Con la respuesta de la última tecla en vuelo, Intro esperaba a los resultados nuevos y apuntaba su primera fila, aunque se hubiera elegido otra con ↑/↓ sobre los visibles: «hollo» + «w», ↓↓ e Intro apuntaba Hollow Knight y no Grimm's Hollow; ↑ a «a mano» apuntaba el de Steam. Pasaba en un móvil lento y al pasar de `boot` a `full`, y era lo que hacía inestable `links.spec.ts:92`. Ahora la fila elegida manda: se busca la misma en los resultados nuevos y, si ya no está, no se apunta nada y la pista dice «Elige un resultado» (la regla de la §8.7: Intro nunca apunta lo que no se ha elegido). Dos E2E nuevos en `palette.spec.ts`, que fallan sin el arreglo.
    - **Los enlaces de los juegos para adultos** (`store.steampowered.com/agecheck/app/<appid>/…`) no se reconocían: se ofrecía un alta a mano con la dirección como título. `parseSteamLink` acepta ahora `agecheck/` antes de `app/`.
    - **La fila de Mi lista en anchos intermedios.** Las acciones rápidas (Empezar y las tres marcas) eran invisibles sin el puntero, pero ocupaban unos 200 px: con la barra lateral abierta, a 768 px el título medía 0 px y a 960 se cortaba con un hueco vacío al lado. Ahora van dentro de `.entry-row__main`, en posición absoluta, y salen sobre el final del título con el fondo de la fila y un degradado. Con la lista por debajo de 640 px (*container query* `entry-list`) no salen: quedan el menú «…» y los atajos. El enlace del título ocupa solo su texto.
    - **Tamaño táctil (WCAG 2.5.8):** a 320 px, axe daba `target-size` grave en el título de la fila (22,5 px de alto, con el área del estado justo debajo). Ahora mide al menos 24 px. `wcag.spec.ts` pasa axe en Mi lista a 320 px.
    - **Primer uso:** la lista vacía decía «escribe su nombre y pulsa Intro», y en el móvil no había ningún campo a la vista. La acción principal es ahora un botón con forma de buscador, «Apunta tu primer juego…» (con `Ctrl+K` en el PC), que abre la paleta; «Explorar el catálogo» pasa a secundario. El aviso de Safari en el iPhone espera al primer juego: con la agenda vacía no hay nada que perder.
    - **Próximos vacío** ofrecía «Quitar los filtros» sin ningún filtro puesto. Ahora lleva al catálogo, a «Próximamente».
    - **Vista previa al compartir:** `index.html` lleva etiquetas Open Graph (título, descripción, el icono de 512 px y `twitter:card` `summary`). Las direcciones son absolutas: con un dominio propio, cambian ahí.
    - **Licencia (decisión del usuario):** todos los derechos reservados. El repositorio es público y no tenía `LICENSE`; ahora lo tiene, en español y en inglés, y los README lo enlazan. `package.json` ya decía `UNLICENSED`.
    - **No entra en `main`:** un `/assets/*.js` que no existe responde 200 con el `index.html` del *fallback*, y `_headers` lo cachea un año como `immutable`. Arreglarlo necesita un *script* de Worker, y `main` no lo tiene: va en la rama de M4, que ya lo tiene, y llega a producción con la parte 5.
47. **M4 parte 5: preparar el despliegue (16-11-2026, en la rama `m4-sincronizacion`; cambia §11.2 y §12.5, y ADR-011, «Despliegue»).** Con el responsable de los textos y el permiso de D1 que dio el usuario, la rama queda lista para pasar a `main`.
    - **`main` en la rama** (`07ad714`): el pulido visual (§10.44) y los arreglos de la revisión (§10.46). Chocaron nueve ficheros y se conservan las dos partes. En Mi lista vacía, los textos de la agenda que vuelve (M4) van sobre el botón que abre la paleta, y «Explorar el catálogo» queda secundario. `.toast__message` se ajusta a su texto (la píldora) y parte los nombres largos de dispositivo (WCAG 1.4.10).
    - **El responsable** (`ab3de52`): el nombre del README y de `LICENSE` y el correo que dio el usuario, en `legal/controller.ts` y en el registro de actividades. El art. 13 RGPD pide la identidad del responsable, así que no se usa un alias. Los dos salen en la web y en el repositorio público.
    - **D1 en la UE:** `ga-agenda`, creada con `npx wrangler d1 create ga-agenda --jurisdiction eu` en la cuenta de `ga-web`. `wrangler d1 info` da `"jurisdiction": "eu"` y la región EEUR, así que el plan gratuito admite la jurisdicción. El id va en `wrangler.jsonc`.
    - **Migraciones antes del código:** `deploy-web` aplica `wrangler d1 migrations apply DB --remote` antes de `wrangler deploy`, y si fallan no despliega nada. Durante unos segundos sigue sirviendo la versión anterior con la base nueva, así que cada migración tiene que valer también para el código anterior: solo añadir, nada de quitar ni renombrar en la misma versión. `wrangler rollback` devuelve el código, no D1.
    - **Dos cuentas de Cloudflare:** `ga-web` y D1 van en una y `ga-catalog` en otra (§11.3). El permiso «D1: Edit» va en el *token* de la de `ga-web` (`CLOUDFLARE_API_TOKEN`), no en el del catálogo (`CATALOG_CLOUDFLARE_API_TOKEN`).
    - **Prueba de humo de la micro-API:** `deploy-web` comprueba que `/api/v1/prueba-de-humo` responde JSON, con reintentos como los de la SPA: esa respuesta solo la da el Worker, y sin él sería el `index.html` del *fallback*. Se acepta 404 o 503: si no, apagar la micro-API con el interruptor pondría el despliegue en rojo.
    - **El 404 de `/assets/` no llega a producción** (visto en el primer despliegue, `deploy-web` 43964492038, que lo comprobaba y salió en rojo después de desplegar). Con `run_worker_first` en forma de lista, Static Assets no mira `Sec-Fetch-Mode`: lo que no está en la lista recibe el *fallback* sin pasar por el Worker, también un `fetch()` (lo dice la documentación de Cloudflare, «Single Page Application»). La ruta de `worker/app.ts` y su prueba se quedan, pero hoy no actúan. Para que actuaran, `/assets/*` tendría que ir en `run_worker_first`. Eso pasa todo el JS por el Worker: cuenta para las 100 000 peticiones diarias del plan gratuito. Y la documentación no dice si `_headers` (la caché de un año) vale para lo que sirve `ASSETS.fetch()`. Queda como mejora aparte, con una prueba antes; la prueba de humo ya no lo mira.
    - **`SYNC_ENABLED` a `"1"`**, con `scripts/legal-guard.test.ts` en verde.
    - **Desplegado el mismo día**, con el visto bueno del usuario (`main` en `426d0fa`, por avance rápido):
      - el primer `deploy-web` (43964492038) aplicó las migraciones 0001 y 0002 y desplegó, y el plan gratuito admite `ratelimits`. Salió en rojo por la comprobación de `/assets/` (arriba);
      - el segundo (43965893460), en verde, sin migraciones nuevas;
      - una prueba contra producción pasó tres veces en verde: activar, apuntar, emparejar otro dispositivo, bajar lo apuntado, lista de dispositivos, borrarlo todo y el 401. D1 quedó vacía. `smoke:web`, en verde.
    - **CA4.6, primera muestra** (`docs/medidas/ca4.6-20261116-produccion.md`): en caliente, de 1 a 4 ms; la primera petición de cada ruta en un *isolate*, de 9 a 14 ms; ninguna cortada. Con tan poco tráfico no cierra el criterio: falta el p99 del panel tras una semana de uso.
    - **Queda:** el p99 de CA4.6 en el panel, las pruebas en el iPhone y, como mejora aparte, el 404 de `/assets/`.
48. **Mi lista con miles de juegos (17-11-2026, en la rama `lista-grande`; Fase 2, parte 1; cambia §9.5, punto 1, y §12.3).** Es lo previo a importar la biblioteca de Steam, que el usuario pidió empezar por aquí («empieza por la parte 1»). Con 5 000 juegos, abrir Mi lista costaba 8 s y cambiar un estado, 2,4 s, con CPU ×4.
    - **Desde 300 filas a la vista** (`VIRTUAL_FROM`, sumando las secciones), cada sección pinta solo las cercanas a la pantalla, con 12 de más por arriba y por abajo. Las demás se sustituyen por dos huecos (`li.entry-list__gap`) con su alto. Por debajo de 300 se pintan todas, como antes. Está en `SectionRows.tsx`.
    - **Las filas siguen en el flujo de la página**, entre los huecos, y no colocadas con `transform` como en el Catálogo. Así el deslizado a la sección nueva (FLIP), el asa `::` y los estilos de la lista funcionan igual.
    - **Sin librería:** todas las filas miden lo mismo (76 px de `--row-h`; en el móvil, con «Estado debajo», se mide la primera pintada), así que qué filas tocan es una división (`visibleRange`). TanStack Virtual, la del Catálogo, sumaba 9 KB brotli al JS inicial, donde va Mi lista.
    - **Accesibilidad (§9.7, 4.1.2):** la fila del *tabindex* itinerante no se desmonta nunca, y cada fila lleva `aria-setsize` y `aria-posinset`. ↑/↓, Inicio y Fin van por `id`: si la fila de destino no está pintada, se pinta y después recibe el foco.
    - **`J` y `K` en la ficha:** Mi lista publica su orden (`publishListOrder`), porque en el DOM ya no están todas.
    - **El asa congela** las filas pintadas mientras se arrastra (`onLift` y `onSettle`).
    - **De paso:**
      - `motionMs()` guarda la duración: leerla obligaba a recalcular los estilos en cada cambio de la agenda;
      - `useReleases` solo recalcula las candidatas y la vista, no los lanzamientos de toda la agenda.
    - **Medido con 5 000 juegos** (en Chromium, con `--trace off`):

      | | Antes ×1 | Ahora ×1 | Antes ×4 | Ahora ×4 |
      |---|---|---|---|---|
      | Abrir Mi lista | 1 687 ms | 154 ms | 8 011 ms | 478 ms |
      | «Empezar» (`ui:feedback`) | 962 ms | 35 ms | 2 425 ms | 131 ms |
      | Filtrar «99» | 779 ms | 179 ms | 3 095 ms | 428 ms |

      Se pasa de 3 798 filas y 180 000 nodos a 22 filas y 1 217 nodos. El JS inicial queda en 141,3 KB brotli (presupuesto: 150 KB).
    - **`npm run perf`** (500 entradas, que ya van virtualizadas): todo dentro de presupuesto salvo «tareas largas al teclear o apuntar», que también falla en `main`. En dos pasadas de cada uno, Mi lista visible tras reiniciar baja de 640–701 ms a 258–297 ms, y el INP de 64 a 40 ms. Tareas largas: 1 y 2 en `main`, y 3 y 3 en la rama. La única de más es una de 49–52 ms sin fotograma largo, y según una traza es de maquetar la paleta, no de Mi lista. Casi todas las de `perf` son de la paleta (borrar las opciones anteriores con cada tecla y maquetar sus textos): abaratarla es una mejora aparte.
    - **Pruebas:** la unitaria de `visibleRange` (con una propiedad: toda fila que toca la ventana se pinta) y `list-large.spec.ts`, con 600 juegos en Chromium y WebKit. Esta guarda los juegos directamente en IndexedDB (`putEntries`): en WebKit para Windows cada petición tarda ≈15 ms, e importar 600 juegos, con sus 9 000 operaciones, tardaba 155 s. Si J y K vuelven al DOM, la prueba falla en la fila 18.
    - **Importar una copia JSON va por lotes** de 250 juegos (`IMPORT_BATCH`, en `data-actions.ts`), y entre lote y lote se cede el turno (`yieldToMain`, que pasa del motor de sincronización a `lib/yield.ts`). Cada lote se fusiona y se aplica seguido, sin ceder el turno entre medias, así que se fusiona con la agenda tal como está en ese momento. Calcularlo todo antes y aplicarlo a trozos pisaría lo que se apunte entretanto: lo comprueba una prueba que apunta Terraria entre dos lotes. Las entradas con el mismo `id` van en el mismo lote (`importBatches`), así que los recuentos salen como en una sola pasada. Los ajustes se aplican con el primer lote, y la copia de seguridad se hace antes, como siempre. El CSV sigue de una vez: no lleva HLC, e `importCsv` encadena el orden y las HLC de todo el fichero; partirlo pide cambiar `core`. Con 5 000 juegos, la tarea más larga de la importación pasa de 1 192 ms a unos 80 ms con CPU ×1, y de 5 112 ms a unos 400 ms con ×4. El total sube de 4,2 a 5,0 s (×1), porque cada lote es una transacción y una emisión de la agenda (`docs/medidas/lista-grande-20261117.md`).
    - **Para la importación de Steam:** importar un juego nuevo deja 15 operaciones en la `outbox`, una por campo (el LWW es campo a campo, ADR-011). 5 000 juegos serían 75 000 operaciones: 375 peticiones de `sync` de 200. Hay que decidirlo en la parte 3.
    - **En producción el 17-11-2026**, con el visto bueno del usuario: `main` avanzó hasta la rama (`d50a941`). El `ci` 44114760794 falló solo en `boot.spec.ts:273`, la intermitente conocida (el Worker se saltó `scan`), y pasó al repetir ese trabajo; el mismo *commit* ya había pasado el CI en la rama (44104312686). `deploy-web` 44116619894 y `smoke:web`, en verde (en la segunda pasada, `boot` a los 0,8 s y `full` a los 2,4 s; la primera, justo después de desplegar, dio 4,9 s).

49. **Importar desde Steam, parte 2: iniciar sesión y traer la biblioteca (19-11-2026, en la rama `steam-parte-2`; Fase 2; cambia §10.2–§10.4, §11.1–§11.4, §12.5 y §15.8; ADR-012).** El encargo: `docs/planificacion/prompts/importacion-steam-parte-2.md`. La app trae la biblioteca (juegos, horas y última partida) y la lista de deseados, y las resume; no toca la agenda (eso es la parte 3).
    - **Las cinco decisiones del encargo**, elegidas por el usuario sobre las recomendaciones, con lo medido (con un juego abierto en el PC, ≈1,4× más lento; las proporciones valen):
      - **`verifyLogin` de `steam-signin` 1.0.5, portado a `fetch`** (MIT, con su aviso), y no la librería con `nodejs_compat`: esta añadía 5,1 KiB y ≈14 ms al arranque del Worker (≈38 frente a ≈24 ms), no tiene tiempo de espera, no se puede probar con el `fetch` falso y deja igualmente a la micro-API la ruta de `return_to` y las 17 cifras de `claimed_id`. Portada, 0,6 KiB.
      - **La biblioteca, en *streaming*:** con 5 000 juegos (1,7 MB), leerla y validarla con Zod en el Worker costaba 17–23 ms en frío; pasarla contando bytes, ≈0,3 ms. La lista de deseados también va tal cual (cambio sobre la propuesta, que la compactaba en el Worker): se lee con tope de 1 MiB y solo se comprueba que es JSON. Lo valida todo la app, juego a juego: es una excepción a la §11.3.
      - **El tope de llamadas:** `RL_STEAM` (1105), 10 por minuto y por IP en `start` y `redeem`, y un contador diario global en D1 (`steam_quota`, sin datos de nadie) con 50 000 llamadas. Un tope por SteamID64 y día obligaría a guardar algo del usuario un día entero.
      - **Sin exigir la sincronización:** importar es un gesto del usuario, y D1 solo ve el ticket unos minutos. A diferencia de `resolve` (§10.40), que sale solo.
      - **`STEAM_ENABLED`**, a `"0"` en producción hasta la parte 3, aparte de `SYNC_ENABLED`, y en la app la constante de compilación `__STEAM_IMPORT__`.
    - **Retención del SteamID64: ≤15 min, no ≤10** como decía la §11.2. El ticket caduca a los 10 min, y un segundo Cron Trigger (`*/5 * * * *`) borra los caducados; `start` también los borra de paso. Para cumplir los 10 exactos habría que acortar el ticket o lanzar el *cron* cada minuto (1 440 invocaciones al día).
    - **Lo que añade la micro-API a la §10.2:** el `op_endpoint` tiene que ser el de Steam (si no, ni se pregunta), un parámetro repetido no vale (lo que comprueba la micro-API y lo que lee Steam podrían no coincidir), la consulta tiene tope (8 KiB), y una aserción que no vale o que Steam no confirma gasta el ticket. Si Steam no contesta, el ticket se queda y recargar la página lo reintenta. `redeem` antes del login da 202 y no lo gasta; con otro verificador, caducado o ya usado, 410 `steam_ticket_invalid`, sin distinguirlos.
    - **En la app, dos pasos:** «Importar desde Steam» pide `start` (la primera petición a `/api`), y el botón oficial de Steam es un enlace de verdad en otra ventana. Abrir la ventana con `window.open` tras el `await` de `start` lo bloquearía Safari. Al volver (foco o vista) o con «Ya he iniciado sesión», la app canjea el ticket. Sin cookies, sin `Referer` y sin caché.
    - **Nada en el *build* de producción:** el JS inicial es el de `main` (141,4 KB). Los textos van en `steam/texts.ts` (en `es.ts` subían el inicial 0,6 KB), `SteamImport` va dentro del *chunk* de Ajustes (como *chunk* propio anidado, Rolldown partía el inicial en tres: 142,7 KB con la importación activada), y el botón, en `public/steam/`, fuera de la precaché. Importar la imagen o dejar un `import()` en un módulo descartado los publicaba igual: por eso `__STEAM_IMPORT__`.
    - **Hallazgo: el Service Worker servía la app en las navegaciones a `/api/`.** La vuelta de Steam es una navegación, y en el mismo navegador que la app el usuario habría visto la app en vez de «Listo». Ahora van a la red. Lo encontró el E2E.
    - **Pruebas:** las comprobaciones de OpenID con aserciones como las de Steam (`fixtures/steam/openid/`), firmadas por un Steam falso que recalcula la firma; 24 mutaciones (15 de `callback` y 9 de `redeem`), todas detectadas; el flujo de la app contra la micro-API real (14); el lector (8); y `steam-import.spec.ts` (7 en Chromium y 7 en WebKit, con axe). En la vista previa, lo de Steam va a un mundo por proyecto (`steam-http` y `steam-https`): la app lo pide sin cookies y la vuelta de Steam las lleva, y un proyecto apagaba la importación del otro.
    - **CPU** (`scripts/api-cpu.ts`, con el juego abierto): `start`, p99 de 0,48 ms; `callback`, 0,84 ms; `redeem` con 5 000 juegos, 6,95 ms, de los que ≈2,9 ms son de los *streams* de Node de la prueba (en `workerd` son nativos; el Worker añade ≈0,25 ms). `redeem` tiene su propio presupuesto, 10 ms. En el dispositivo, el bloque más largo de leer 5 000 juegos es el `JSON.parse` (4–10 ms con CPU ×1): la app cede el turno tras él y cada 500 juegos.
    - **Ojo, para quien mida:** con el tope de producción (16 MiB), las pruebas del tope movían 17 MiB y hacían fallar, con la batería entera, una prueba de tiempos de `core`; el tope es inyectable y las pruebas usan 1 MiB. Y si una de esas pruebas falla con `rejects`, Vitest se cuelga intentando pintar los 17 MiB.
    - **Legal:** la política (versión 2) y el registro de actividades cuentan la importación, y `legal-guard` no deja `STEAM_ENABLED` a `"1"` sin ella.
    - **La prueba a mano con Steam de verdad (20-11-2026; ADR-012, «Prueba a mano»).** Con `wrangler dev` en `http://127.0.0.1:8787`, sin túnel: el modo automático no deja al asistente abrir un túnel público, y no hacía falta, porque Steam acepta el *realm* con puerto. Con la cuenta del usuario, el login y el canje, a la primera: la vuelta de Steam en 316 ms (con `check_authentication` de verdad) y `redeem` en 634 ms, con 105 juegos (34,6 KB) y 7 deseados que pasan todos los esquemas. La app dice «Hemos encontrado 105 juegos en tu biblioteca y 7 deseados».
      - **Campos:** como las *fixtures*, salvo que Steam no manda `has_dlc` y sí `has_leaderboards`, y `playtime_2weeks` va justo tras `name`; `has_community_visible_stats` a veces falta. Las *fixtures* se ajustan y su README lo cuenta.
      - **Sin comprobar, por decisión del usuario o por no tener otra cuenta:** el perfil con «Detalles de juegos» privado, la biblioteca vacía, la lista de deseados vacía o privada, el juego compartido en familia y el juego marcado como privado. Los cubren las *fixtures* y los E2E con la forma documentada (§10.1). La clave es de la misma cuenta que se probó, así que con ella no se sabría si Steam esconde los juegos privados a otras claves.
      - **El montaje local que sirve** (ESTADO-SESION §0): el *build* de producción con `VITE_STEAM_IMPORT=1` y el catálogo publicado copiado en `dist/catalog-dev/`. Los de `pipeline/out` y `fixtures/catalog` van firmados con la clave de desarrollo, que ese *build* rechaza (§11.3), y `ga-catalog` solo admite por CORS el origen de producción. Sin catálogo, la app no busca ni pone nombres, y en la primera prueba pareció que la importación no iba. Y `--env-file` con una ruta relativa no carga nada y no avisa: la micro-API respondía `steam_disabled`.
    - **`perf` de la verificación final (20-11-2026):** con Discord y Brave abiertos (≈20 % de CPU), dos pasadas de la rama y una de `main` seguidas. Todo dentro de presupuesto salvo «tareas largas al teclear o apuntar», que también falla en `main` (§10.48): 2 y 2 tareas en la rama (50–55 ms) frente a 3 en `main` (56–64 ms). La primera pasada de la rama salió más lenta en todo, también en la búsqueda de la «Parte 1», que la rama no toca (`search:ready` en la primera visita, 1 341 ms); en la segunda, 817 ms, frente a 951 de `main`: era la carga del equipo.
    - **Para la parte 3, lo que decidió el usuario (20-11-2026):** todos los juegos de la biblioteca entran en la agenda como «Comprado» y, si tienen todos los logros, también como «Platinado». «Y ya, de momento.» Cambia la tabla de la §10.1, que solo marcaba «Comprado» en las entradas existentes y dejaba Platinado como sugerencia de la parte 4: la comprobación de logros pasa a la 3. Al hacerlo, hay que tener en cuenta los *Achievement Sets* (§10.1): los DLC en conjuntos aparte y los logros archivados.
    - **Para la parte 3** (resuelto en el punto 50): dónde guardar lo traído (`meta` con caducidad, o solo en memoria) y cómo aplicar sin 15 operaciones por juego en la `outbox` (§10.48); el texto «No guardamos nada de tu cuenta de Steam» de Ajustes › Privacidad, si se guarda algo; y encender `__STEAM_IMPORT__` y `STEAM_ENABLED` en producción, con la clave como secreto del Worker.

50. **Importar desde Steam, parte 3: los logros, el resumen y aplicar (20-11-2026, en la rama `steam-parte-3`; Fase 2; cambia §10.1, §10.3, §10.4, §11.2 y §15.8; ADR-012, «Parte 3»).** El usuario pidió «empieza con la parte 3».
    - **Lo que decidió el usuario:** todos los juegos de la biblioteca entran como Comprado y, si tienen todos los logros, como Platinado («y ya, de momento»); los que no estaban, según lo jugado (eligió la recomendación): sin jugar, **Sin empezar** (abajo); jugados en los últimos 14 días, Jugando; los demás, En pausa. Lo que ya estaba no cambia de estado: solo gana las marcas. Platinado lleva a Completado, con el día del último logro en `completedAt` (si estaba vacía) y `platinumAt`.
    - **Un estado nuevo, «Sin empezar» (`not_started`), por decisión del usuario** al probarlo: «los juegos no se añadirán a un Quiero jugar sin que el usuario los añada, la importación no puede saber qué juegos sí y qué juegos no». Entre no añadirlos, En pausa o un estado nuevo, eligió el estado nuevo. Es el sexto (§3.3), el último de la lista para no mover los atajos 1–5 (el 6 lo pone), con la caja («package») de Phosphor y un marrón apagado (`#7A5C2E`, 5,26:1 en claro; `#D4B483`, 6,80:1 en oscuro). No sale en «Pendientes»; en «Todos», la última sección, plegable; tiene su vista; «Empezar» (→, el gesto) lo pasa a Jugando. El modelo, la validación del servidor, el CSV y la copia lo aceptan solos (todo sale de `STATUSES`). **Compatibilidad:** la app y la micro-API van en el mismo Worker, así que el servidor nunca va por detrás de la app; una pestaña con la versión anterior que baje un «Sin empezar» por la sincronización (la app no valida los valores que bajan) lo pinta mal hasta ponerse al día, que es sola (§10.29).
    - **Sin respuesta del usuario, lo prudente:** la lista de deseados va como casilla del resumen, desmarcada («y ya, de momento»), y nada se aplica sin pulsar «Aplicar». Un solo «Deshacer» lo quita todo.
    - **Paso 0, con la cuenta del usuario** (`.cache/steam-probe/steam-achievements*.ts`, que no escriben nada de la cuenta): con clave, solo sirve `ISteamUserStats/GetPlayerAchievements`, un juego por llamada (≈0,3 s cada una). `GetAchievementsProgress` (varios por llamada) da 405 por GET y 401 por POST: pide la sesión del usuario. `GetTopAchievementsForGames` no dice cuántos se tienen. `has_community_visible_stats` filtra sin fallos (ningún juego con logros iba sin ella): 73 llamadas en vez de 105. Un 200 sin `achievements` es un juego con estadísticas pero sin logros, y un 403 en JSON («Profile is not public»), uno cuyos logros Steam no enseña. La cuenta tiene 1 platinado.
    - **El pase** (`worker/steam-token.ts`): `redeem` lo pone delante de la biblioteca (`{"token":…,"owned":…}`). Es el SteamID64 y su caducidad (15 min) cifrados con AES-GCM, con una clave que sale de `STEAM_WEB_API_KEY` por HKDF: no hace falta otro secreto, y cambiar la clave de Steam invalida los pases. La §10.4 lo preveía firmado con HMAC; cifrado, la app no puede leer el SteamID64. Solo vive en la memoria de la app, y se olvida al aplicar o cancelar.
    - **`POST /api/v1/steam/achievements`** `{ token, appids }`: hasta 40 juegos por petición, 8 llamadas a la vez, con su límite por IP (`RL_STEAM_ACH`, 1106, 60 por minuto; con `RL_STEAM`, 10, una biblioteca grande tardaría minutos) y el tope diario (un juego, una llamada). A la app solo le llega, por juego, `complete` (con el último `unlocktime`), `incomplete`, `none`, `hidden` o `unavailable`: ni los nombres de los logros ni cuántos. 27 pruebas, una por comprobación: pase caducado, cambiado en cualquier carácter, inventado o de otra clave; cuerpo con otra forma, `Origin`, el interruptor, los límites y cada fallo de Steam.
    - **El alta compacta** (`addImported` de core): un juego que no estaba en la agenda solo escribe `status`, las marcas activas, `rank`, `addedAt`, las fechas del platino, `title` y `deletedAt`: 5 operaciones un deseado, 6 un juego y 9 un platinado, en vez de 15. Lo demás se queda como en un esqueleto, que es lo que vería otro dispositivo, así que la entrada es la misma en todos; una prueba de propiedades (300 casos) comprueba que da los mismos valores que el alta completa y que otro dispositivo llega a la misma entrada. Sobre una lápida o un esqueleto, lo escribe todo. Es la respuesta a las 15 operaciones por juego de la §10.48: con 5 000 juegos, de 75 000 filas de D1 a unas 30 000 (el plan gratuito escribe 100 000 al día).
    - **Lo traído no se guarda:** ni en `meta` ni en D1. Vive en memoria hasta «Aplicar» o «Cancelar»; el texto «No guardamos nada de tu cuenta de Steam» de Ajustes › Privacidad sigue valiendo.
    - **En la app:** `steam/steam-apply.ts`, un *chunk* aparte (con Zod y la parte de core), hace el plan (`planSteamImport` de core, con los títulos del catálogo por `search.lookup`, si no el de Steam y si no «Juego de Steam N») y lo aplica por lotes de 250 con `agenda.applyBatch`, una primitiva genérica: cada lote, con una HLC posterior a sus entradas y calculado con la agenda de ese momento, así que lo apuntado entretanto no se pisa. El resumen dice cuántos entran y dónde, cuántos que ya estaban ganan Comprado o Platinado, cuántos ya estaban al día y de cuántos no se han podido ver los logros.
    - **Ojo, para quien toque la pantalla:** la pantalla de Steam no puede importar módulos del JS inicial (`i18n/es.ts`, `palette-model.ts`): aunque con `__STEAM_IMPORT__` a `false` desaparece, Rolldown arma los *chunks* antes, y el JS inicial pasaba de un fichero de 141,5 KB a seis de 145,7. Con la importación encendida, el JS inicial es de 143,0 KB en tres ficheros (`rank` y `model` de core, que comparten la agenda y el *chunk* de Steam).
    - **Legal:** la política y el registro de actividades, en su versión 3: los logros (solo si están todos y el día del último) y el pase (15 min, solo en memoria).
    - **Comprobado:** `check` (1 477 pruebas con «Sin empezar», JS inicial de 141,6 KB en producción y 143,1 KB con la importación encendida) y `steam-import.spec.ts` (9 pruebas en Chromium y WebKit, 18 de 18, con axe en el resumen y tras aplicar). La batería E2E entera: Chromium, en el CI de la rama (44752908424); WebKit, en local, 115 en verde y 33 omitidas, con `boot.spec.ts:273` en rojo, la intermitente conocida (4 de 5 al repetirla).
    - **Comprobado también:** la prueba a mano con la cuenta del usuario (20-11-2026, en `wrangler dev` en `127.0.0.1:8787` con el catálogo publicado), con «Sin empezar»: «vale todo ok». La vuelta de Steam, 0,40 s; `redeem`, 0,53 s; y los logros de sus 73 juegos jugados con estadísticas, en dos lotes de 2,2 y 1,5 s.
    - **En producción:** en producción y encendida desde el 20-11-2026 (con el visto bueno del usuario, «A main y encenderla»: `main` avanzó hasta `783fc54`; `ci` 44783034568 y `deploy-web` 44783715656 en verde, con `STEAM_ENABLED` a "1", `RL_STEAM_ACH` y el secreto `STEAM_WEB_API_KEY`, que puso el usuario). La importación va ahora dentro del *build* por defecto (`VITE_STEAM_IMPORT=0` la quita), para que el CI, el despliegue y el `check` local construyan lo mismo: JS inicial de 143,0 KB. Comprobado en producción: `start` (201, *realm* de `ga-web`), `achievements` (410 con un pase inventado), Ajustes › Datos y «Sin empezar» en la barra lateral, y `smoke:web`.
51. **Revisión responsive (20-11-2026, en producción desde el 20-11-2026; pedida por el usuario; cambia §9.1 y el «Centrado» de §10.44).** El usuario pidió que la app se viera equilibrada en cualquier resolución, de 320 a 3 840 px, y eligió entre las opciones de una auditoría hecha sobre producción: 18 tamaños y 6 pantallas, medidos con Playwright. No había desplazamiento horizontal en ninguno, pero desde 1 920 px el contenido usaba entre el 25 y el 50 % de la pantalla, y había fallos en la tablet y en el móvil.
    - **Pantallas anchas (opción A):**
      - `--content-max` es `clamp(60rem, 75vw - 15rem, 90rem)`: 960 px hasta unos 1 600 px de ventana y, desde ahí, crece sin saltos hasta 1 440 px (1 200 a 1 920 px);
      - Ajustes se queda en 960 px y los textos legales, en la columna de lectura (`--reading-max`, 44rem);
      - con la lista de 880 px o más (*container query* `entry-list`), cada fila de Mi lista enseña «Juego en» y la fecha que toca según el estado, en columnas alineadas. La fecha es la de terminarlo en Completado; la de empezarlo en Jugando, En pausa y Abandonado; la de apuntarlo en los demás; y, si falta, la anterior que haya (`rowDate`). El estado tiene ancho fijo, para que las columnas no se tuerzan.
    - **El Catálogo en cuadrícula** (§10.45) entra en esta rama.
    - **Tablet (768–1 023 px):** la barra lateral va encogida por defecto, y lo que se elija allí se recuerda aparte (`sidebarCollapsedNarrow`): abrirla en la tablet no la abre en el PC. A 768 px, la lista pasa de 488 a 672 px.
    - **Móvil en horizontal** (táctil y ≤500 px de alto, como 844 × 390): lleva la maqueta del móvil. Antes recibía la barra lateral de 248 px con 390 px de alto y la pista «Ctrl+K».
      - Los márgenes respetan el notch con `env(safe-area-inset-*)`, porque la app usa `viewport-fit=cover`.
      - Los puntos de corte que necesita JavaScript están en `lib/breakpoints.ts`, y la tabla completa, al principio de `tokens.css`.
    - **Letra:** solo el `h1` es fluido (`--text-display`, de 24 a 32 px; en la ficha, como mucho 28). El resto no crece con la ventana: ya la agrandan la escala de Windows y el zoom.
    - **Arreglos:**
      - **La ficha desde 1 280 px:** la lista y el panel van centrados juntos; antes quedaban hasta 1 088 px vacíos entre los dos. El panel crece de 440 a 520 px.
      - **La cápsula del móvil en los textos legales:** la píldora se quedaba bajo Mi lista, con «Ajustes» en blanco sobre blanco, y a la derecha quedaba un hueco de 84 px. Ahora la píldora sigue al enlace con `aria-current`, y la cápsula llega al borde cuando no hay buscador redondo. Los dos `:has()` miran solo la cabecera y la cápsula (§9.5, regla 7).
      - **Ajustes con menos de 44rem (la tablet):** el índice pasa a pestañas encima de la sección (*container query*); antes, la sección se quedaba en unos 210 px de ancho.
      - **La ficha superpuesta (768–1 279 px)** oscurece la lista de detrás; la barra lateral no, porque se puede usar.
      - **Con el dedo, los campos `.field` van a 16 px:** con 15, iOS ampliaba la página al tocar «Filtrar lista…», la nota o las fechas.
      - **Las filas de pestañas y chips que se desplazan de lado** llevan un fundido en el borde por donde siguen. Lo mueve el propio desplazamiento (`animation-timeline: scroll()`), y en Firefox no hay fundido, como antes. Esas animaciones no acaban nunca, así que las pruebas que esperan a las animaciones (`expectAccessible`, `covers.spec.ts`) esperan solo a las de `document.timeline`.
      - **Los textos legales:** las listas llevan viñetas y los títulos, sin mayúsculas.
      - **La cápsula en horizontal** mide como mucho 28rem.
    - **Lo que no se hace, a propósito:**
      - `overflow-x: hidden` en `body`: escondería los desbordes y rompe los `sticky`;
      - letra en `vw`;
      - Mi lista en dos columnas de secciones: rompería la lista virtual de §10.48, y las secciones miden muy distinto.
    - **Pruebas:**
      - en `sidebar.spec.ts`, la barra en la tablet (empieza encogida y recuerda aparte) y el móvil en horizontal (Pixel 7 girado: cápsula, sin barra lateral y la paleta como hoja);
      - en `list-model.test.ts`, `rowDate` y las fechas parciales;
      - medido de nuevo a 18 tamaños × 6 pantallas: ningún desplazamiento horizontal ni elemento fuera de la pantalla. La lista usa el 63 % de la pantalla a 1 920 px (antes, el 50 %) y el 38 % a 3 840 (antes, el 25 %); a 768 px, el 88 % (antes, el 64 %).
    - **CI 44798755726 en la rama, en verde:** comprobaciones, E2E de Chromium y rendimiento, con las 18 medidas con presupuesto dentro. El JS inicial pesa 143,3 KB (antes, 143,0).
    - **En local, con los dos navegadores:**
      - 262 pruebas E2E pasan y fallan 3 de tiempos de WebKit (101 y 113 ms con un límite de 100, y una petición al desplazarse). Esas tres fallan con la batería entera y pasan 3 de 3 solas, como en la Fase 2.
      - Una tanda se colgó al cerrar WebKit y dejó un proceso de red que Windows no deja parar.
    - **Comprobado también, antes de pasarla a `main`:**
      - **Firefox 157** (el de Playwright), con el *build* de la rama: las 108 medidas (18 tamaños × 6 pantallas) coinciden con las de Chromium al píxel, sin desplazamiento horizontal ni elementos fuera. Admite `:has()`, las *container queries* y la sintaxis `not (…)` de las *media queries*; `animation-timeline` no, así que no hay fundido, como se esperaba;
      - **la ventana de la app de escritorio** (1 100 × 760, y con 600 de alto): barra lateral abierta, la ficha superpuesta con la lista oscurecida y nada fuera.
    - **La cuadrícula del Catálogo no pasa de 1 440 px** (lo decidió el asistente, cuando el usuario le dijo «decide tú según sea lo mejor»). Ensancharla solo a ≥2 560 px daría 11–12 columnas, pero:
      - con una pantalla de ancho distinto para cada vista, el conmutador Lista / Cuadrícula y el filtro se moverían al pulsarlo;
      - el Catálogo es para buscar y apuntar deprisa, no para hojear: más portadas por fila alargan el recorrido de la vista sin ayudar a encontrar un juego;
      - con 8 columnas, cada portada mide unos 170 px, como en la biblioteca de Steam.
      Si el usuario lo quiere, el cambio es pequeño: `MAX_COLUMNS` en `CatalogScreen.tsx` y un `max-width` propio para la vista en cuadrícula.
    - **Despliegue (20-11-2026):** `main` avanzó hasta la rama (`0c3fa7f`). `ci` 44810799091 y `deploy-web` 44811564946, en verde; `smoke:web`, «Todo en orden»; y las 108 medidas, repetidas en producción, iguales a las del *build* de la rama.
52. **Llaves de acceso (20-11-2026, en producción desde el 21-11-2026; pedidas por el usuario; ADR-013, propuesta).** El usuario preguntó por crear una cuenta para guardar la información; lo que le preocupa es perder los datos. El asistente desaconsejó el email con contraseña: un *hash* lento no cabe en los 10 ms de CPU del plan gratuito, hay que enviar correos, el email es un dato personal y §2 deja fuera las cuentas. Propuso llaves de acceso, y el usuario dijo «prepara lo de las llaves de acceso» y, con la propuesta delante, «si».
    - **Qué hacen:** lo mismo que el código de recuperación. Abren la agenda en un dispositivo nuevo con la cara, la huella o el PIN, y la llave sigue en el llavero de iCloud, Google o Windows aunque se pierda el dispositivo. El código se sigue enseñando al activar: una llave de iCloud no pasa sola a Windows.
    - **Dónde:**
      - al activar, tras el código de recuperación, «Crear una llave de acceso»;
      - en la vista sincronizada, la sección «Llaves de acceso», con la lista, «Crear» y «Quitar» con la confirmación en el sitio;
      - sin sincronizar o desemparejado, «Entrar con una llave de acceso».
    - **Servidor:**
      - seis rutas en `/api/v1/passkeys` (§5.2) y la migración `0004` (§7.7), que solo añade;
      - verificación propia con `crypto.subtle` (`worker/webauthn.ts`, Ed25519, ES256 y RS256), sin librería: una traería CBOR, ASN.1 y atestaciones que no se usan, y alargaría el arranque en frío de todas las rutas;
      - la app manda la clave en SPKI (`getPublicKey()`), y el servidor comprueba el id dentro de `authenticatorData`;
      - retos de un uso y 5 min, con solo su SHA-256 en D1, purgados por el *cron* de 5 min;
      - como mucho 10 llaves por agenda, `RL_REDEEM` al entrar, `invalid_passkey` para todo fallo y el interruptor `PASSKEYS_ENABLED`;
      - el contador de firmas solo rechaza si el guardado y el nuevo son mayores que 0 y el nuevo no sube, porque las llaves sincronizadas mandan 0.
    - **La cabecera que las bloqueaba:** la `Permissions-Policy` de producción llevaba `publickey-credentials-get=()`. Ahora lleva `(self)` para `get` y `create`. Lo comprueba `scripts/web-headers.test.ts`, y la vista previa de los E2E sirve la cabecera de `_headers`: el E2E falla con la antigua (comprobado).
    - **Al quitar una llave o borrar la agenda,** la app avisa al llavero con la API de señales (`signalUnknownCredential` y `signalAllAcceptedCredentials`), donde exista. Al entrar con una llave que ya no vale no se avisa: el servidor no distingue ese caso de un reto caducado, y borraría del llavero una llave buena.
    - **Textos legales, versión 4:** la sección «Llaves de acceso», una línea en el resumen y dos filas de plazos. El registro de actividades suma la actividad 7. `legal-guard` exige la sección con `PASSKEYS_ENABLED` a "1".
    - **Paso 0 (comprobado):** la app de escritorio (WebView2, Edge 157) admite llaves, el QR del móvil, los orígenes relacionados y las señales. Con el autenticador virtual de Chromium, las tres firmas se verifican en Node en menos de 1 ms.
    - **Pruebas:**
      - `passkeys.test.ts`: 21 pruebas de las rutas y de cada rechazo. Tres mutantes (sin firma, sin UV y sin origen) se detectan;
      - `sync-client-passkeys.test.ts`: el motor de la app contra la micro-API, con un llavero falso;
      - el modelo, con los textos y cuándo salen los botones;
      - `e2e/passkeys.spec.ts`: dos pruebas en Chromium con su autenticador virtual, por `localhost`, porque una IP no vale como `rp.id`. WebKit no tiene autenticador virtual;
      - `check` en verde: 1 511 pruebas y JS inicial de 144,0 KB (antes, 143,3);
      - los E2E de sincronización, Ajustes, textos legales, WCAG y llaves, en Chromium y WebKit: 54 en verde (las 6 omitidas no son de WebKit);
      - el CI de la rama (44830007457), en verde: comprobaciones, la batería E2E de Chromium y rendimiento;
      - de paso, `steam-achievements.test.ts` («cambiado en cualquier carácter») fallaba 1 vez de cada 16: cambiaba el último carácter del pase en base64url por uno que solo difiere en los 2 bits de relleno. Ahora cambia el bit alto.
    - **En producción el 21-11-2026**, con el visto bueno del usuario («despliega»): `main` avanzó hasta la rama (`9b979c1`), que se conserva.
      - el `ci` 44838295229 falló solo en `boot.spec.ts:273`, la intermitente conocida (el Worker se saltó `scan`), y pasó al repetir los trabajos fallidos. En la primera pasada, `perf`, que solo informa, contó una tarea larga al teclear; en la segunda, ninguna;
      - `deploy-web` 44839354214 aplicó la migración `0004` y desplegó la versión `031d300f`, con la prueba de humo en verde;
      - comprobado a mano en producción: la `Permissions-Policy` lleva `publickey-credentials-create=(self)` y `publickey-credentials-get=(self)`; `POST /api/v1/passkeys/challenge` da 201 con el `rpId` `ga-web.gameagenda.workers.dev` (la tabla nueva existe), y `GET /api/v1/passkeys` sin dispositivo, 401.
    - **Queda:** la prueba del usuario en sus dispositivos: Face ID con iCloud en el iPhone, también en la app de la pantalla de inicio; Windows Hello en Edge y en la app de escritorio; y del móvil al PC con el QR. Después, el ADR-013 pasa a «aceptada».
53. **Mi lista en cuadrícula y la columna a todo el ancho (21-11-2026, en producción desde el 21-11-2026; pedido por el usuario; cambia §9.1, las «Pantallas anchas» de §10.51 y el tope de la cuadrícula del Catálogo de §10.45 y §10.51).** El usuario abrió la app de escritorio, maximizada en su monitor de 2 560 × 1 440, y vio «los huecos que había comentado». Pidió: «me gustaría que fuera más responsiva de modo que no quedaran esos márgenes gigantes. También añade un modo grid en el apartado de Mi lista».
    - **Por qué la app de escritorio aún no lo enseñaba:** la revisión responsive estaba en producción desde el 20-11, pero una versión nueva no entra con la ventana a la vista (§10.29). La app la bajó a los 4 s de abrirse y la puso al minuto de estar en la bandeja. Aun con ella, la columna de 1 440 px dejaba 436 px vacíos a cada lado con la ventana maximizada.
    - **La columna, a todo el ancho:** `--content-max` pasa a `160rem` (2 560 px). Mi lista, el Catálogo y la ficha al lado llenan lo que deja la barra lateral, con el margen de la página (`--page-gutter`, que ahora llega a 40 px).
      - Con 2 560 px de ventana, la lista mide 2 240 px y quedan 36 px a la derecha (antes, 1 440 y 436); con 1 920, mide 1 616 (antes, 1 200).
      - El tope solo se nota en un ultrapanorámico sin escalado (3 440 px o más), donde una fila más ancha ya no se lee de un vistazo.
      - Ajustes (960 px) y los textos legales (44rem) no cambian, a propósito: son formularios y texto de lectura, y estirados se leen peor.
      - En la lista, las filas se estiran: el título queda a la izquierda, y «Juego en», la fecha y el estado, a la derecha. Si al usuario le parece demasiado, las filas anchas pueden enseñar más columnas (las otras fechas, la nota). Está por decidir.
    - **La cuadrícula del Catálogo, sin el tope de 1 440 px ni el de 8 columnas:** las columnas salen de `lib/card-grid.ts`, que comparten las dos cuadrículas (`gridColumns`): tarjetas de 160 px como mínimo, 12 px entre ellas y hasta 16 columnas.
      - Hasta 1 440 px de ancho, salen las mismas columnas que antes; con 2 240 px, 13, de unos 160 px.
      - El porqué del tope en §10.51 (que el conmutador se moviera al cambiar de vista) ya no vale: las dos vistas miden lo mismo.
    - **Mi lista en cuadrícula:** el conmutador Lista / Cuadrícula del Catálogo, ahora `components/ViewToggle.tsx`, va en la cabecera de Mi lista, junto al orden. Se recuerda aparte del Catálogo (`listLayout`, por defecto `list`).
      - Tiene las mismas secciones, vistas, filtros y orden. Cada sección es una cuadrícula de portadas sin caja, como la del Catálogo, con 2 columnas como mínimo (a 320 px, tarjetas de 138 px).
      - **La tarjeta** (`EntryCard.tsx`):
        - sobre la portada, la prioridad arriba y las marcas abajo (con sus iconos a la vista y su nombre para el lector de pantalla);
        - el nombre, en dos líneas como mucho: es el enlace a la ficha y cubre la tarjeta;
        - justo debajo, el estado (el mismo botón y menú de la fila) y «…». Los menús son los de la fila (`row-menus.ts`);
        - en Próximos y por lanzamiento, también la fecha.
      - **La lista virtual (§10.48) sigue funcionando:** todas las tarjetas miden lo mismo, porque el texto va en un bloque de alto fijo. Virtualiza por filas de tarjetas, que se pintan enteras (`SectionRows.tsx`, con `columns`). Mide el alto sin redondear, porque una tarjeta mide fracciones de píxel.
      - **Teclado** (`grid-nav.ts`, `gridStep`), como en un explorador de ficheros:
        - ← y → (y `J` y `K`) van a la tarjeta de al lado;
        - ↑ y ↓ van a la misma columna de la fila de arriba o de abajo, y pasan de una sección a la siguiente;
        - Inicio, Fin y los demás atajos funcionan igual.
      - **No lleva, a propósito:**
        - ni el asa `::` ni deslizar con el dedo, porque arrastrar en dos dimensiones es otro trabajo;
        - ni las acciones rápidas que salen sobre la fila.
        La prioridad se cambia con `Alt+↑/↓` o con el menú «…», y la pista de la sección lo dice; las marcas están en «…»; y «Empezar», en el menú de estado o con `2`.
      - El deslizado de §10.44 va en dos ejes (FLIP con `left` y `top`), y la tarjeta recién apuntada destella entera.
    - **Pruebas:**
      - `card-grid.test.ts` y `grid-nav.test.ts`, con propiedades de fast-check;
      - `e2e/list-grid.spec.ts`, en Chromium y en WebKit móvil:
        - el conmutador, y que se recuerda;
        - las tarjetas del mismo alto, la prioridad, las marcas y axe;
        - los menús de estado y de «…», las flechas en dos ejes y `2`;
        - con 600 juegos: solo las filas cercanas, el alto total, las columnas en su sitio lejos del principio, y Fin e Inicio.
    - **Comprobado:**
      - `check`: 1 525 pruebas, y el JS inicial pasa de 144,0 a 145,1 KB;
      - las E2E de Mi lista, la lista grande, el Catálogo, los gestos, los atajos, la accesibilidad, WCAG, la barra lateral y las capas, en Chromium: 39 pruebas. Una de la paleta falló con la batería y pasó sola 6 de 6. Las de Mi lista, los gestos y el Catálogo, también en WebKit móvil;
      - capturas a 2 560, 1 920, 1 100 (la ventana de la app de escritorio), 390 y 320 px, en claro y en oscuro y también con la ficha al lado, sin desplazamiento horizontal. En el móvil, el conmutador y el orden bajan a una segunda línea bajo el título;
      - la lista grande, la barra lateral y las capas, en WebKit móvil;
      - **el CI de la rama (44901055905), en verde:** las comprobaciones, las E2E de Chromium y el rendimiento.
    - **En producción el 21-11-2026**, con el visto bueno del usuario («despliega»): `main` avanzó hasta la rama (`c2cf58b`), que se conserva. `ci` 44901545448 y `deploy-web` 44901860794, en verde. En producción, el CSS lleva `--content-max:160rem` y la cuadrícula, y `smoke:web` da «Todo en orden».
54. **Más columnas en las filas de Mi lista con la lista muy ancha (21-11-2026, en producción desde el 21-11-2026; pedido por el usuario; amplía la fila ancha de §10.51).** Con la columna a todo el ancho (§10.53), a 2 560 px la fila era el título a la izquierda y, a unos 1 600 px de él, la fecha y el estado. El asistente propuso llenar ese hueco con más columnas (las otras fechas y la nota), y el usuario dijo «añade más columnas a las filas».
    - **Las columnas crecen con el ancho de la lista** (*container queries* `entry-list`, que miden la lista y no la ventana: con la ficha al lado, la lista estrecha enseña menos):
      - **desde 880 px**, como hasta ahora: «Juego en» y la fecha que toca según el estado (`rowDate`);
      - **desde 1 280 px**: «Juego en» y las tres fechas, Apuntado, Empezado y Completado, cada una en su columna de 7,5rem. Platinado y Comprado no, porque ya salen como marca bajo el título;
      - **desde 1 600 px**, además, la nota, en una línea y con su etiqueta, en el hueco entre el título y las fechas. Mide una cuarta parte de la lista (`25cqi`), igual en todas las filas, así que empieza en la misma columna aunque la fila lleve asa y número de prioridad. Con 1 280 px, al título y a la nota les tocarían unos 240 px a cada uno. La nota entera está en la ficha.
    - **Las celdas vacías conservan su ancho**, para que las columnas queden alineadas de una fila a otra y entre secciones; una fila sin nota deja ese hueco vacío. Cada celda lleva su nombre encima, en pequeño, como hasta ahora: no hay fila de cabeceras, que no cabría alineada fuera del contenedor de la lista.
    - **Con 1 920 px de ventana** (1 616 de lista), salen todas; con 1 600 (unos 1 300), las fechas sin la nota; y con la ventana de la app de escritorio (1 100 px), ninguna, como antes.
    - **Pruebas:** `e2e/list-wide.spec.ts`, con la lista a 2 560, 1 600 y 1 280 px: las columnas que tocan en cada ancho, la nota y las fechas empiezan en la misma columna en Jugando (sin asa) y en Quiero jugar (con asa y número), y no hay desplazamiento horizontal.
    - **Comprobado:** `check` (1 525 pruebas; JS inicial de 145,2 KB), las E2E de Mi lista en Chromium y capturas a 2 560, 1 920 y 1 600 px con notas de verdad. El CI de la rama (44902017338), en verde.
    - **En producción el 21-11-2026**, con el visto bueno del usuario («si», tras ver las capturas). Al primer intento de pasarlo a `main` (el usuario había dicho «despliega y añade más columnas a las filas»), el modo automático lo bloqueó: el visto bueno era para lo que ya había visto. `main` avanzó hasta la rama (`e7cbe8d`), que se conserva. Se empujó la referencia sin cambiar de rama, porque otra sesión tenía el árbol principal en su rama `multijugador`. `ci` 44902539169 y `deploy-web` 44902924215, en verde. En producción, el CSS lleva las columnas (`entry-row__fact--column`, `25cqi`), y `smoke:web` da «Todo en orden».
55. **Un estado nuevo, «Multijugador» (21-11-2026, en producción desde el 21-11-2026; pedido por el usuario; cambia §3.3, §7.2 y §9.8).** El usuario vio que había juegos que no encajaban en ningún estado: «Juegos como PEAK, CS:GO, Wallpaper Engine, Overwatch, Golf It… como tal no los puedes completar. Son experiencias multiplayer únicamente». La importación de Steam los había dejado en Jugando o En pausa, y en «Pendientes» se mezclaban con los que sí se acaban.
    - **Lo que se propuso y lo que eligió el usuario:** un estado y no una marca. Con una marca habría que tocar dos cosas, y los juegos seguirían en Jugando dentro de «Pendientes». El asistente propuso «En rotación». El usuario pidió «algo como Multiplayer» y eligió **Multijugador** (`multiplayer`) entre esa opción, «Sin final», «En rotación» y «A ratos».
    - **Cómo funciona:** es el séptimo estado y va el último en `STATUSES`, para no mover los atajos (el 7 lo pone, también en «Apuntar como…»).
      - No sale en «Pendientes», porque no se termina. En «Todos» va justo detrás de En pausa, sin plegar, porque son juegos que se juegan. Tiene su vista (`?vista=multijugador`), y en la barra lateral también va detrás de En pausa.
      - Deslizar a la derecha no hace nada (no tiene final), y cuando el usuario lo deja, va a Abandonado.
      - La fila ancha enseña la fecha de empezar, si la hay, o la de apuntar.
      - Lleva el icono «users-three» de Phosphor y un magenta, el hueco entre el morado de Completado y el rojo de Próximo: `#A3307D` en claro (5,34:1 sobre su chip y 5,63:1 en el fondo más exigente) y `#F285C9` en oscuro (5,92:1 sobre su chip).
      - El modelo, la validación del servidor, el CSV y la copia lo aceptan solos, porque todo sale de `STATUSES`.
    - **Lo que no cambia, a propósito:**
      - **Platinado sigue llevando a Completado.** Cambiar esa regla tocaría la fusión de la sincronización (§7.4), y un juego sin final con todos los logros se puede devolver a Multijugador sin perder Platinado.
      - **`startedAt` solo lo pone Jugando**, como hasta ahora.
      - **La importación de Steam no lo asigna nunca:** Steam no dice qué juegos no tienen final, y «multijugador» no basta (It Takes Two lo es y se acaba). Lo que ya estaba en la agenda no cambia de estado al volver a importar, así que basta con moverlos una vez. Para que no empatara, la lista de deseados pasa al grupo 7 en el orden del plan.
    - **Compatibilidad:** como con «Sin empezar» (§10.50): la app y la micro-API van en el mismo Worker. Una pestaña o la app de escritorio con la versión anterior que reciba un «Multijugador» por la sincronización lo pinta mal hasta actualizarse, y se actualiza sola (§10.29).
    - **Pendiente, por decisión del usuario («solo el estado nuevo»):** Wallpaper Engine no es un juego, y lo suyo es «Quitar de mi lista». Pero la importación de Steam solo se salta lo que sigue en la agenda (`planSteamImport`, `isLive`): un juego quitado vuelve a entrar en la siguiente importación. Que la importación respete lo quitado queda para más adelante.
    - **Comprobado:** `lint`, `typecheck` y 1 536 pruebas. El JS inicial pasa de 145,2 a 145,5 KB, casi todo por el trazo del icono. Con toda la batería, una prueba de tiempos del índice persistido (`search.persist.test.ts`, «empaqueta a trozos…») falló una vez y pasó sola 3 de 3: no toca nada de esto. En Chromium, las E2E de Mi lista (también la fila ancha y la cuadrícula), la paleta, los atajos y la importación de Steam (38 en verde y 1 omitida); la nueva de Mi lista (el menú, el `7`, la vista y «Todos», con axe), también en WebKit móvil. Capturas en claro y en oscuro a 1 440 y 390 px: la vista, la cuadrícula, «Pendientes», «Todos», el menú de estado, la ficha y «Apuntar como…».
56. **Las vistas de la barra lateral, por etapas (21-11-2026, en producción desde el 21-11-2026; pedido por el usuario; cambia §9.1).** Con Multijugador ya hecho (§10.55), el usuario pidió «un ordenamiento inteligente» de la barra lateral, en la parte donde están las vistas. Eran diez en una lista plana, con el orden de la §9.1 y las vacías a la vista.
    - **Lo que se propuso y lo que eligió el usuario:** cuatro opciones con su maqueta: por etapas y escondiendo las vacías (la recomendada); por etapas, con todas a la vista; por número de juegos; y por uso. El usuario eligió **por etapas, escondiendo las vacías**. Las dos últimas cambian las vistas de sitio cuando se mueven juegos o con el uso, y entonces no se encuentran de memoria.
    - **Cómo queda** (`VIEW_GROUPS` y `shownViewGroups` en `list-model.ts`):
      - el orden es fijo: Pendientes, Próximos y Todos, bajo «Vistas»; después **Ahora** (Jugando y Multijugador), **Por jugar** (Quiero jugar, En pausa y Sin empezar) y **Terminados** (Completado y Abandonado);
      - cada etapa lleva un título pequeño, gris y sin mayúsculas (un `h3` que da nombre a su lista), para que se lea como parte de «Vistas» y no se confunda con la sección «Jugando ahora» de las portadas, que va debajo;
      - **una vista de estado sin ningún juego no sale**, y una etapa sin vistas, tampoco. La abierta sale siempre, aunque se quede vacía; si no, desaparecería con el último juego que se va. Pendientes, Próximos y Todos salen siempre, y Próximos no se esconde con 0 para que no salte al llegar las fechas;
      - **qué vistas salen no depende del filtro de compra:** se cuenta sin filtrar, y el contador sigue enseñando el filtrado. Con «Comprados» puesto, una vista con 0 comprados sigue en su sitio;
      - las pestañas de vista (el móvil y la barra encogida) siguen el mismo orden y esconden lo mismo, sin títulos. La tira del móvil es más corta, pero a 390 px enseña Pendientes, Próximos y Todos, y Jugando queda cortado (antes, la tercera era Quiero jugar). Queda por ver con el usuario si el móvil debe ir con las de estado primero.
    - **Comprobado:** `lint`, `typecheck` y 1 537 pruebas, con una de `shownViewGroups` (el orden, la abierta vacía, sin juegos y que cada vista esté en un grupo una sola vez). El JS inicial pasa de 145,5 a 145,6 KB. Las E2E de la barra lateral (ahora también el orden, las etapas y la vista escondida), Mi lista, la ficha, WCAG y Dexie: 27 en Chromium y 12 en WebKit móvil. Capturas en claro y oscuro: con «Pendientes» abierta, «Sin empezar» (0) no sale; con «Sin empezar» abierta, sale en su sitio.
    - **Cambio del 21-11-2026, a petición del usuario («haz esto»):** en las pestañas de vista (el móvil y la barra encogida), Pendientes y después los estados, por etapas; Próximos y Todos, al final (`tabViewsOf`). La barra lateral no cambia. A 390 px se ven Pendientes, Jugando y Multijugador, y Quiero jugar asoma cortada.
    - **Y la pestaña abierta, siempre a la vista (21-11-2026; el usuario: «haz lo que tú veas»):** el orden se queda como el de la barra, porque «Pendientes» ya enseña la sección Quiero jugar, con su prioridad, y la pestaña cortada al borde ya avisa de que la tira sigue. Lo que fallaba era otra cosa: al abrir una vista del final (Software, Todos) por la URL o desde la barra encogida, su pestaña se quedaba fuera de la tira. Ahora la tira se desplaza sola hasta ella, con 24 px de más (`lib/reveal.ts`). Mueve solo el `scrollLeft` de la tira, nunca la página: `scrollIntoView` también desplazaría en vertical al restaurar el desplazamiento. Una E2E a 390 px lo comprueba (sin el arreglo, la pestaña quedaba entera fuera). **En producción desde el 21-11-2026** (el usuario: «si»): `main` en `e5339f5`, `ci` 44910285478 y `deploy-web` 44910669876 en verde, y `smoke:web`, «Todo en orden». Antes, dos CI fallaron cada uno en una prueba distinta que no toca esto: `passkeys.spec.ts:52` (la agenda tardó más de 15 s en llegar al segundo dispositivo; en local, 3 de 3) y `list-wide.spec.ts:49`, que tenía una carrera propia: escribía la nota y navegaba con `goto` antes de que se guardara. Ahora espera a verla guardada (`e5339f5`).
    - **En producción (las dos, §10.55 y §10.56):** desde el 21-11-2026, con el visto bueno del usuario («si despliega»). `main` avanzó hasta la rama `multijugador` (`7cba297`), que se conserva. El CI de la rama (44903586746 y 44904477995), el de `main` (44904585259) y `deploy-web` (44904931653) terminaron en verde; `smoke:web` dio «Todo en orden», y el JS servido lleva «Multijugador», «Por jugar» y «Terminados». La app de escritorio se pone al día sola tras un minuto con la ventana en la bandeja (§10.29). Sigue por decidir con el usuario el orden de las pestañas del móvil.
57. **Un estado nuevo, «Software», y la importación de Steam lo rellena (21-11-2026, en producción desde el 21-11-2026; pedido por el usuario; cambia §3.3, §7.2, §9.1, §9.8 y §10.1; ADR-012, «Software»).** El usuario: «en cuanto a Wallpaper Engine crea una tag que sea SOFTWARE y mete ahí lo que sea software y no juegos». Antes había dejado para más adelante que la importación respetara lo quitado (§10.55); esto lo resuelve de otra forma: un programa ya no se queda entre los juegos.
    - **El estado:** `software`, el octavo (atajo 8, también en «Apuntar como…»), con el icono «app-window» de Phosphor y un verde lima, en el hueco entre el naranja de En pausa y el verde azulado de Jugando: `#4A7212` en claro (4,91:1 sobre su chip) y `#9FD356` en oscuro (7,79:1). No sale en «Pendientes» ni avanza con el gesto; en «Todos» va el último, plegado, y en la barra lateral, en una etapa nueva, «Otros». Como «Sin empezar» y Multijugador, el modelo, el servidor, el CSV y la copia lo aceptan solos.
    - **Cómo sabe la importación qué es software:** la tienda de Steam lo dice en `IStoreBrowseService/GetItems` (`type` 6). Probado el 21-11-2026: Wallpaper Engine, Blender, Aseprite, Lossless Scaling, Borderless Gaming, Soundpad y Source Filmmaker dan 6; CS2, PEAK, Apex Legends y Garry’s Mod, 0. Las herramientas internas (Source SDK, los redistribuibles) no salen en la tienda: sin `type`, cuentan como juego.
      - El catálogo solo tiene juegos (`include_games`, sin `include_software`), así que la app pregunta solo por lo de la biblioteca que no está en él: una biblioteca normal, una petición.
      - El *worker* no podía añadirlo a `redeem`, que pasa la biblioteca en *streaming* sin leerla (CPU). Hay una ruta nueva, `POST /api/v1/steam/types` `{ token, appids }`: 200 apps por petición, una llamada a la tienda, sin clave y sin el SteamID64; `RL_STEAM_ACH` y 1 del tope diario.
      - Si la tienda no contesta, todo cuenta como juego, como antes: un juego nunca acaba en Software por error.
    - **El plan:** lo nuevo que es software entra en Software, por nombre, sin Platinado (un programa no se platina) y sin preguntarle los logros. **Lo que ya estaba en otro estado también pasa a Software**, porque el usuario pidió «mete ahí lo que sea software»: cambia la regla de «lo que ya estaba no cambia de estado» solo para esto. El resumen lo dice («Uno que ya tenías es un programa, no un juego: pasará a Software»), y el «Deshacer» de la importación lo devuelve. Así, el Wallpaper Engine del usuario pasa a Software en la próxima importación, o a mano con el 8.
    - **Legal:** los textos, en su versión 5 (21-11-2026): Valve recibe los números de las apps que no están en el catálogo cuando se le pregunta si son programas, sin el de la cuenta. El registro de actividades, también en la 5 (actividad 6).
    - **Comprobado:** `lint`, `typecheck` y 1 567 pruebas: 15 de la ruta (`steam-types.test.ts`: lo que es software, una llamada sin clave ni SteamID64, el pase, el cuerpo, el interruptor, los límites, el tope y los fallos de la tienda), las de core (el plan y `markImported`) y 2 del flujo contra la micro-API (`steam-client.test.ts`: solo se pregunta por lo que no está en el catálogo, sin logros para un programa, y con la tienda caída todo cuenta como juego). JS inicial de 145,9 KB. E2E: la importación (10 en Chromium y en WebKit, con una nueva: Wallpaper Engine, que estaba en Jugando, pasa a Software, con axe en el resumen), y Mi lista, la barra, la paleta, los atajos, los gestos y WCAG (51 en Chromium; 28 en WebKit). Capturas en claro y oscuro: la vista, la etapa «Otros», la ficha y las pestañas del móvil.
    - **En producción (con el cambio de las pestañas de §10.56):** desde el 21-11-2026, con el visto bueno del usuario («si»). `main` avanzó hasta la rama `multijugador` (`07259a2`). El `ci` de la rama (44906998671) y el de `main` (44907204030) fallaron solo en `boot.spec.ts:273`, la intermitente conocida (el Worker se saltó `scan`), que en local pasó 4 de 4; el de `main` pasó al repetir los trabajos fallidos, y `deploy-web` (44908027737) terminó en verde. `smoke:web` dio «Todo en orden», el JS servido lleva «Software» y «Otros», y `POST /api/v1/steam/types` con un pase inventado da 410 `steam_token_invalid`. Queda por decidir con el usuario si Quiero jugar debe verse entera en el móvil a 390 px.

58. **Cuentas con email y contraseña, y Steam vinculado que se actualiza solo (26-11-2026, en producción desde el 26-11-2026; pedido por el usuario; ADR-014; cambia §2, RNF-10, §9.1, §10.1 y §11.2; deja sin efecto, para las cuentas, el «sin cuentas» de §3).** El usuario: «me gustaría implementar las cuentas personales, sistema de registro, logueo y que cada usuario pueda tener su cuenta vinculada a su steam para guardar ahí sus juegos».
    - **Lo que eligió**, entre las opciones que le dio el asistente:
      - para entrar, «Email y contraseña»;
      - Steam vinculado, «Actualizar sola»;
      - la cuenta, opcional;
      - los correos, «0 €, sin correos de momento». Cloudflare Email Sending solo envía a cualquier dirección con Workers Paid y un dominio propio, y Resend también pide dominio.

      Después: «dale hazlo todo tú».
    - **Corrección a §10.52 (ADR-013).** Allí se desaconsejó la contraseña porque el *hash* lento no cabe en 10 ms de CPU. Pero cabe si se hace en el dispositivo: PBKDF2-HMAC-SHA256 con 600 000 vueltas, y en el Worker solo un HMAC con el secreto `ACCOUNT_PEPPER`.
    - **La cuenta es la agenda sincronizada con un email y una contraseña.** D1 guarda:
      - el HMAC del email, para buscar la cuenta, y nunca el email;
      - un HMAC de `authKey` con su sal. La contraseña no viaja.

      Rutas: `POST /api/v1/account`, `account/login`, `GET /api/v1/account` y `account/login-details` (y `…/remove`). Migración `0005_cuentas.sql`, solo aditiva, e interruptor `ACCOUNTS_ENABLED`.
    - **Seguridad:**
      - un email desconocido y una contraseña mala dan el mismo `invalid_login`, con el mismo cálculo;
      - `RL_LOGIN`, por IP;
      - el freno por email: 10 fallos en una hora bloquean una hora, también para emails que no existen;
      - riesgos aceptados: sin correos, el email no se verifica, y al crear una cuenta se sabe si un email ya tiene una;
      - «He olvidado mi contraseña»: entrar con una llave o con el código y cambiarla, porque con la cookie basta.
    - **Steam vinculado:**
      - con la sincronización activa, la casilla «Vincular a mi cuenta y actualizar sola cada día» va marcada en «Importar desde Steam»;
      - el canje va a `steam/link`, con la cookie, y el SteamID64 queda en `steam_link`;
      - cada día, tras una ronda buena de la sincronización, `steam/refresh` trae la biblioteca sin login (como mucho una vez cada 20 h por agenda; si no, 202 `too_soon`);
      - la app aplica el mismo plan sin resumen, con «Deshacer» en el aviso, y pide los logros solo de lo jugado en 14 días;
      - en Ajustes › Cuenta y sincronización › Steam: «Actualizar sola», «Actualizar ahora» y «Desvincular Steam».
    - **Lo que el usuario quitó ya no vuelve con la importación** (lo dejado para más adelante en §10.55):
      - `planSteamImport` se salta las lápidas (`counts.removed`);
      - D1 ya no purga las lápidas de `steam:`: a los 90 días les quita el contenido y deja solo `deletedAt`.
    - **Legal, versión 6:**
      - dos secciones nuevas, «Cuenta con email y contraseña» y «Steam vinculado»;
      - la entrada ya no dice «no tiene cuentas»;
      - los plazos de las huellas, de los fallos y del SteamID64 vinculado, y lo que queda de los juegos de Steam quitados;
      - el registro de actividades, en la versión 6, con las actividades 8 y 9;
      - `legal-guard` no deja `ACCOUNTS_ENABLED` a "1" sin ellas.
    - **Lo demás que se decidió al construirlo** está en el ADR-014, en «Construida»:
      - la sección se llama «Cuenta y sincronización»;
      - «Sincronizar sin email» va cerrado;
      - «Cerrar sesión» no lleva la casilla de borrar los juegos;
      - los textos van en el *chunk* de Ajustes.
    - **Comprobado:**
      - `lint`, `typecheck` y 1 643 pruebas;
      - JS inicial de 146,8 KB (antes, 145,9);
      - los E2E de la cuenta, de vincular Steam, de la sincronización, de la importación, de los datos, de las llaves y del buzón, en Chromium y WebKit.
    - **«Cuenta» en la barra lateral (26-11-2026, en producción desde el 26-11-2026; el usuario: «sí, añade «Cuenta» a la barra lateral»; cambia §9.1):** en el PC, entre Catálogo y Ajustes; abre Ajustes › Cuenta y sincronización y se marca ella. En el móvil, en «Más opciones», y la cápsula sigue con tres secciones. El detalle, en el ADR-014, «Construida».
    - **Despliegue (26-11-2026; el usuario: «despliega»):** el secreto `ACCOUNT_PEPPER`, puesto en `ga-web`; `main` avanzó hasta la rama `cuentas` (`46fb599`). `ci` 45867976141 y `deploy-web` 45868645767, en verde, con la migración `0005`; `smoke:web`, «Todo en orden» (la primera vez, recién desplegado, no llegó a bajar el catálogo; la segunda, entera), y `POST /api/v1/account/login` con datos inventados responde 400 `invalid_login`. Queda la prueba del usuario en sus dispositivos.
59. **CA4.6 en producción: el p99 del panel de Workers (27-11-2026; el usuario: «haz el 1 y el 4»).** Se mide en `docs/medidas/ca4.6-20261127-produccion.md`, con la API GraphQL de analítica (`workersInvocationsAdaptive`, lo mismo que el panel), del 16 al 27-11-2026.
    - **No se cumple:** 206 peticiones HTTP, con un p50 de 2,4 ms y un p99 de 19,1 ms (de 5). Sin la prueba del 16-11 y sin la importación de Steam, 105 peticiones con un p99 de 13,0 ms; en la tarde del 21-11, con una sola versión, 55 con un p99 de 9,0 ms. El cron (2 015 invocaciones) se queda en un p99 de 3,5 ms.
    - **No se cortó ninguna:** las 206 acabaron en `success`, sin errores ni `exceededCpu`, también las de 31 ms. El plan gratuito deja pasar ese exceso de vez en cuando, pero no lo promete.
    - **Por qué:** con unas 19 peticiones al día y 15 versiones del Worker en 11 días, muchas son la primera de su ruta en un *isolate* y pagan la compilación (Hono, Zod y `applyOps()`). La importación de Steam es lo más caro (p99 de 31,5 ms en su hora); tampoco cumple los 10 ms que pedía el ADR-012.
    - **Sin desglose por ruta:** ese conjunto no trae la ruta, y `ga-web` no tiene Workers Logs.
    - **Lo que queda por decidir (lo decide el usuario):** abaratar las rutas en frío empezando por Steam (medir en local la primera petición de cada ruta y quitar lo que se prepara en la primera llamada); encender Workers Logs para ver la CPU por ruta, lo que pediría tocar la política de privacidad y el registro de actividades; o ajustar el criterio (el p99 de ≤5 ms para las peticiones en caliente, y ningún `exceededCpu` en las frías). Mientras tanto, CA4.6 queda «no cumplido», y M4 no puede cerrarse hasta resolverlo. **Decidido el mismo día (§10.60):** cambiar el criterio y preparar el Worker al arrancar.
    - **De paso, al poner los documentos al día:** la racha del catálogo para M3 (CA2.1, 7 ejecuciones programadas seguidas en verde) está cumplida de sobra: 24 seguidas, del 03 al 26-11-2026.
60. **CA4.6: un criterio nuevo, y la micro-API, preparada al arrancar (27-11-2026; el usuario eligió la recomendación del asistente: «las dos juntas»; cambia §15.7).** El estudio de §10.59 dio dos opciones sencillas, y se hacen las dos.
    - **El criterio nuevo** (§15.7): en producción, durante al menos una semana de uso, mediana ≤5 ms por petición y ninguna cortada por pasarse de CPU (`exceededCpu`, el error 1102). El p99 se apunta, pero no decide.
      - **Por qué:** lo que importa es que el plan gratuito no corte peticiones, y Cloudflare no corta por una petición suelta. Su documentación dice que cada *isolate* tiene «cierta flexibilidad» para cuando un Worker se pasa del límite de vez en cuando, que solo lo corta si se pasa «de forma constante», y que los cuantiles altos pueden superar el límite sin errores porque las peticiones que se quedan por debajo dejan margen a las demás. Con poco tráfico, además, el p99 es casi el máximo, y lo marcan las primeras peticiones de cada *isolate*.
      - **Con los datos del 16 al 27-11-2026, se cumple:** mediana de 2,4 ms y ninguna cortada (`docs/medidas/ca4.6-20261127-produccion.md`).
      - **Cómo se vigila:** la consulta GraphQL de ese documento, que también cuenta las peticiones por estado (`status`); una con `exceededCpu` lo incumple.
    - **El Worker, preparado al arrancar** (`apps/web/worker/warm-up.ts`, llamado desde `index.ts`): monta el *router* de Hono (el primer `match`) y prepara los 18 esquemas de Zod con los que valida (`safeParse({})`) en el ámbito global, que cuenta como arranque (límite de 1 s, cifra aparte en la analítica) y no como CPU de la petición.
      - **Medido en local:** la primera petición de un proceso nuevo baja de 7,5 a 4,6 ms (en otra tanda, con el PC más cargado, de 8,7 a 5,9); la segunda sigue en ≈1 ms. En `workerd` (`wrangler check startup`), el arranque pasa de ≈50 a ≈59 ms.
      - **Descartado:** lanzar peticiones de mentira al arrancar, que en local dejaban la primera en 2,7 ms, porque leen cuerpos y crean respuestas, y en el ámbito global `workerd` no deja hacer E/S; y el *preset* `hono/quick`, que no mejoró nada (la primera petición, entre 6,3 y 9,0 ms, frente a 7,5).
      - `test/warm-up.test.ts` comprueba que no falta ningún esquema de los que usan `parseBody` y los `safeParse` de la micro-API, que no hace E/S ni pide números aleatorios, y que la micro-API responde igual después.
    - **Lo que no se hace:** encender Workers Logs (pediría tocar la política de privacidad), el plan de pago de Workers (5 $ al mes, contra el «0 €» del usuario) y los lotes más pequeños de la importación de Steam, porque no hay datos de que sean la causa. Para saberlo bastaría con un `wrangler tail` mientras el usuario pulsa «Actualizar ahora» en Ajustes › Cuenta y sincronización › Steam.
    - **Después de desplegar:** repetir la consulta a la semana y apuntar en la medida cuánto bajan las primeras peticiones.
61. **Steam, parte 4: los logros se repasan desde el último repaso completo (29-11-2026, en producción desde el 29-11-2026; el usuario: «hazlo todo tu»; cambia §10.1, §11.2 y ADR-014).** La actualización diaria miraba los logros de lo jugado en los últimos 14 días, contados desde hoy, y así se perdían platinados.
    - **El fallo, reproducido con pruebas antes de arreglarlo:**
      - con la app más de 14 días sin abrir, lo platinado antes de esos 14 días no se marcaba nunca solo;
      - al vincular y cancelar el resumen, la biblioteca entera entraba al día siguiente sin los platinados antiguos.
    - **La regla nueva:** cada dispositivo apunta su último repaso completo (`meta.account.steamAchievementsAt`) y pregunta por lo jugado desde entonces, **menos 14 días de margen**. Sin repaso anterior, por todo lo jugado, una vez. Lo que aún no está en la agenda se pregunta siempre, y lo que el usuario quitó, nunca (el plan ya se lo salta; también al importar a mano).
    - **Qué cuenta como completo:** que contesten todos los lotes y que lo nuevo se guarde. Un juego con los logros ocultos, o que Steam no contesta suelto, no lo impide: los 14 días de margen lo vuelven a mirar si se sigue jugando. Que otro dispositivo la haya traído hace menos de 20 h (`too_soon`) no mueve la fecha de este.
    - **Al vincular** se borra la fecha, y la pone «Aplicar» si contestaron todos los lotes. Al saber que ya no hay vínculo, también se borra.
    - **No toca el servidor ni D1.** El repaso entero, una vez por dispositivo, son 73 llamadas con la biblioteca del usuario. Importar a mano sigue preguntando por todo: es el repaso entero de quien no vincula la cuenta, y pide iniciar sesión en Steam cada vez.
    - **Ojo:** ese primer repaso vuelve a marcar Platinado, con «Deshacer», en un juego con todos los logros al que el usuario se lo hubiera quitado a mano.
    - **Los textos legales, en la versión 7:** la política decía «lo que has jugado hace poco». El registro de actividades, también en la 7.
    - **Los conjuntos de logros (*Achievement Sets*), sin cambios, por ahora.** Valve los sacó de la beta el 11-11-2026 (<https://steamcommunity.com/games/593110/announcements/detail/685269908095762672>). Comprobado el 29-11-2026: la documentación de `ISteamUserStats` no dice nada de conjuntos, archivados ni DLC, y no documenta si `GetPlayerAchievements` los incluye. Hay métodos sin documentar (`IPlayerService/GetUserAchievements` y `GetGameAchievements`, un juego por llamada), que según otros proyectos contestan con una clave normal; no se han probado aquí.
      - **Por qué no se usan:** pueden cambiar sin aviso, son otra llamada o dos por juego, y lo de hoy se queda corto, pero nunca se pasa: un juego con un DLC o un logro archivado sin conseguir no se marca solo, y se marca a mano.
      - **Lo que decide el usuario, si quiere seguir:** si «Platinado» es tener todos los logros (lo que decidió el 20-11-2026) o completar el conjunto del juego base, como en PlayStation. Con lo segundo habría que probar esos métodos con su cuenta.
    - **Comprobado:** 7 pruebas que fallaban con el código de antes; 16 mutaciones, todas detectadas; `check` (1 670 pruebas y JS inicial de 146,8 KB, igual que antes); y los E2E de la importación, la cuenta y el núcleo de arranque, en Chromium y WebKit (31 en verde y 3 omitidas). El CI de la rama, 46251537544, en verde.
    - **Despliegue (29-11-2026; el usuario: «despliega»):** `main` avanzó hasta la rama `steam-parte-4` (`fd49f3e`), que se conserva; `ci` 46252911819 y `deploy-web` 46253348356, en verde a la primera; `smoke:web`, «Todo en orden» (`boot` a los 4,2 s y `full` a los 5,4 s, recién desplegado). En producción, los ficheros servidos llevan el código nuevo y la política en la versión 7, y la micro-API responde (`login` sin datos, 400; `steam/refresh` sin cookie, 401; una ruta inventada, 404). Queda verlo con la cuenta del usuario.
62. **`boot.spec.ts:273`, la intermitente del CI, arreglada, y el asa `::` en la cuadrícula (29-11-2026).**
    - **La prueba:** con el mini-catálogo, un bloque del Worker puede ir de `boot` a `full`, y la prueba exigía ver `scan`, así que dependía de la velocidad del equipo. La app está bien: el cliente repite la consulta al salir de `boot`, sea a donde sea. Ahora `__gaSearchTest.release('scan')` suelta el Worker solo hasta `scan`, y la prueba sigue comprobando los cuatro estados.
    - **Comprobado:** con bloques de 500 ms, la de antes falla 3 de 3 con el mismo error del CI, y la nueva pasa 40 de 40 en Chromium y WebKit; con los de producción (6 ms), 65 de 65 con las de búsqueda y actualización del catálogo.
    - **`data.spec.ts:50` ya estaba arreglada** (§10.43).
    - **El asa `::` (arrastrar) no se hace en la cuadrícula de Mi lista** (estaba por decidir desde §10.53; lo decide el asistente, porque el usuario, al preguntárselo con lo demás, contestó «hazlo todo tu»). Arrastrar en dos dimensiones sobre una lista virtual es otro trabajo, y en la cuadrícula ya se ordena con `Alt+↑/↓` y con «Subir» y «Bajar» del menú. Para arrastrar está la vista de lista.
