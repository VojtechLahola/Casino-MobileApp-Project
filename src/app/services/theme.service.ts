import { Injectable, computed, effect, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

const THEME_KEY = 'theme';

export type ThemeMode = 'system' | 'light' | 'dark';

/** Světlý / tmavý / systémový vzhled; volba se pamatuje v zařízení. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  mode = signal<ThemeMode>('system');

  private systemDark = signal(false);
  readonly isDark = computed(() => (this.mode() === 'system' ? this.systemDark() : this.mode() === 'dark'));

  constructor() {
    if (typeof window !== 'undefined' && window.matchMedia) {
      const query = window.matchMedia('(prefers-color-scheme: dark)');
      this.systemDark.set(query.matches);
      query.addEventListener?.('change', (event) => this.systemDark.set(event.matches));
    }

    effect(() => {
      document.documentElement.classList.toggle('ion-palette-dark', this.isDark());
    });
  }

  async load(): Promise<void> {
    const saved = await Preferences.get({ key: THEME_KEY });
    if (saved.value === 'light' || saved.value === 'dark' || saved.value === 'system') {
      this.mode.set(saved.value);
    }
  }

  async setMode(mode: ThemeMode): Promise<void> {
    this.mode.set(mode);
    await Preferences.set({ key: THEME_KEY, value: mode });
  }

  /** Přepne mezi světlým a tmavým vzhledem. */
  toggle(): Promise<void> {
    return this.setMode(this.isDark() ? 'light' : 'dark');
  }
}
