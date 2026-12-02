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
  IonButton,
  IonText,
  IonChip,
  IonLabel,
} from '@ionic/angular';

import { TranslatePipe } from '../../pipes/translate.pipe';
import { FeedbackService } from '../../services/feedback.service';
import { GamesService } from '../../services/games.service';
import { WalletService } from '../../services/wallet.service';

/** Diagram 2 – Kolo štěstí: náhodně se vybere jedno políčko s násobitelem. */
@Component({
  selector: 'app-wheel',
  templateUrl: 'wheel.page.html',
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
    IonButton,
    IonText,
    IonChip,
    IonLabel,
  ],
})
export class WheelPage {
  games = inject(GamesService);
  private feedback = inject(FeedbackService);
  wallet = inject(WalletService);
  private cdr = inject(ChangeDetectorRef);

  bet = 10;
  error: string | null = null;
  selectedIndex: number | null = null;
  result: string | null = null;
  win = false;

  async spin(): Promise<void> {
    this.error = this.wallet.validateBet(this.bet);
    if (this.error) return;
    await this.wallet.placeBet(this.bet);

    this.selectedIndex = this.games.spinWheel();
    const multiplier = this.games.wheelSegments[this.selectedIndex];
    const payout = await this.wallet.finishGame('Kolo štěstí', this.bet, multiplier, `Kolo: ${multiplier}×`);
    this.win = payout > this.bet;
    this.result = `Kolo se zastavilo na ${multiplier}× – vyplaceno ${payout} kreditů.`;
    this.cdr.markForCheck();
    await this.feedback.gameResult(this.win);
  }
}
