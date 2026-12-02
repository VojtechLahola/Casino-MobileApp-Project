import { Injectable, inject } from '@angular/core';
import { getApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  collection,
  getDocs,
  getFirestore,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  doc,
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
 * Po každé dohrané hře přičte zisk přihlášenému hráči.
 */
@Injectable({ providedIn: 'root' })
export class LeaderboardService {
  private wallet = inject(WalletService);
  private profile = inject(ProfileService);

  constructor() {
    this.wallet.gameFinished.subscribe((record) => void this.recordGame(record));
  }

  async recordGame(record: GameRecord): Promise<void> {
    const uid = this.uid();
    if (!uid) return;

    try {
      await setDoc(
        doc(this.db(), 'leaderboard', uid),
        {
          name: this.profile.name(),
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

  async top(max = 10): Promise<LeaderboardEntry[]> {
    const snapshot = await getDocs(
      query(collection(this.db(), 'leaderboard'), orderBy('totalWon', 'desc'), limit(max)),
    );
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

  /** UID přihlášeného hráče (bez nastaveného Firebase vždy null). */
  currentUid(): string | null {
    return this.uid();
  }

  private uid(): string | null {
    if (!isFirebaseConfigured || getApps().length === 0) return null;
    return getAuth(getApp()).currentUser?.uid ?? null;
  }

  private db() {
    return getFirestore(getApp());
  }
}
