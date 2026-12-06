import { Injectable, computed, inject, signal } from '@angular/core';
import { initializeApp } from 'firebase/app';
import {
  type Auth,
  type User,
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  indexedDBLocalPersistence,
  initializeAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';

import { firebaseConfig, isFirebaseConfigured } from '../../environments/firebase.config';
import { START_BALANCE_BY_ROLE, roleForEmail } from '../models/user-role.model';

import { LanguageService } from './language.service';
import { LeaderboardService } from './leaderboard.service';
import { ProfileService } from './profile.service';
import { WalletService } from './wallet.service';

/**
 * Uživatelské účty přes Firebase Authentication (e-mail + heslo).
 * Přihlášení se pamatuje i po zavření aplikace (IndexedDB ve WebView).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly configured = isFirebaseConfigured;
  readonly user = signal<User | null>(null);
  readonly role = computed(() => roleForEmail(this.user()?.email));

  /** Splní se, jakmile Firebase zjistí, jestli je někdo přihlášený. */
  readonly ready: Promise<void>;

  private auth: Auth | null = null;
  private wallet = inject(WalletService);
  private profile = inject(ProfileService);
  private leaderboard = inject(LeaderboardService);
  private language = inject(LanguageService);

  constructor() {
    if (!this.configured) {
      this.ready = Promise.resolve();
      return;
    }

    const app = initializeApp(firebaseConfig);
    const auth = initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence],
    });
    this.auth = auth;
    this.ready = new Promise((resolve) => {
      onAuthStateChanged(auth, (user) => {
        void this.applyUser(user).finally(resolve);
      });
    });
  }

  async login(email: string, password: string): Promise<void> {
    const credential = await signInWithEmailAndPassword(this.requireAuth(), email.trim(), password);
    await this.applyUser(credential.user);
  }

  async register(name: string, email: string, password: string): Promise<void> {
    const auth = this.requireAuth();
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name) {
      await updateProfile(credential.user, { displayName: name });
    }
    await this.applyUser(credential.user);
  }

  /**
   * Pošle e-mail s odkazem na obnovení hesla (v jazyce aplikace).
   * Firebase kvůli ochraně proti zjišťování e-mailů nehlásí chybu, když účet neexistuje.
   */
  async resetPassword(email: string): Promise<void> {
    const auth = this.requireAuth();
    auth.languageCode = this.language.language();
    await sendPasswordResetEmail(auth, email.trim().toLowerCase());
  }

  async logout(): Promise<void> {
    if (this.auth) {
      await signOut(this.auth);
    }
    await this.applyUser(null);
  }

  /** Nastaví přihlášeného uživatele a načte jeho vlastní peněženku a profil. */
  private async applyUser(user: User | null): Promise<void> {
    this.user.set(user);
    const startBalance = START_BALANCE_BY_ROLE[roleForEmail(user?.email)];
    const owner = user?.uid ?? null;
    await Promise.all([
      this.wallet.load(owner, startBalance),
      this.profile.load(owner, user?.displayName || 'Hráč'),
    ]);
    if (user) {
      // Hráč je v žebříčku vidět na všech zařízeních hned po přihlášení.
      void this.leaderboard.ensurePlayer(user.uid, this.profile.name());
    }
  }

  private requireAuth(): Auth {
    if (!this.auth) {
      throw Object.assign(new Error('Firebase is not configured.'), { code: 'app/not-configured' });
    }
    return this.auth;
  }
}
