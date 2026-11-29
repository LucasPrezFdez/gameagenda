// Contrato entre la interfaz (Ajustes › Sincronización) y la sincronización (M4; §5.3, §7.7 y
// §11.4; ADR-011). Lo cumple `createSyncService()` (`facade.ts`), que va en el *chunk* inicial sin
// Zod ni red: el motor (`runtime.ts`) se carga con `import()` solo si este navegador está emparejado
// o cuando la interfaz pide activar, emparejar o recuperar. La sincronización nunca pregunta
// (RF-26): va sola al arrancar, al volver el foco o la red, al cambiar la visibilidad y unos 2 s
// después de cada cambio local.
import type {
  AccountResponse as AccountInfo,
  ApiErrorCode,
  DeviceInfo,
  PasskeyInfo,
} from '@gameagenda/core/api';
import type { AccountRecord } from './account-state.ts';

/**
 * - `off`: este navegador no sincroniza (nunca se activó, se desemparejó o se borró la agenda).
 * - `paired`: emparejado; mira `activity`.
 * - `restoring`: hay indicio de emparejamiento (`__Host-ga_sync=1`) pero no hay estado local
 *   (IndexedDB borrada, CA4.3): baja la agenda desde 0. Pasa a `paired` con la primera ronda buena.
 *   Si se borra con la app abierta, restaura sin recargar.
 * - `unpaired`: había estado local, pero el dispositivo ya no está emparejado: mira
 *   `unpairedReason`. La agenda local y la `outbox` siguen intactas; la interfaz ofrece canjear el
 *   código de recuperación (`redeemRecoveryCode`) o dejarlo así (`forget`).
 */
export type SyncStatus = 'off' | 'paired' | 'restoring' | 'unpaired';

/**
 * Qué hace la sincronización (solo con `paired` o `restoring`; con los demás, `idle`):
 * - `idle`: al día o esperando el siguiente disparador;
 * - `syncing`: hay una ronda en marcha;
 * - `offline`: sin red (`navigator.onLine === false` o un fallo de red sin conexión): espera a
 *   `online`;
 * - `error`: la última ronda falló (`error` dice por qué); se reintenta sola con espera
 *   exponencial (de unos 5 s a 5 min) mientras la página esté visible. También si no se ha podido
 *   cargar el motor (`network`; una pestaña vieja tras un despliegue): eso no se reintenta solo,
 *   sino con `syncNow` («Sincronizar ahora»);
 * - `disabled`: la micro-API responde 503 `sync_disabled` (interruptor `SYNC_ENABLED`, CA4.7);
 *   no se reintenta en bucle, solo con el siguiente disparador.
 */
export type SyncActivity = 'idle' | 'syncing' | 'offline' | 'error' | 'disabled';

/**
 * Error de una operación de la micro-API: un código de `@gameagenda/core/api` (`invalid_code`,
 * `already_paired`, `age_policy_changed`, `rate_limited`, `sync_disabled`, `unauthorized`…), o
 * - `network`: no se ha podido hablar con el servidor (sin red, tiempo agotado);
 * - `bad_response`: la respuesta no es la esperada (Zod la rechaza, o no es JSON);
 * - `storage`: no se ha podido leer o guardar en IndexedDB durante la ronda;
 * - `unavailable`: no hay IndexedDB (la agenda vive solo en memoria): no se puede sincronizar.
 */
export type SyncErrorCode =
  | ApiErrorCode
  | 'network'
  | 'bad_response'
  | 'storage'
  | 'unavailable'
  /** Llaves de acceso (ADR-013): el usuario cerró el diálogo del navegador (no es un error). */
  | 'passkey_cancelled'
  /** Ese llavero ya tiene una llave de esta agenda. */
  | 'passkey_exists'
  /** El navegador no pudo crear la llave o firmar (o no sabe dar su clave pública). */
  | 'passkey_failed';

/** Lo que lanzan las operaciones de `SyncService`. */
export class SyncError extends Error {
  readonly code: SyncErrorCode;
  /** Estado HTTP, si hubo respuesta. */
  readonly status: number | null;

  constructor(code: SyncErrorCode, status: number | null = null) {
    super(`sync: ${code}${status === null ? '' : ` (${status})`}`);
    this.name = 'SyncError';
    this.code = code;
    this.status = status;
  }
}

