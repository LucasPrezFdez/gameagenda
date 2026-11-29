// Lo que este dispositivo sabe de la cuenta (ADR-014), en `meta.account`. Sin Zod: lo lee la
// fachada, en el *chunk* inicial. Lo que no tiene la forma esperada cuenta como vacío. Se borra con
// el estado de la sincronización (al cerrar sesión, al borrar la agenda o con un 401).

/** `meta.account`. */
export interface AccountRecord {
  /**
   * El email con que se creó la cuenta o se entró en este dispositivo, normalizado. D1 no lo
   * guarda en claro, así que un dispositivo que entró con un código o una llave no lo sabe.
   */
  readonly email: string | null;
  /** La agenda tiene una cuenta de Steam vinculada (lo último que dijo `GET /account`). */
  readonly steamLinked: boolean;
  /** «Actualizar sola»: la biblioteca de Steam, al abrir la app. Es de este dispositivo. */
  readonly steamAuto: boolean;
  /** La última vez que este dispositivo pidió la biblioteca a Steam (ms), o `null`. */
  readonly steamCheckedAt: number | null;
  /**
   * El último repaso completo de los logros de Steam en este dispositivo (ms): la biblioteca y los
   * logros que tocaban llegaron enteros y lo nuevo se guardó. `null` si aún no hay ninguno, o tras
   * vincular: el siguiente es de todo lo jugado.
   */
  readonly steamAchievementsAt: number | null;
}

export const EMPTY_ACCOUNT: AccountRecord = {
  email: null,
  steamLinked: false,
  steamAuto: true,
  steamCheckedAt: null,
  steamAchievementsAt: null,
};

/** Un instante guardado (ms), o `null` si no lo es. */
function instant(value: unknown): number | null {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

export function parseAccountRecord(value: unknown): AccountRecord {
  if (typeof value !== 'object' || value === null) return EMPTY_ACCOUNT;
  const { email, steamLinked, steamAuto, steamCheckedAt, steamAchievementsAt } = value as Record<
    string,
    unknown
  >;
  return {
    email: typeof email === 'string' && email !== '' ? email : null,
    steamLinked: steamLinked === true,
    steamAuto: steamAuto !== false,
    steamCheckedAt: instant(steamCheckedAt),
    steamAchievementsAt: instant(steamAchievementsAt),
  };
}
