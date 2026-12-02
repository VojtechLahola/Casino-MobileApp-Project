/**
 * Konfigurace Firebase projektu.
 * Hodnoty najdeš ve Firebase Console → Project settings → Your apps → Web app (</>).
 * Nejsou tajné – data chrání Firebase Authentication a pravidla projektu.
 */
export const firebaseConfig = {
  apiKey: 'DOPLNIT',
  authDomain: 'DOPLNIT.firebaseapp.com',
  projectId: 'DOPLNIT',
  appId: 'DOPLNIT',
};

/** Dokud nejsou doplněné skutečné hodnoty, přihlášení ukáže srozumitelnou chybu. */
export const isFirebaseConfigured = !firebaseConfig.apiKey.startsWith('DOPLNIT');