/** Instantánea para `useSyncExternalStore`: la referencia cambia solo si cambia algo. */
export interface SyncState {
  /** `false` hasta leer el estado guardado (unos ms tras arrancar): evita parpadeos en Ajustes. */
  readonly ready: boolean;
  readonly status: SyncStatus;
  readonly activity: SyncActivity;
  /** Por qué falló la última ronda (con `activity` `error`, `offline` o `disabled`), o `null`. */
  readonly error: SyncErrorCode | null;
  /**
   * Con `unpaired`: `cookies` (se borraron las cookies del sitio, o caducaron) o `server` (el
   * servidor respondió 401: revocado desde otro dispositivo o agenda borrada). Si no, `null`.
   */
  readonly unpairedReason: 'cookies' | 'server' | null;
  /** Id de este dispositivo en el servidor (para marcarlo en la lista), si se conoce. */
  readonly deviceId: string | null;
  /** Juegos con cambios sin subir (entradas distintas en la `outbox`); 0 con `off`. */
  readonly pending: number;
  /** Última ronda correcta (ms desde 1970), de esta pestaña o de otra; `null` si ninguna. */
  readonly lastSyncAt: number | null;
}

export interface ActivateInput {
  /** Nombre del dispositivo en la lista («Chrome en Windows»): ver `defaultDeviceLabel()`. */
  readonly label: string;
  /** La edad que se le ha pedido declarar (`DEFAULT_MIN_AGE`, 14; R-10). */
  readonly minAge: number;
}

export interface RedeemInput {
  /** Lo que ha tecleado o pegado el usuario: se normaliza con `parseCode()` de core. */
  readonly code: string;
  readonly label: string;
}

/** Cuentas (ADR-014): el email y la contraseña, tal como los escribe el usuario. */
export interface LoginInput {
  readonly email: string;
  /** Nunca sale del dispositivo: viaja lo que sale de ella con PBKDF2 (`account-key.ts`). */
  readonly password: string;
}

export interface CreateAccountInput extends LoginInput, ActivateInput {}

export interface LogInInput extends LoginInput {
  readonly label: string;
}

export type { AccountInfo, AccountRecord, DeviceInfo };

/**
 * El servicio `sync` de `AppServices`. Las operaciones cargan el motor si hace falta y lanzan
 * `SyncError`. Ninguna toca las entradas salvo para subirlas o fusionar lo que llega.
 */
export interface SyncService {
  getSnapshot(): SyncState;
  subscribe(listener: () => void): () => void;

