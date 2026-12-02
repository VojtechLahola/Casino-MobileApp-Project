import { ChangeDetectorRef, Component, inject } from '@angular/core';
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

import { TranslatePipe } from '../../pipes/translate.pipe';
import { FeedbackService } from '../../services/feedback.service';
import { GamesService } from '../../services/games.service';
import { WalletService } from '../../services/wallet.service';

/** Diagram 1 – Coin Flip: hráč vsadí na Pannu nebo Orla. */
@Component({
  selector: 'app-coin-flip',
  templateUrl: 'coin-flip.page.html',
  imports: [
    FormsModule,
    TranslatePipe,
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
  private feedback = inject(FeedbackService);
  wallet = inject(WalletService);
  private cdr = inject(ChangeDetectorRef);

  bet = 10;
  choice: 'Panna' | 'Orel' = 'Panna';
  error: string | null = null;
  result: string | null = null;
  win = false;

  async play(): Promise<void> {
    // 1) Validace & srážka
    this.error = this.wallet.validateBet(this.bet);
    if (this.error) return;
    await this.wallet.placeBet(this.bet);

    // 2) Náhoda – hod mincí
    const landed = this.games.flipCoin();

    // 3) Vyhodnocení
    this.win = landed === this.choice;
    const multiplier = this.win ? this.games.coinMultiplier : 0;
    const payout = await this.wallet.finishGame('Coin Flip', this.bet, multiplier, `Padl(a) ${landed}`);

    this.result = `Padl(a) ${landed}. ${this.win ? `Výhra ${payout} kreditů!` : 'Prohra.'}`;
    this.cdr.markForCheck();
    await this.feedback.gameResult(this.win);
  }
}
