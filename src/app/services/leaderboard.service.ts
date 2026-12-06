import { Injectable, inject } from '@angular/core';
import { getApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  type QuerySnapshot,
  collection,
  doc,
  getDocs,
  getFirestore,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';

import { isFirebaseConfigured } from '../../environments/firebase.config';
import type { GameRecord } from '../models/game-record.model';

import { ProfileService } from './profile.service';
import { WalletService } from './wallet.service';

export interface LeaderboardEntry {
  uid: string;
  name: string;
  /** Čistá výhra za všechny hry (výplata − sázka). */
  totalWon: number;
  games: number;
}

/**
 * Žebříček hráčů s nejvyšší čistou výhrou (Firestore, kolekce `leaderboard`).
 * Každý přihlášený hráč má v žebříčku záznam hned po přihlášení
 * a po každé dohrané hře se mu přičte zisk.
 */
@Injectable({ providedIn: 'root' })
export class LeaderboardService {
  private wallet = inject(WalletService);
  private profile = inject(ProfileService);

  constructor() {
    this.wallet.gameFinished.subscribe((record) => void this.recordGame(record));
  }

  /**
   * Založí (nebo aktualizuje jméno) záznam přihlášeného hráče, aby byl v žebříčku
   * vidět i na ostatních zařízeních, ještě než dohraje první hru.
   */
  async ensurePlayer(uid: string, name: string): Promise<void> {
    if (!isFirebaseConfigured || getApps().length === 0) return;

    try {
      await setDoc(
        doc(this.db(), 'leaderboard', uid),
        {
          name: this.cleanName(name),
          totalWon: increment(0),
          games: increment(0),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    } catch (error) {
      console.warn('Hráče se nepodařilo přidat do žebříčku', error);
    }
  }

  async recordGame(record: GameRecord): Promise<void> {
    const uid = this.uid();
    if (!uid) return;

    try {
      await setDoc(
        doc(this.db(), 'leaderboard', uid),
        {
          name: this.cleanName(this.profile.name()),
          totalWon: increment(Math.round((record.payout - record.bet) * 100) / 100),
          games: increment(1),
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    } catch (error) {
      console.warn('Žebříček se nepodařilo aktualizovat', error);
    }
  }

  async top(max = 20): Promise<LeaderboardEntry[]> {
    return this.map(await getDocs(this.topQuery(max)));
  }

  /**
   * Živě sleduje žebříček – když hraje někdo na jiném zařízení, seznam se sám obnoví.
   * Vrací funkci, která sledování ukončí.
   */
  watchTop(
    max: number,
    next: (entries: LeaderboardEntry[]) => void,
    onError: (error: unknown) => void,
  ): () => void {
    return onSnapshot(
      this.topQuery(max),
      (snapshot) => next(this.map(snapshot)),
      (error) => onError(error),
    );
  }

  /** UID přihlášeného hráče (bez nastaveného Firebase vždy null). */
  currentUid(): string | null {
    return this.uid();
  }

  private topQuery(max: number) {
    return query(collection(this.db(), 'leaderboard'), orderBy('totalWon', 'desc'), limit(max));
  }

  private map(snapshot: QuerySnapshot): LeaderboardEntry[] {
    return snapshot.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        name: String(data['name'] ?? 'Hráč'),
        totalWon: Number(data['totalWon'] ?? 0),
        games: Number(data['games'] ?? 0),
      };
    });
  }

  /** Pravidla Firestore povolují jméno nejvýše 40 znaků. */
  private cleanName(name: string): string {
    return (name.trim() || 'Hráč').slice(0, 40);
  }

  private uid(): string | null {
    if (!isFirebaseConfigured || getApps().length === 0) return null;
    return getAuth(getApp()).currentUser?.uid ?? null;
  }

  private db() {
    return getFirestore(getApp());
  }
}
