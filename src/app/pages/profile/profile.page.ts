import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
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
  imports: [
    FormsModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButton,
    IonItem,
    IonInput,
    IonAvatar,
    IonText,
  ],
})
export class ProfilePage {
  profile = inject(ProfileService);
  wallet = inject(WalletService);
  auth = inject(AuthService);
  private router = inject(Router);

  name = '';
  message = signal<string | null>(null);
  adminBalance: number | null = null;

  /** Aktuální čas, obnovuje se každých 30 s kvůli odpočtu do dalšího doplnění. */
  private now = signal(Date.now());
  private timer: ReturnType<typeof setInterval> | null = null;

  topUpLabel = computed(() => {
    const next = this.wallet.nextTopUpAt(this.now());
    if (next === null) return 'Doplnit 1000 kreditů';
    const minutes = Math.max(1, Math.ceil((next - this.now()) / 60_000));
    return `Další doplnění za ${Math.floor(minutes / 60)} h ${minutes % 60} min`;
  });
  canTopUp = computed(() => this.wallet.nextTopUpAt(this.now()) === null);

  ionViewWillEnter(): void {
    this.name = this.profile.name();
    this.now.set(Date.now());
    this.timer = setInterval(() => this.now.set(Date.now()), 30_000);
  }

  ionViewWillLeave(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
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

  async addCredits(): Promise<void> {
    this.now.set(Date.now());
    const claimed = await this.wallet.claimTopUp(1000);
    this.message.set(claimed ? 'Připsáno 1000 kreditů.' : 'Kredity můžeš doplnit jen jednou za 24 hodin.');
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
