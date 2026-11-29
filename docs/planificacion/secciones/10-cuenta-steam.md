## 10. Integración con la cuenta de Steam

**Fase 2.** La cuenta de Steam es una ayuda opcional para importar, nunca un requisito: apuntar funciona sin cuenta y sin red. Reglas fijas:

- **Ninguna llamada a Steam por usuario, con clave o sin ella, antes de un login OpenID verificado.** El prototipo (M0–M4) no hace ninguna.
- **Estado (29-11-2026):** la parte 1 (Mi lista con miles de juegos) está en producción; la parte 2 (iniciar sesión y traer la biblioteca y los deseados), en `main` y desplegada desde el 20-11-2026, con `STEAM_ENABLED` a `"0"` en producción (ADR-012; DECISIONES §10.49); y la parte 3 (los logros, el resumen y aplicar, con Deshacer), en producción y encendida desde el 20-11-2026 (`STEAM_ENABLED` a `"1"`; ADR-012, «Parte 3»; DECISIONES §10.50). La 4, repasar los logros más tarde, está hecha el 29-11-2026 en la rama `steam-parte-4`, sin desplegar (DECISIONES §10.61). Los conjuntos de logros se quedan como están mientras la API documentada no los dé.
- La importación solo **propone**: el usuario revisa y aplica, con Deshacer.
- Las respuestas de Steam no se guardan en D1.

### 10.1 Qué se importa

| Dato | Endpoint | ¿Clave? | Qué propone |
|---|---|---|---|
| Biblioteca y horas | `IPlayerService/GetOwnedGames/v1` (`include_appinfo`, `include_played_free_games`, `skip_unvetted_apps=false`) | Sí | **Comprado** en todos (decisión del usuario, 20-11-2026). Los que no estaban entran según lo jugado: sin jugar, **Sin empezar** (no Quiero jugar: la importación no sabe cuáles quieres jugar; ver §3.3); jugados en los últimos 14 días, Jugando; los demás, En pausa. Los que estaban no cambian de estado: solo ganan la marca. Lo que la tienda de Steam da como software (`IStoreBrowseService/GetItems`, `type` 6, preguntado solo por lo que no está en el catálogo) entra en **Software**, y lo que ya estaba también pasa ahí (DECISIONES §10.57). Nunca los `family_shared` (`GetOwnedGames` no los da); `ownedAt` queda vacío |
| Lista de deseados | `IWishlistService/GetWishlist/v1` (`steamid`) | No (no documentado) | **Quiero jugar**, al final de la lista, si se marca la casilla del resumen (sale desmarcada) |
| Logros | `ISteamUserStats/GetPlayerAchievements/v1`, un juego por llamada. `IPlayerService/GetAchievementsProgress` (varios por llamada) pide la sesión del usuario: con clave, 401 (20-11-2026) | Sí | **Platinado** (y Completado) si tiene todos los logros, con el día del último (decisión del usuario, 20-11-2026) |

No se usa `GetPlayerSummaries`: importar no necesita nombre, avatar ni ubicación. Matices (verificados el 28-10-2026):

- **Privacidad:** hace falta «Detalles de juegos: Público»; si no, `GetOwnedGames` responde `200 {"response":{}}` sin `game_count` y la app muestra una guía corta (`communityvisibilitystate` mide el perfil y no lo detecta). Los juegos marcados como privados no aparecen: la importación puede salir incompleta.
- **Achievement Sets** (beta desde el 15-10-2026 y para todos desde el 11-11-2026; la API documentada no los da, DECISIONES §10.61): los logros archivados no cuentan, los DLC van en conjuntos aparte y un conjunto completado sigue completado. La parte 3 marca Platinado solo cuando `GetPlayerAchievements` da todos los logros del juego por conseguidos: si cuenta también los de los DLC, se queda corta, nunca se pasa. Lo demás, a mano.
- **Coste (parte 3):** 1 llamada por juego jugado con estadísticas (`has_community_visible_stats`): 73 de 105 en la cuenta del usuario, porque ninguno con logros iba sin esa marca. No se pregunta por los que ya son Platinado en la agenda. Van en lotes de 40 por petición a la micro-API (el plan gratuito de Workers admite 50 subpeticiones por invocación), 8 a la vez, y cuentan para el tope diario y el límite de los ToU (ver §11.1). Si un lote falla, la importación sigue sin esos logros y el resumen lo dice. Con Steam vinculado, la actualización diaria solo pregunta por lo jugado desde el último repaso completo del dispositivo, menos 14 días, y por lo que aún no está en la agenda (parte 4; DECISIONES §10.61). Lo que el usuario quitó no se pregunta.

