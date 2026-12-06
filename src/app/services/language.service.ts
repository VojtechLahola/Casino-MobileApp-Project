import { effect, Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

const LANGUAGE_KEY = 'language';

export type AppLanguage = 'cs' | 'en';

const translations: Record<string, string> = {
  Casino: 'Casino',
  'Ahoj,': 'Hello,',
  Zůstatek: 'Balance',
  'Zůstatek:': 'Balance:',
  kreditů: 'credits',
  her: 'games',
  'Násobitel:': 'Multiplier:',
  'Možná výhra': 'Possible win',
  'Cíl: {target}': 'Target: {target}',
  Hry: 'Games',
  Žebříček: 'Leaderboard',
  Historie: 'History',
  Profil: 'Profile',
  Nastavení: 'Settings',
  'Žebříček nejlepších hráčů': 'Top players',
  'Hraje se pouze o virtuální kredity.': 'Play is for virtual credits only.',
  'Panna nebo orel, výhra 1.95×': 'Heads or tails, win 1.95×',
  'Kolo štěstí': 'Wheel of Fortune',
  'Násobitel 0× až 3×': 'Multipliers from 0× to 3×',
  Kostky: 'Dice',
  'Číslo 1–100, pod nebo nad': 'Number 1–100, under or over',
  Miny: 'Mines',
  'Odkrývej a vyhni se minám': 'Reveal tiles and avoid the mines',
  'Coin Flip': 'Coin Flip',
  'Odehráno her:': 'Games played:',
  'Celkový zisk:': 'Total profit:',
  'Zatím jsi nehrál žádnou hru.': 'You have not played any games yet.',
  'Smazat historii': 'Clear history',
  'Hráči s nejvyšší čistou výhrou (výplaty minus sázky).':
    'Players with the highest net winnings (payouts minus bets).',
  'Žebříček se nepodařilo načíst. Zkontroluj připojení a nastavení Firestore.':
    'Could not load the leaderboard. Check your connection and Firestore configuration.',
  'Zatím nikdo nehrál. Buď první!': 'No one has played yet. Be the first!',
  'Profilová fotka': 'Profile photo',
  Admin: 'Admin',
  Tester: 'Tester',
  Administrace: 'Administration',
  'Nový zůstatek': 'New balance',
  'Nastavit zůstatek': 'Set balance',
  'Smazat historii her': 'Clear game history',
  'Odhlásit se': 'Log out',
  'Přihlas se do svého účtu': 'Sign in to your account',
  'Vytvoř si nový účet': 'Create a new account',
  Jméno: 'Name',
  'E-mail': 'Email',
  Heslo: 'Password',
  'Heslo znovu': 'Confirm password',
  'Přihlásit se': 'Sign in',
  'Vytvořit účet': 'Create account',
  'Zapomenuté heslo?': 'Forgot password?',
  'Už mám účet': 'I already have an account',
  'Firebase zatím není nastavený (src/environments/firebase.config.ts).':
    'Firebase is not configured yet (src/environments/firebase.config.ts).',
  Účet: 'Account',
  Vyfotit: 'Take photo',
  'Z galerie': 'From gallery',
  'Odebrat fotku': 'Remove photo',
  'Uložit jméno': 'Save name',
  'Denní limit sázek': 'Daily betting limit',
  'Maximum za den (kredity)': 'Daily maximum (credits)',
  'Limit není nastaven.': 'No limit is set.',
  'O půlnoci se počítání vynuluje.': 'The count resets at midnight.',
  'Uložit limit': 'Save limit',
  'Zrušit limit': 'Remove limit',
  Sázka: 'Bet',
  'Pod cílem': 'Under',
  'Nad cílem': 'Over',
  'Hodit kostkou': 'Roll dice',
  'Počet min (1–24)': 'Number of mines (1–24)',
  'Začít hru': 'Start game',
  'Vybrat výhru': 'Cash out',
  'Odkryj první políčko.': 'Reveal your first tile.',
  'Políčka kola:': 'Wheel segments:',
  'Roztočit kolo': 'Spin the wheel',
  'Hodit mincí': 'Flip coin',
  Panna: 'Heads',
  Orel: 'Tails',
  Vzhled: 'Appearance',
  Systém: 'System',
  Světlý: 'Light',
  Tmavý: 'Dark',
  'Systém se řídí nastavením telefonu. Volba se pamatuje i po zavření aplikace.':
    'System follows your device settings. Your choice is saved when you close the app.',
  Oznámení: 'Notifications',
  'Zvuky a vibrace': 'Sounds and vibration',
  Jazyk: 'Language',
  'Soukromí a data': 'Privacy and data',
  'O aplikaci': 'About',
  Brzy: 'Coming soon',
  'Šance na výhru:': 'Chance to win:',
  'Jméno musí mít alespoň 2 znaky.': 'Name must be at least 2 characters.',
  'Zadej kladnou částku.': 'Enter a positive amount.',
  'Profilová fotka uložena.': 'Profile photo saved.',
  'Fotku se nepodařilo uložit:': 'Could not save photo:',
  'Profilová fotka odebrána.': 'Profile photo removed.',
  'Jméno uloženo.': 'Name saved.',
  'Denní limit sázek nastaven na {amount} kreditů.': 'Daily betting limit set to {amount} credits.',
  'Denní limit sázek zrušen.': 'Daily betting limit removed.',
  'Dnes vsazeno {bet} z {limit} kreditů.': 'Bet today: {bet} of {limit} credits.',
  'Zadej platný e-mail.': 'Enter a valid email address.',
  'Poslali jsme ti e-mail s odkazem na obnovení hesla.': 'We sent you an email with a password reset link.',
  'Pokud k tomuto e-mailu existuje účet, poslali jsme na něj odkaz. Zkontroluj i složku Spam.':
    'If an account exists for this email, we sent it a reset link. Check your spam folder too.',
  'Heslo musí mít alespoň 6 znaků.': 'Password must be at least 6 characters.',
  'Hesla se neshodují.': 'Passwords do not match.',
  'Neplatný e-mail.': 'Invalid email address.',
  'Zadej e-mail.': 'Enter your email address.',
  'Špatný e-mail nebo heslo.': 'Incorrect email or password.',
  'Účet s tímto e-mailem neexistuje.': 'No account exists with this email address.',
  'Účet s tímto e-mailem už existuje.': 'An account with this email already exists.',
  'Nepodařilo se spojit se serverem. Zkontroluj připojení k internetu.':
    'Could not connect to the server. Check your internet connection.',
  'Příliš mnoho pokusů. Zkus to za chvíli znovu.': 'Too many attempts. Try again later.',
  'Tato doména není ve Firebase povolená (Authentication → Settings → Authorized domains).':
    'This domain is not allowed in Firebase (Authentication → Settings → Authorized domains).',
  'Ve Firebase není zapnuté přihlášení e-mailem a heslem.': 'Email and password sign-in is not enabled in Firebase.',
  'Firebase není nastavený – doplň konfiguraci v src/environments/firebase.config.ts.':
    'Firebase is not configured. Update src/environments/firebase.config.ts.',
  'Něco se pokazilo, zkus to znovu.': 'Something went wrong. Please try again.',
  'Zadej kladnou sázku.': 'Enter a positive bet.',
  'Sázka smí mít nejvýše 2 desetinná místa.': 'A bet can have at most 2 decimal places.',
  'Nemáš dostatek kreditů.': 'You do not have enough credits.',
  'Dnes jsi vyčerpal denní limit sázek.': 'You have reached your daily betting limit.',
  'Překročil bys denní limit sázek (dnes zbývá {remaining} kreditů).':
    'This would exceed your daily betting limit ({remaining} credits remaining today).',
  'Počet min musí být 1–24.': 'The number of mines must be 1–24.',
  'Trefil jsi minu – prohra.': 'You hit a mine – you lose.',
  'Prohra.': 'You lose.',
  'Výhra {amount} kreditů!': 'You won {amount} credits!',
  'Výhra {amount} kreditů ({multiplier}×)!': 'You won {amount} credits ({multiplier}×)!',
  'Kolo se zastavilo na {multiplier}× – vyplaceno {amount} kreditů.':
    'The wheel stopped at {multiplier}× – {amount} credits paid out.',
  'Kolo se zastavilo na {multiplier}×': 'The wheel stopped at {multiplier}×',
  'Padlo {roll}.': 'You rolled {roll}.',
  Výhra: 'You win',
  Prohra: 'You lose',
  Výsledek: 'Result',
  'Doplnit 1000 kreditů': 'Claim 1,000 credits',
  'Další doplnění za {hours} h {minutes} min': 'Next claim in {hours}h {minutes}m',
  'Připsáno 1000 kreditů.': '1,000 credits added.',
  'Kredity můžeš doplnit jen jednou za 24 hodin.': 'You can claim credits only once every 24 hours.',
  'Zadej nezápornou částku.': 'Enter a non-negative amount.',
  'Zůstatek nastaven na {amount} kreditů.': 'Balance set to {amount} credits.',
  'Historie her smazána.': 'Game history cleared.',
  'Smazat historii?': 'Clear history?',
  Zrušit: 'Cancel',
  Smazat: 'Clear',
  'Coin landed on {side}': 'Coin landed on {side}',
  'Mina po {count} políčkách': 'Mine hit after {count} tiles',
  'Výběr po {count} políčkách': 'Cashed out after {count} tiles',
  'Kolo: {multiplier}×': 'Wheel: {multiplier}×',
  'Padlo {roll} ({sign} {target})': 'Rolled {roll} ({sign} {target})',
};

@Injectable({ providedIn: 'root' })
export class LanguageService {
  readonly language = signal<AppLanguage>('cs');

  constructor() {
    effect(() => {
      if (typeof document !== 'undefined') {
        document.documentElement.lang = this.language();
      }
    });
  }

  async load(): Promise<void> {
    const saved = await Preferences.get({ key: LANGUAGE_KEY });
    if (saved.value === 'cs' || saved.value === 'en') {
      this.language.set(saved.value);
    }
  }

  async setLanguage(language: AppLanguage): Promise<void> {
    this.language.set(language);
    await Preferences.set({ key: LANGUAGE_KEY, value: language });
  }

  translate(source: string, params: Record<string, string | number> = {}): string {
    let translated = this.language() === 'en' ? (translations[source] ?? source) : source;
    for (const [key, value] of Object.entries(params)) {
      translated = translated.replace(`{${key}}`, String(value));
    }

    if (this.language() === 'en') {
      translated = translated.replace(
        /^Překročil bys denní limit sázek \(dnes zbývá (.+) kreditů\)\.$/,
        'This would exceed your daily betting limit ($1 credits remaining today).',
      );
      translated = translated.replace(/^Kolo: (.+)×$/, 'Wheel: $1×');
      translated = translated.replace(/^Mina po (\d+) políčkách$/, 'Mine hit after $1 tiles');
      translated = translated.replace(/^Výběr po (\d+) políčkách$/, 'Cashed out after $1 tiles');
      translated = translated.replace(
        /^Kolo se zastavilo na (.+)× – vyplaceno (.+) kreditů\.$/,
        'The wheel stopped at $1× – $2 credits paid out.',
      );
      translated = translated.replace(/^Kolo se zastavilo na (.+)×$/, 'The wheel stopped at $1×');
      translated = translated.replace(/^Padlo (\d+) \(([<>]) (\d+)\)$/, 'Rolled $1 ($2 $3)');
      translated = translated.replace(
        /^Denní limit sázek nastaven na (.+) kreditů\.$/,
        'Daily betting limit set to $1 credits.',
      );
      translated = translated.replace(/^Zůstatek nastaven na (.+) kreditů\.$/, 'Balance set to $1 credits.');
      translated = translated.replace(/^Dnes vsazeno (.+) z (.+) kreditů\.$/, 'Bet today: $1 of $2 credits.');
      translated = translated.replace(/^Padlo (\d+)\.$/, 'You rolled $1.');
      translated = translated.replace(
        /^Padlo (\d+)\. (.+)$/,
        (_, roll: string, outcome: string) => `You rolled ${roll}. ${this.translate(outcome)}`,
      );
      translated = translated.replace(/^Výhra (.+) kreditů \((.+)×\)!$/, 'You won $1 credits ($2×)!');
      translated = translated.replace(/^Výhra (.+) kreditů!$/, 'You won $1 credits!');
      translated = translated.replace(
        /^Padl\(a\) (Panna|Orel)$/,
        (_, side: string) => `Coin landed on ${this.translate(side)}`,
      );
      translated = translated.replace(
        /^Padl\(a\) (Panna|Orel)\. (.+)$/,
        (_, side: string, outcome: string) => `Coin landed on ${this.translate(side)}. ${this.translate(outcome)}`,
      );
      translated = translated.replace(/^Fotku se nepodařilo uložit: (.+)$/, 'Could not save photo: $1');
    }

    return translated;
  }
}
