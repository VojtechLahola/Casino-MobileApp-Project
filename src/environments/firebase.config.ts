/**
 * Konfigurace Firebase projektu.
 * Hodnoty najdeš ve Firebase Console → Project settings → Your apps → Web app (</>).
 * Nejsou tajné – data chrání Firebase Authentication a pravidla projektu.
 */
export const firebaseConfig = {
  apiKey: 'AIzaSyC_hBDI1WvTaqhqcfGkRTRnfVFYUbxrIx4',
  authDomain: 'casino-mobileapp.firebaseapp.com',
  projectId: 'casino-mobileapp',
  appId: '1:343439902991:web:c648e4e1467f171300167a',
};

/** Dokud nejsou doplněné skutečné hodnoty, přihlášení ukáže srozumitelnou chybu. */
export const isFirebaseConfigured = !firebaseConfig.apiKey.startsWith('DOPLNIT');