Fuentes: <https://partner.steamgames.com/doc/webapi/IPlayerService> · <https://developers.cloudflare.com/workers/platform/limits/>

### 10.2 Identificación: «Iniciar sesión con Steam»

Steam solo ofrece **OpenID 2.0** a terceros (sin OIDC ni OAuth abierto). La micro-API **porta el `verifyLogin` de `steam-signin` 1.0.5** (MIT) a `fetch` (`worker/steam-openid.ts`): sin clave, devuelve solo el SteamID64. La librería tal cual pedía `nodejs_compat` (usa `https`, `querystring` y `Buffer` de Node), y medido el 19-11-2026 añadía 5,1 KiB y ≈14 ms al arranque del Worker; portada, 0,6 KiB y nada de arranque. Además, se prueba con el `fetch` falso de las pruebas, y lleva un tiempo de espera que la librería no tiene (ADR-012).

Comprobaciones obligatorias (omitirlas es un fallo recurrente, p. ej. CVE-2026-82183):

1. `check_authentication` por POST del servidor a la URL **fija** `https://steamcommunity.com/openid/login`, nunca al `op_endpoint` recibido (que además tiene que ser ese; si no, ni se pregunta).
2. `claimed_id`, `return_to` y `response_nonce` dentro de `openid.signed`.
3. `return_to` idéntico al emitido, ticket incluido: `steam-signin` solo compara esquema y host, así que la ruta y el ticket los comprueba la micro-API.
4. `claimed_id` con `^https?://steamcommunity\.com/openid/id/(\d{17})/?$`.
5. Ticket de un solo uso que caduca en 10 min y solo se canjea con su verificador: una aserción capturada no sirve para otro ticket ni para colar un login ajeno (*login CSRF*).

Y un parámetro repetido (p. ej., dos `claimed_id`) no vale: lo que comprueba la micro-API y lo que lee Steam podrían no coincidir. Cada comprobación tiene una prueba que falla sin ella (24 mutaciones, todas detectadas; ADR-012).

**Canje tipo PKCE:** las apps de la pantalla de inicio de iOS tienen un almacén de cookies distinto del de Safari, donde acaba el login, y una cookie de estado no llegaría a la app. Por eso el ticket se liga a un `challenge` (SHA-256 de un verificador aleatorio de 256 bits que solo conoce la app) y lo canjea la propia app. El envoltorio Tauri (ver §17.3) usa el mismo flujo con el navegador del sistema, sin esquema propio ni puerto local.

**Descartado:**

- **Pegar el perfil, sin login:** cualquiera podría importar un perfil público ajeno; incumple el «solo a petición del usuario» de los ToU y expone la clave, la misma del catálogo, a abuso y revocación.
- Pedir contraseñas o *tokens* de Steam (`steam-session` es solo para cuentas propias) y usar PICS o el protocolo del cliente.
- `passport-steam`: sin versiones desde 2023.

Fuentes: <https://partner.steamgames.com/doc/features/auth> · <https://github.com/DoctorMcKay/node-steam-signin> · <https://openid.net/specs/openid-authentication-2_0.html>

### 10.3 Flujo

