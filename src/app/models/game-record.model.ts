/** Typy her v aplikaci. */
export type GameName = 'Coin Flip' | 'Kolo štěstí' | 'Kostky' | 'Miny';

/** Jeden záznam v historii her (ukládá se do Preferences). */
export interface GameRecord {
  game: GameName;
  bet: number; // vsazená částka
  multiplier: number; // výherní násobitel (0 = prohra)
  payout: number; // vyplacená částka
  detail: string; // popis výsledku, např. "Padlo 37"
  date: string; // datum a čas (ISO formát)
}
