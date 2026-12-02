import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { Subject } from 'rxjs';

import type { GameName, GameRecord } from '../models/game-record.model';

const BALANCE_KEY = 'balance';
const HISTORY_KEY = 'history';
const LAST_TOP_UP_KEY = 'lastTopUp';
const START_BALANCE = 1000;

/** Doplnění kreditů v profilu je možné jednou za 24 hodin. */
export const TOP_UP_COOLDOWN_MS = 24 * 60 * 60 * 1000;

@Injectable({ providedIn: 'root' })
export class WalletService {
  balance = signal(START_BALANCE);
  history = signal<GameRecord[]>([]);
  /** Vyvolá se po dohrání každé hry (využívá ho žebříček). */
  readonly gameFinished = new Subject<GameRecord>();

  /** Čas posledního doplnění kreditů (ms od epochy) nebo null. */
  lastTopUp = signal<number | null>(null);

  /** UID přihlášeného uživatele – každý účet má vlastní zůstatek a historii. */
  private owner: string | null = null;

  /**
   * Načte peněženku daného uživatele (bez `owner` sdílenou peněženku zařízení).
   * Nový účet dostane `startBalance` kreditů.
   */
  async load(owner: string | null = null, startBalance = START_BALANCE): Promise<void> {
    this.owner = owner;
    const [balance, history, lastTopUp] = await Promise.all([
      Preferences.get({ key: this.key(BALANCE_KEY) }),
      Preferences.get({ key: this.key(HISTORY_KEY) }),
      Preferences.get({ key: this.key(LAST_TOP_UP_KEY) }),
    ]);

    this.balance.set(balance.value === null ? startBalance : Number(balance.value));
    this.history.set(history.value === null ? [] : JSON.parse(history.value));
    this.lastTopUp.set(lastTopUp.value === null ? null : Number(lastTopUp.value));
  }

  validateBet(bet: number | null): string | null {
    if (bet === null || !Number.isFinite(bet) || bet <= 0) {
      return 'Zadej kladnou sázku.';
    }
    if (Math.round(bet * 100) / 100 !== bet) {
      return 'Sázka smí mít nejvýše 2 desetinná místa.';
    }
    if (bet > this.balance()) {
      return 'Nemáš dostatek kreditů.';
    }
    return null;
  }

  async placeBet(bet: number): Promise<void> {
    this.balance.set(this.round(this.balance() - bet));
    await this.saveBalance();
  }

  async finishGame(game: GameName, bet: number, multiplier: number, detail: string): Promise<number> {
    const payout = this.round(bet * multiplier);
    this.balance.set(this.round(this.balance() + payout));

    const record: GameRecord = {
      game,
      bet,
      multiplier,
      payout,
      detail,
      date: new Date().toISOString(),
    };
    this.history.set([record, ...this.history()]);
    this.gameFinished.next(record);

    await this.saveBalance();
    await this.saveHistory();
    return payout;
  }

  async addCredits(amount: number): Promise<void> {
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new RangeError('Credit amount must be a positive number.');
    }

    this.balance.set(this.round(this.balance() + amount));
    await this.saveBalance();
  }

  /** Kdy bude možné znovu doplnit kredity (ms od epochy), nebo null, pokud už teď. */
  nextTopUpAt(now = Date.now()): number | null {
    const last = this.lastTopUp();
    if (last === null) return null;
    const next = last + TOP_UP_COOLDOWN_MS;
    return next > now ? next : null;
  }

  /** Doplní kredity, pokud od posledního doplnění uplynulo 24 hodin. */
  async claimTopUp(amount: number, now = Date.now()): Promise<boolean> {
    if (this.nextTopUpAt(now) !== null) return false;

    await this.addCredits(amount);
    this.lastTopUp.set(now);
    await Preferences.set({ key: this.key(LAST_TOP_UP_KEY), value: String(now) });
    return true;
  }

  /** Admin: nastaví zůstatek na libovolnou nezápornou částku. */
  async setBalance(amount: number): Promise<void> {
    if (!Number.isFinite(amount) || amount < 0) {
      throw new RangeError('Balance must be a non-negative number.');
    }

    this.balance.set(this.round(amount));
    await this.saveBalance();
  }

  async clearHistory(): Promise<void> {
    this.history.set([]);
    await Preferences.remove({ key: this.key(HISTORY_KEY) });
  }

  private async saveBalance(): Promise<void> {
    await Preferences.set({ key: this.key(BALANCE_KEY), value: String(this.balance()) });
  }

  private async saveHistory(): Promise<void> {
    await Preferences.set({ key: this.key(HISTORY_KEY), value: JSON.stringify(this.history()) });
  }

  private key(base: string): string {
    return this.owner ? `${base}:${this.owner}` : base;
  }

  private round(value: number): number {
    return Math.round(value * 100) / 100;
  }
}
