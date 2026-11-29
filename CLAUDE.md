# GameAgenda

Agenda personal de videojuegos: apuntar en segundos los juegos que quieres jugar y llevar su estado (Completado, Platinado, Comprado…), empezando por el catálogo completo de Steam. La prioridad es la captura rápida: la app tiene que ser «rápida y ágil».

## Estado

- Planificación terminada el 28-10-2026. **M0 y M1 cerrados** (30-10-2026; M1 con `v0.1.0`; las medidas en el dispositivo pasan a M3, [issue #1](https://github.com/LucasPrezFdez/gameagenda/issues/1)).
- **M2 cerrado con `v0.2.0` el 05-11-2026** (CA2.1: las ejecuciones programadas de `catalog.yml` del 03 al 05-11, en verde). Catálogo firmado en https://ga-catalog.gameagenda-cat.workers.dev, en su propia cuenta de Cloudflare; app 0.2.0 en https://ga-web.gameagenda.workers.dev (ADR-003 y ADR-007). Cada cambio del pipeline sale en la siguiente ejecución programada.
- **M3 empezado:** la app de escritorio para Windows (`apps/desktop`, Tauri; ADR-010) está cerrada, con CA3.7 y CA3.8 el 02-11-2026. El núcleo de arranque (ADR-009) está en `main` y en producción desde el 06-11-2026. La racha de 7 ejecuciones programadas seguidas en verde está cumplida (24, del 03 al 26-11-2026). Lo demás de M3 que puede hacer el asistente también está hecho; quedan las pruebas del usuario (ver `ESTADO-SESION.md` §0 y §2).
- **M4, en producción desde el 16-11-2026:** la sincronización entre dispositivos (micro-API en `apps/web/worker/`, D1 `ga-agenda` en la UE; ADR-011). CA4.6 se cumple con su criterio nuevo del 27-11-2026 (mediana de 2,4 ms y ninguna petición cortada; DECISIONES §10.59 y §10.60), y el Worker prepara al arrancar el *router* y los esquemas (`worker/warm-up.ts`). Quedan las pruebas en el iPhone.
- **Fase 2 empezada:** la parte 1, Mi lista con miles de juegos (lo previo a importar la biblioteca de Steam), en producción desde el 17-11-2026 (DECISIONES §10.48). La parte 2 de la importación de Steam (iniciar sesión y traer la biblioteca), desplegada el 20-11-2026 (ADR-012, DECISIONES §10.49). La parte 3 (los logros, el resumen, aplicar y el estado «Sin empezar»), en producción y encendida desde el 20-11-2026 (DECISIONES §10.50). La 4, el repaso de los logros con Steam vinculado, hecha el 29-11-2026 en la rama `steam-parte-4`, sin desplegar (DECISIONES §10.61). Las llaves de acceso para abrir la agenda sincronizada (ADR-013), en producción desde el 21-11-2026 (DECISIONES §10.52); queda probarlas en los dispositivos. Las cuentas con email y contraseña y Steam vinculado que se actualiza solo (ADR-014), en producción desde el 26-11-2026 (DECISIONES §10.58); queda probarlas en los dispositivos.
- Repositorio: https://github.com/LucasPrezFdez/gameagenda.
- Para retomar el trabajo, lee primero `docs/planificacion/ESTADO-SESION.md`.

## Documentos

- `prototipe.md`: el plan del prototipo y la fuente de verdad. Se edita en `docs/planificacion/secciones/` y se monta con `node docs/planificacion/montar-prototipe.mjs . --write`.
- `docs/planificacion/DECISIONES.md`: decisiones cerradas y su porqué (su §10 manda sobre lo anterior).

## Convenciones

- Español de España en la interfaz, la documentación, los ADR y el CHANGELOG; código e identificadores en inglés. Commits con Conventional Commits (tipo en inglés, descripción en español).
- Hitos M0–M4 y Fase 2 (no P0/P1/P2). ADR en `docs/adr/NNN-titulo.md`.
- Versiones exactas (§6 de `prototipe.md`) y `.npmrc` con `save-exact=true`.
- Entorno: Windows 11, Node 24.21 y npm 11.19 (workspaces); sin Docker, Python ni PostgreSQL.
- La clave de la Steam Web API nunca va en el chat, el repo ni el *bundle*: solo en `.env.local` y en secretos de GitHub.
