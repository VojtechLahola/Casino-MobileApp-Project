import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonItem,
  IonInput,
  IonAvatar,
  IonText,
} from '@ionic/angular';

import { AuthService } from '../../services/auth.service';
import { ProfileService } from '../../services/profile.service';
import { WalletService } from '../../services/wallet.service';

@Component({
  selector: 'app-profile',
  templateUrl: 'profile.page.html',
  styleUrls: ['profile.page.scss'],
  imports: [FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonItem, IonInput, IonAvatar, IonText],
})
export class ProfilePage {
  profile = inject(ProfileService);
  wallet = inject(WalletService);
  auth = inject(AuthService);
  private router = inject(Router);

  name = '';
  message = signal<string | null>(null);
  adminBalance: number | null = null;

  ionViewWillEnter(): void {
    this.name = this.profile.name();
  }

  async saveName(): Promise<void> {
    const name = this.name.trim();
    if (name.length < 2) {
      this.message.set('Jméno musí mít alespoň 2 znaky.');
      return;
    }

    await this.profile.saveName(name);
    this.message.set('Jméno uloženo.');
  }

  async takePhoto(): Promise<void> {
    try {
      await this.profile.takePhoto();
      this.message.set('Fotka uložena.');
    } catch (error) {
      this.message.set(`Fotku se nepodařilo uložit: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  async addCredits(): Promise<void> {
    await this.wallet.addCredits(1000);
    this.message.set('Připsáno 1000 kreditů.');
  }

  async logout(): Promise<void> {
    await this.auth.logout();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  async adminSetBalance(): Promise<void> {
    const amount = this.adminBalance;
    if (amount === null || !Number.isFinite(amount) || amount < 0) {
      this.message.set('Zadej nezápornou částku.');
      return;
    }

    await this.wallet.setBalance(amount);
    this.adminBalance = null;
    this.message.set(`Zůstatek nastaven na ${this.wallet.balance()} kreditů.`);
  }

  async adminClearHistory(): Promise<void> {
    await this.wallet.clearHistory();
    this.message.set('Historie her smazána.');
  }
}
