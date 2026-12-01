import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonItem,
  IonInput,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonButton,
  IonText,
} from '@ionic/angular';

import { GamesService } from '../../services/games.service';
import { WalletService } from '../../services/wallet.service';

@Component({
  selector: 'app-coin-flip',
  templateUrl: 'coin-flip.page.html',
  imports: [
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonBackButton,
    IonItem,
    IonInput,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonButton,
    IonText,
  ],
})
export class CoinFlipPage {
  private games = inject(GamesService);
  wallet = inject(WalletService);

  bet = 10;
  choice: 'Panna' | 'Orel' = 'Panna';
  error: string | null = null;
  result: string | null = null;
  win = false;

  async play(): Promise<void> {
    this.error = this.wallet.validateBet(this.bet);
    if (this.error) return;
    await this.wallet.placeBet(this.bet);

    const landed = this.games.flipCoin();
    this.win = landed === this.choice;
    const multiplier = this.win ? this.games.coinMultiplier : 0;
    const payout = await this.wallet.finishGame('Coin Flip', this.bet, multiplier, `Padl(a) ${landed}`);
    this.result = `Padl(a) ${landed}. ${this.win ? 'Výhra ' + payout + ' kreditů!' : 'Prohra.'}`;
  }
}
