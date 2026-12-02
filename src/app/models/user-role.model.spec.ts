import { START_BALANCE_BY_ROLE, roleForEmail } from './user-role.model';

describe('roleForEmail', () => {
  it('pozná admina a testera bez ohledu na velikost písmen a mezery', () => {
    expect(roleForEmail('admin@casino.test')).toBe('admin');
    expect(roleForEmail(' Tester@Casino.test ')).toBe('tester');
  });

  it('ostatní účty jsou běžní hráči', () => {
    expect(roleForEmail('hrac@example.com')).toBe('player');
    expect(roleForEmail(null)).toBe('player');
  });

  it('tester začíná s 10 000 kredity, hráč s 1000', () => {
    expect(START_BALANCE_BY_ROLE.tester).toBe(10_000);
    expect(START_BALANCE_BY_ROLE.player).toBe(1000);
  });
});
