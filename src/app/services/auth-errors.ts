/** Převede chybu z Firebase Authentication na českou hlášku pro uživatele. */
export function authErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-email':
      return 'Neplatný e-mail.';
    case 'auth/missing-email':
      return 'Zadej e-mail.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Špatný e-mail nebo heslo.';
    case 'auth/user-not-found':
      return 'Účet s tímto e-mailem neexistuje.';
    case 'auth/email-already-in-use':
      return 'Účet s tímto e-mailem už existuje.';
    case 'auth/weak-password':
      return 'Heslo musí mít alespoň 6 znaků.';
    case 'auth/network-request-failed':
      return 'Nepodařilo se spojit se serverem. Zkontroluj připojení k internetu.';
    case 'auth/unauthorized-continue-uri':
    case 'auth/unauthorized-domain':
      return 'Tato doména není ve Firebase povolená (Authentication → Settings → Authorized domains).';
    case 'auth/too-many-requests':
      return 'Příliš mnoho pokusů. Zkus to za chvíli znovu.';
    case 'auth/operation-not-allowed':
      return 'Ve Firebase není zapnuté přihlášení e-mailem a heslem.';
    case 'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
    case 'auth/invalid-api-key':
    case 'auth/configuration-not-found':
    case 'app/not-configured':
      return 'Firebase není nastavený – doplň konfiguraci v src/environments/firebase.config.ts.';
    default:
      return 'Něco se pokazilo, zkus to znovu.';
  }
}
