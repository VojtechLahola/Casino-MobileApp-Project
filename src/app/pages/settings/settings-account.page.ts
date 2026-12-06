import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonAvatar,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { TranslatePipe } from '../../pipes/translate.pipe';
import { LeaderboardService } from '../../services/leaderboard.service';
import { type PhotoSource, ProfileService } from '../../services/profile.service';
import { WalletService } from '../../services/wallet.service';

@Component({
  selector: 'app-settings-account',
  templateUrl: 'settings-account.page.html',
  styleUrls: ['settings.page.scss', 'settings-account.page.scss'],
  imports: [
    FormsModule,
    TranslatePipe,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonAvatar,
    IonButton,
    IonInput,
    IonText,
  ],
})
export class SettingsAccountPage {
  profile = inject(ProfileService);
  wallet = inject(WalletService);
  private leaderboard = inject(LeaderboardService);

  name = '';
  limit: number | null = null;
  message = signal<string | null>(null);

  ionViewWillEnter(): void {
    this.name = this.profile.name();
    this.limit = this.wallet.dailyLimit();
    this.message.set(null);
  }

  async takePhoto(source: PhotoSource): Promise<void> {
    try {
      const saved = await this.profile.takePhoto(source);
      if (saved) {
        this.message.set('Profilová fotka uložena.');
      }
    } catch (error) {
      this.message.set(`Fotku se nepodařilo uložit: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async removePhoto(): Promise<void> {
    await this.profile.removePhoto();
    this.message.set('Profilová fotka odebrána.');
  }

  async saveName(): Promise<void> {
    const name = this.name.trim();
    if (name.length < 2) {
      this.message.set('Jméno musí mít alespoň 2 znaky.');
      return;
    }

    await this.profile.saveName(name);
    // Nové jméno se hned propíše i do žebříčku.
    const uid = this.leaderboard.currentUid();
    if (uid) {
      void this.leaderboard.ensurePlayer(uid, name);
    }
    this.message.set('Jméno uloženo.');
  }

  async saveLimit(): Promise<void> {
    const amount = this.limit;
    if (amount === null || !Number.isFinite(amount) || amount <= 0) {
      this.message.set('Zadej kladnou částku.');
      return;
    }

    await this.wallet.setDailyLimit(amount);
    this.message.set(`Denní limit sázek nastaven na ${this.wallet.dailyLimit()} kreditů.`);
  }

  async clearLimit(): Promise<void> {
    await this.wallet.setDailyLimit(null);
    this.limit = null;
    this.message.set('Denní limit sázek zrušen.');
  }
}
