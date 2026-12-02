import { authErrorMessage } from './auth-errors';

describe('authErrorMessage', () => {
  it.each([
    ['auth/invalid-credential', 'Špatný e-mail nebo heslo.'],
    ['auth/email-already-in-use', 'Účet s tímto e-mailem už existuje.'],
    ['auth/weak-password', 'Heslo musí mít alespoň 6 znaků.'],
  ])('převede kód %s na českou hlášku', (code, message) => {
    expect(authErrorMessage({ code })).toBe(message);
  });

  it('upozorní na chybějící konfiguraci Firebase', () => {
    expect(authErrorMessage({ code: 'app/not-configured' })).toContain('Firebase není nastavený');
  });

  it('pro neznámou chybu vrátí obecnou hlášku', () => {
    expect(authErrorMessage(new Error('boom'))).toBe('Něco se pokazilo, zkus to znovu.');
  });
});
