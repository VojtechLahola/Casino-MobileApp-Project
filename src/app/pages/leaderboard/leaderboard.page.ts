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

  entries = signal<LeaderboardEntry[]>([]);
  loading = signal(false);
  error = signal(false);
  me = this.leaderboard.currentUid.bind(this.leaderboard);

  ionViewWillEnter(): void {
    void this.load();
  }

  async refresh(event: CustomEvent): Promise<void> {
    await this.load();
    (event.target as HTMLIonRefresherElement).complete();
  }

  private async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(false);
    try {
      this.entries.set(await this.leaderboard.top(10));
    } catch {
      this.error.set(true);
    } finally {
      this.loading.set(false);
    }
  }
}
