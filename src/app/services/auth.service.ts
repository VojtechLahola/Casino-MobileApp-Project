import { Injectable, signal } from '@angular/core';
import { initializeApp } from 'firebase/app';
import {
  type Auth,
  type User,
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  indexedDBLocalPersistence,
  initializeAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';

import { firebaseConfig, isFirebaseConfigured } from '../../environments/firebase.config';

/**
 * Uživatelské účty přes Firebase Authentication (e-mail + heslo).
 * Přihlášení se pamatuje i po zavření aplikace (IndexedDB ve WebView).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly configured = isFirebaseConfigured;
  readonly user = signal<User | null>(null);

  /** Splní se, jakmile Firebase zjistí, jestli je někdo přihlášený. */
  readonly ready: Promise<void>;

  private auth: Auth | null = null;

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
        this.user.set(user);
        resolve();
      });
    });
  }

  async login(email: string, password: string): Promise<void> {
    const credential = await signInWithEmailAndPassword(this.requireAuth(), email.trim(), password);
    this.user.set(credential.user);
  }

  async register(name: string, email: string, password: string): Promise<void> {
    const auth = this.requireAuth();
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name) {
      await updateProfile(credential.user, { displayName: name });
    }
    this.user.set(credential.user);
  }

  async logout(): Promise<void> {
    if (this.auth) {
      await signOut(this.auth);
    }
    this.user.set(null);
  }

  private requireAuth(): Auth {
    if (!this.auth) {
      throw Object.assign(new Error('Firebase is not configured.'), { code: 'app/not-configured' });
    }
    return this.auth;
  }
}
