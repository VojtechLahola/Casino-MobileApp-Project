import { Component, inject, signal } from '@angular/core';
import {
  IonContent,
  IonHeader,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { TranslatePipe } from '../../pipes/translate.pipe';
import { type LeaderboardEntry, LeaderboardService } from '../../services/leaderboard.service';

@Component({
  selector: 'app-leaderboard',
  templateUrl: 'leaderboard.page.html',
  styleUrls: ['leaderboard.page.scss'],
  imports: [TranslatePipe, IonHeader, IonToolbar, IonTitle, IonContent, IonRefresher, IonRefresherContent, IonSpinner],
})
export class LeaderboardPage {
  private leaderboard = inject(LeaderboardService);
  private stopWatching: (() => void) | null = null;

  entries = signal<LeaderboardEntry[]>([]);
  loading = signal(false);
  error = signal(false);
  me = this.leaderboard.currentUid.bind(this.leaderboard);

  /** Při otevření stránky začne živě sledovat žebříček (i hráče z jiných zařízení). */
  ionViewWillEnter(): void {
    this.watch();
  }

  ionViewWillLeave(): void {
    this.stop();
  }

  refresh(event: CustomEvent): void {
    this.watch();
    (event.target as HTMLIonRefresherElement).complete();
  }

  private watch(): void {
    this.stop();
    this.loading.set(true);
    this.error.set(false);
    try {
      this.stopWatching = this.leaderboard.watchTop(
        20,
        (entries) => {
          this.entries.set(entries);
          this.error.set(false);
          this.loading.set(false);
        },
        (error) => {
          console.warn('Žebříček se nepodařilo načíst', error);
          this.error.set(true);
          this.loading.set(false);
        },
      );
    } catch (error) {
      console.warn('Žebříček se nepodařilo načíst', error);
      this.error.set(true);
      this.loading.set(false);
    }
  }

  private stop(): void {
    this.stopWatching?.();
    this.stopWatching = null;
  }
}
