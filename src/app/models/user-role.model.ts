/** Role uživatele podle e-mailu, se kterým se přihlásil. */
export type UserRole = 'admin' | 'tester' | 'player';

/** Účty s rolí admin – v profilu mají administraci (nastavení zůstatku, mazání historie). */
export const ADMIN_EMAILS = ['admin@casino.test'];

/** Testovací účty – začínají s vyšším zůstatkem. */
export const TESTER_EMAILS = ['tester@casino.test'];

/** Počáteční zůstatek nového účtu podle role. */
export const START_BALANCE_BY_ROLE: Record<UserRole, number> = {
  admin: 10_000,
  tester: 10_000,
  player: 1000,
};

export function roleForEmail(email: string | null | undefined): UserRole {
  const normalized = (email ?? '').trim().toLowerCase();
  if (ADMIN_EMAILS.includes(normalized)) return 'admin';
  if (TESTER_EMAILS.includes(normalized)) return 'tester';
  return 'player';
}