  /**
   * «Activar sincronización» (con la declaración de edad ya aceptada, CA4.7): crea la agenda en el
   * servidor (cookie `__Host-` y su indicio), sube todas las entradas locales y sincroniza.
   * Devuelve el código de recuperación formateado (`XXXX-XXXX-…`), que solo se muestra esta vez.
   * Errores: `age_policy_changed` (el servidor pide otra edad), `already_paired`,
   * `rate_limited`, `sync_disabled`, `network`…
   */
  activate(input: ActivateInput): Promise<{ readonly recoveryCode: string }>;
  /**
   * Canjea un código de emparejamiento de otro dispositivo: se une a su agenda, sube las entradas
   * locales (se fusionan con las de la agenda, nada se pierde) y sincroniza. Un código mal escrito
   * da `invalid_code` sin llamar al servidor; usado, caducado o inventado, también `invalid_code`.
   */
  redeemPairingCode(input: RedeemInput): Promise<void>;
  /** Como `redeemPairingCode`, con el código de recuperación (CA4.3; el código sigue valiendo). */
  redeemRecoveryCode(input: RedeemInput): Promise<void>;
  /** Código de emparejamiento nuevo, de un solo uso y 10 min (`expiresAt`, ISO 8601 UTC). */
  createPairingCode(): Promise<{ readonly code: string; readonly expiresAt: string }>;
  /** Código de recuperación nuevo; el anterior deja de valer. Se muestra una vez. */
  createRecoveryCode(): Promise<{ readonly recoveryCode: string }>;
  /**
   * *Token* nuevo del buzón para el Atajo de iOS (CA4.5): de solo escritura, se muestra una vez y
   * sale en la lista de dispositivos (`kind: 'inbox'`), donde se revoca. Los anteriores siguen
   * valiendo hasta revocarlos.
   */
  createInboxToken(label: string): Promise<{ readonly deviceId: string; readonly token: string }>;
  /** Dispositivos de la agenda (`current` marca este), incluido el buzón del Atajo de iOS. */
  listDevices(): Promise<readonly DeviceInfo[]>;
  /**
   * Llaves de acceso (ADR-013). «Entrar con una llave de acceso»: el navegador enseña las llaves
   * de este sitio, y la elegida abre su agenda en este dispositivo, como `redeemRecoveryCode`.
   * Errores: `passkey_cancelled` (se cerró el diálogo), `invalid_passkey` (la llave ya no abre
   * ninguna agenda, o el reto caducó), `passkey_failed`, `already_paired` y los de red.
   */
  redeemPasskey(label: string): Promise<void>;
  /**
   * Crea una llave de esta agenda en el llavero del dispositivo y la guarda en el servidor.
   * Devuelve la lista nueva. Errores: `passkey_cancelled`, `passkey_exists` (ese llavero ya
   * tiene una), `passkeys_full`, `passkey_failed` y los de red.
   */
  createPasskey(): Promise<readonly PasskeyInfo[]>;
  /** Las llaves de la agenda. */
  listPasskeys(): Promise<readonly PasskeyInfo[]>;
  /** Quita una llave (deja de abrir la agenda) y pide al llavero que la olvide, si puede. */
  removePasskey(id: string): Promise<readonly PasskeyInfo[]>;
  /**
   * Cuentas (ADR-014). «Crear cuenta»: como `activate`, con un email y una contraseña para entrar
   * desde otros dispositivos. Errores: `email_taken`, `accounts_disabled` y los de `activate`.
   */
  createAccount(input: CreateAccountInput): Promise<{ readonly recoveryCode: string }>;
  /**
   * «Iniciar sesión»: se une a la agenda de esa cuenta, como `redeemRecoveryCode` (las entradas
   * locales se juntan con las de la agenda). Errores: `invalid_login` (el email no tiene cuenta o
   * la contraseña no vale), `too_many_attempts`, `already_paired`, `accounts_disabled`…
   */
  logIn(input: LogInInput): Promise<void>;
  /** Lo que tiene la cuenta en el servidor (email y contraseña, Steam vinculado). */
  account(): Promise<AccountInfo>;
  /** Pone o cambia el email y la contraseña de la agenda. Errores: `email_taken`… */
  setLoginDetails(input: LoginInput): Promise<AccountInfo>;
  /** Quita el email y la contraseña: la agenda sigue, con sus llaves y su código. */
  removeLoginDetails(): Promise<AccountInfo>;
  /** Desvincula la cuenta de Steam de la agenda. */
  unlinkSteam(): Promise<AccountInfo>;
  /** Lo que este dispositivo sabe de la cuenta (`meta.account`), sin preguntar al servidor. */
  localAccount(): Promise<AccountRecord>;
  /**
   * Cambia lo que este dispositivo sabe de la cuenta: «Actualizar sola» (`steamAuto`), si hay
   * vínculo con Steam, cuándo se trajo la biblioteca por última vez y cuándo se repasaron los
   * logros. Sin IndexedDB, nada.
   */
  updateLocalAccount(patch: Partial<Omit<AccountRecord, 'email'>>): Promise<void>;
  /**
   * Revoca un dispositivo. Si es este (`self: true`), es «Desemparejar este dispositivo»: el
   * servidor quita las cookies, el estado pasa a `off` y la agenda local se queda como está. Una
   * ronda que ya estuviera en marcha acaba sin cambiar ese `off`.
   */
  revokeDevice(id: string): Promise<{ readonly self: boolean }>;
  /**
   * Borra la agenda del servidor en cascada (CA4.7) y deja este navegador en `off`. Para «Borrar
   * todos mis datos»: llamarla ANTES de `agenda.deleteAll()`; si no, con el indicio aún puesto y
   * `meta` vacía, la app restauraría la agenda desde el servidor. Sin emparejar, no hace nada.
   * Antes espera a que acabe la ronda en marcha de otra pestaña (Web Lock), y lo que llegue
   * después ya no se guarda.
   *
   * Si el dispositivo ya no está emparejado (401: lo han revocado desde otro, o la agenda ya no
   * existe; el servidor no distingue los dos casos), NO ha borrado nada: el estado pasa a
   * `unpaired` (`server`; `off` si no había estado local) y rechaza con `unauthorized`. Con los
   * demás errores tampoco ha borrado nada, y la sincronización sigue como estaba.
   */
  deleteServerAgenda(): Promise<void>;
  /** Sincroniza ya («Reintentar ahora»); se resuelve al acabar la ronda (no lanza). */
  syncNow(): Promise<void>;
  /** Con `unpaired`: olvida el estado de sincronización (pasa a `off`); no toca la agenda. */
  forget(): Promise<void>;
  /** Para `main.tsx`: la agenda de esta pestaña ha guardado operaciones en la `outbox`. */
  notifyLocalWrite(): void;
  /** Deja de escuchar eventos (pruebas). */
  dispose(): void;
}

/** Un enlace del buzón del Atajo de iOS (M4; CA4.5), ya leído: el juego y el título del *slug*. */
export interface InboxLink {
  /** Id del enlace en el buzón: se confirma con él (`inboxAck`). */
  readonly id: string;
  readonly appid: number;
  /** Título del *slug* de la tienda, para el juego provisional; `null` si no lo traía. */
  readonly title: string | null;
}

/**
 * Quien apunta los enlaces del buzón en esta pestaña (`links/inbox-capture.ts`): como un enlace
 * pegado, en Quiero jugar y sin tocar los que ya están en la lista. Se resuelve cuando lo apuntado
 * está guardado. El motor solo confirma al servidor los juegos que después están en la agenda: lo
 * que no se haya podido guardar vuelve en la ronda siguiente.
 */
export interface InboxSink {
  capture(links: readonly InboxLink[]): Promise<void>;
}
