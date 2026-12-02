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
} from '@ionic/angular';

import { TranslatePipe } from '../../pipes/translate.pipe';
import { FeedbackService } from '../../services/feedback.service';
import { GamesService } from '../../services/games.service';
import { WalletService } from '../../services/wallet.service';

@Component({
  selector: 'app-mines',
  templateUrl: 'mines.page.html',
  styleUrls: ['mines.page.scss'],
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
  ],
})
export class MinesPage {
  games = inject(GamesService);
  private feedback = inject(FeedbackService);
  wallet = inject(WalletService);
  private cdr = inject(ChangeDetectorRef);

  bet = 10;
  mineCount = 3;
  error: string | null = null;
  playing = false;
  mines: number[] = [];
  revealed: number[] = [];
  multiplier = 1;
  result: string | null = null;
  win = false;
  tiles = Array.from({ length: 25 }, (_, index) => index);
  private starting = false;

  async start(): Promise<void> {
    if (this.starting || this.playing) return;

    this.error = this.wallet.validateBet(this.bet);
    if (!this.error && (!Number.isInteger(this.mineCount) || this.mineCount < 1 || this.mineCount > 24)) {
      this.error = 'Počet min musí být 1–24.';
    }
    if (this.error) return;

    this.starting = true;
    try {
      this.mines = this.games.placeMines(this.mineCount);
      this.revealed = [];
      this.multiplier = 1;
      this.result = null;
      this.win = false;
      this.playing = true;
      this.cdr.markForCheck();
      await this.wallet.placeBet(this.bet);
    } finally {
      this.starting = false;
      this.cdr.markForCheck();
    }
  }

  async reveal(position: number): Promise<void> {
    if (!this.playing || this.revealed.includes(position)) return;

    if (this.mines.includes(position)) {
      this.playing = false;
      this.win = false;
      this.result = 'Trefil jsi minu – prohra.';
      this.cdr.markForCheck();
      await this.wallet.finishGame('Miny', this.bet, 0, `Mina po ${this.revealed.length} políčkách`);
      await this.feedback.gameResult(false);
      this.cdr.markForCheck();
      return;
    }

    this.revealed.push(position);
    this.multiplier = this.games.minesMultiplier(this.mineCount, this.revealed.length);
    this.cdr.markForCheck();

    if (this.revealed.length === 25 - this.mineCount) {
      await this.cashOut();
    }
  }

  async cashOut(): Promise<void> {
    if (!this.playing || this.revealed.length === 0) return;

    this.playing = false;
    this.win = true;
    this.cdr.markForCheck();
    const payout = await this.wallet.finishGame(
      'Miny',
      this.bet,
      this.multiplier,
      `Výběr po ${this.revealed.length} políčkách`,
    );
    this.result = `Výhra ${payout} kreditů (${this.multiplier}×)!`;
    this.cdr.markForCheck();
    await this.feedback.gameResult(true);
  }

  tileText(position: number): string {
    if (this.revealed.includes(position)) return 'OK';
    if (!this.playing && this.mines.includes(position)) return 'X';
    return '';
  }
}
