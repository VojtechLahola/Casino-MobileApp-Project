import { Injectable } from '@angular/core';

/**
 * Herní logika všech 4 her (podle diagramů z webové verze).
 * Jen výpočty a náhoda – nic neukládá.
 */
@Injectable({ providedIn: 'root' })
export class GamesService {
  /** Coin Flip: výhra = sázka × 1.95 */
  readonly coinMultiplier = 1.95;

  /** Kolo štěstí: násobitele jednotlivých políček */
  readonly wheelSegments = [0, 1.5, 0, 2, 0.5, 0, 1.2, 0, 3, 0.5];

  /** Miny: velikost mřížky 5×5 */
  readonly minesGridSize = 25;

  /** Náhodné celé číslo od min do max (včetně). */
  randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // ---------- Coin Flip ----------

  flipCoin(): 'Panna' | 'Orel' {
    return this.randomInt(0, 1) === 0 ? 'Panna' : 'Orel';
  }

  // ---------- Kolo štěstí ----------

  /** Vrátí index políčka, na kterém se kolo zastavilo. */
  spinWheel(): number {
    return this.randomInt(0, this.wheelSegments.length - 1);
  }

  // ---------- Kostky ----------

  rollDice(): number {
    return this.randomInt(1, 100);
  }

  /** Pravděpodobnost výhry pro zvolený cíl a směr (0–1). */
  diceWinChance(target: number, under: boolean): number {
    return under ? (target - 1) / 100 : (100 - target) / 100;
  }

  /** Násobitel kostek: čím menší šance, tím vyšší výhra (1 % výhoda kasina). */
  diceMultiplier(target: number, under: boolean): number {
    return this.round(0.99 / this.diceWinChance(target, under), 4);
  }

  isDiceWin(roll: number, target: number, under: boolean): boolean {
    return under ? roll < target : roll > target;
  }

  // ---------- Miny ----------

  /** Náhodně rozmístí miny – vrátí pozice 0–24. */
  placeMines(mineCount: number): number[] {
    const positions: number[] = [];
    while (positions.length < mineCount) {
      const position = this.randomInt(0, this.minesGridSize - 1);
      if (!positions.includes(position)) {
        positions.push(position);
      }
    }
    return positions;
  }

  /**
   * Násobitel po odkrytí `revealed` bezpečných políček.
   * Každé políčko násobí výhru poměrem (zbývající pole / zbývající bezpečná pole).
   */
  minesMultiplier(mineCount: number, revealed: number): number {
    let multiplier = 1;
    for (let i = 0; i < revealed; i++) {
      multiplier *= (this.minesGridSize - i) / (this.minesGridSize - mineCount - i);
    }
    return this.round(multiplier * 0.99, 4);
  }

  round(value: number, decimals = 2): number {
    const factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
  }
}