```mermaid
sequenceDiagram
  actor U as Usuario
  participant App as GameAgenda (PWA)
  participant API as micro-API (/api en ga-web)
  participant OID as Steam OpenID
  participant W as Steam Web API
  U->>App: Importar desde Steam
  App->>App: verificador aleatorio, challenge = SHA-256(verificador)
  App->>API: POST /api/v1/steam/start {challenge}
  API-->>App: {ticket, url}, caduca en 10 min
  App->>U: botón oficial de Steam (un enlace, en otra ventana)
  U->>OID: pulsa el botón (realm = origen de ga-web)
  U->>OID: inicia sesión
  OID->>API: vuelta a /api/v1/steam/callback?t=ticket con openid.*
  API->>OID: POST check_authentication
  OID-->>API: is_valid:true
  API->>API: comprobaciones de §10.2, ticket hecho con el SteamID64
  API-->>U: «Listo. Vuelve a GameAgenda»
  U->>App: vuelve a la app (foco o «Ya he iniciado sesión»)
  App->>API: POST /api/v1/steam/redeem {ticket, verificador}
  API->>W: GetOwnedGames (x-webapi-key) y GetWishlist, a la vez
  W-->>API: juegos, horas y deseados
  API-->>App: el pase (15 min) y los dos cuerpos de Steam tal cual, en streaming (no-store)
  loop lotes de 40 juegos jugados con estadísticas (parte 3)
    App->>API: POST /api/v1/steam/achievements {pase, appids}
    API->>W: GetPlayerAchievements (x-webapi-key), 8 a la vez
    API-->>App: por juego: todos (y el día del último), no, sin logros u ocultos
  end
  App->>U: resumen: cuántos entran y dónde, y la casilla de los deseados
  U->>App: Aplicar
  App->>App: por lotes de 250 (Dexie y outbox), con un solo Deshacer
```

Con `redeem` antes del login, la micro-API responde 202 y no gasta el ticket. El Worker no lee la biblioteca: con 5 000 juegos pesa ≈1,7 MB, y leerla y validarla con Zod le costaba 17–23 ms de CPU en frío; pasarla en *streaming*, ≈0,3 ms. La valida la app, juego a juego (ADR-012).

### 10.4 Qué se guarda y cómo se prueba

- **Servidor:** las respuestas de Steam solo viajan hasta el dispositivo (`Cache-Control: no-store`, sin registros en `/api/v1/steam/*`). D1 guarda solo el ticket (*hash*, `challenge`, caducidad y, tras el login, el SteamID64): caduca a los 10 min y un Cron Trigger cada 5 min borra los caducados, así que el SteamID64 dura ≤15 min; Time Travel lo conserva 7 días más (ver §11.2). El pase de la importación (parte 3): el SteamID64 cifrado con AES-GCM, con una clave que sale de la de Steam por HKDF (sin otro secreto), que caduca a los 15 min. Lo da `redeem`, sirve para los lotes de logros y solo vive en la memoria de la app: D1 no lo guarda.
- **Dispositivo:** lo aplicado son datos de la agenda y se sincroniza como cualquier cambio. Cada juego nuevo entra con un alta compacta, de 5 a 9 operaciones en vez de 15 (D1 guarda una fila por campo; DECISIONES §10.50). La parte 3 no guarda nada de Steam en el dispositivo: lo traído (con el pase) vive en memoria hasta «Aplicar» o «Cancelar».
- **Clave:** pasa a ser también un secreto del Worker (`wrangler secret put`). La búsqueda de nombres (`x-webapi-key` y el de la variable) se limita entonces a los *assets* del cliente; la del valor lo cubre todo (ver §12).
- **Pruebas:** las comprobaciones de la §10.2, con aserciones con la forma de las de Steam en `fixtures/steam/openid/` (firma falsa, campos sin firmar, `return_to` ajeno, ticket repetido), firmadas por un Steam falso que contesta `check_authentication` recalculando la firma, y `app.request()` de Hono; el CI nunca llama a Steam. Las respuestas de la Web API, en `fixtures/steam/webapi/`. El login real se prueba a mano con `wrangler dev` en `http://127.0.0.1:8787`, sin túnel (20-11-2026; ADR-012, «Prueba a mano»): Steam acepta un *realm* con puerto, y la vuelta la hace el navegador del mismo PC. Lo que se creía antes («`localhost:8787` no sirve») venía de `steam-signin`, que descarta el puerto del *realm*; el `verifyLogin` portado no lo hace. El túnel `cloudflared` solo hace falta para probar desde otro dispositivo. Casos: la cuenta del usuario, comprobada; perfil privado, biblioteca vacía, juego compartido en familia y juego privado, sin comprobar.
