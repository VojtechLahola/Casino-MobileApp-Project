import { DecimalPipe } from '@angular/common';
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
  IonRange,
} from '@ionic/angular';

import { TranslatePipe } from '../../pipes/translate.pipe';
import { FeedbackService } from '../../services/feedback.service';
import { GamesService } from '../../services/games.service';
import { WalletService } from '../../services/wallet.service';

@Component({
  selector: 'app-dice',
  templateUrl: 'dice.page.html',
  imports: [
    DecimalPipe,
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
    IonRange,
  ],
})
export class DicePage {
  games = inject(GamesService);
  private feedback = inject(FeedbackService);
  wallet = inject(WalletService);
  private cdr = inject(ChangeDetectorRef);

  bet = 10;
  target = 50;
  direction: 'under' | 'over' = 'under';
  error: string | null = null;
  result: string | null = null;
  win = false;

  get under(): boolean {
    return this.direction === 'under';
  }

  async roll(): Promise<void> {
    this.error = this.wallet.validateBet(this.bet);
    if (this.error) return;
    await this.wallet.placeBet(this.bet);

    const roll = this.games.rollDice();
    this.win = this.games.isDiceWin(roll, this.target, this.under);
    const multiplier = this.win ? this.games.diceMultiplier(this.target, this.under) : 0;
    const sign = this.under ? '<' : '>';
    const payout = await this.wallet.finishGame(
      'Kostky',
      this.bet,
      multiplier,
      `Padlo ${roll} (${sign} ${this.target})`,
    );
    this.result = `Padlo ${roll}. ${this.win ? `Výhra ${payout} kreditů!` : 'Prohra.'}`;
    this.cdr.markForCheck();
    await this.feedback.gameResult(this.win);
  }
}
