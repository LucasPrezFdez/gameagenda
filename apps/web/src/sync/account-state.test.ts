// `meta.account` (ADR-014): lo que no tiene la forma esperada cuenta como vacío.
import { describe, expect, it } from 'vitest';
import { EMPTY_ACCOUNT, parseAccountRecord } from './account-state.ts';

describe('parseAccountRecord', () => {
  it('lo guardado por una versión sin `steamAchievementsAt` vale, sin repaso de los logros', () => {
    const old = { email: 'a@b.es', steamLinked: true, steamAuto: false, steamCheckedAt: 5 };
    expect(parseAccountRecord(old)).toEqual({ ...old, steamAchievementsAt: null });
  });

  it('los instantes, solo enteros no negativos', () => {
    for (const bad of [-1, 1.5, Number.NaN, Number.MAX_VALUE, '5', null, undefined, {}]) {
      const record = parseAccountRecord({ steamCheckedAt: bad, steamAchievementsAt: bad });
      expect(record).toEqual(EMPTY_ACCOUNT);
    }
    expect(parseAccountRecord({ steamAchievementsAt: 0 }).steamAchievementsAt).toBe(0);
  });

  it('lo que no es un objeto, vacío', () => {
    for (const bad of [null, undefined, 'x', 3])
      expect(parseAccountRecord(bad)).toBe(EMPTY_ACCOUNT);
  });
});
