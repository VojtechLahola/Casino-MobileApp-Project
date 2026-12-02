import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonNote,
  IonButton,
  AlertController,
} from '@ionic/angular';

import { TranslatePipe } from '../../pipes/translate.pipe';
import { LanguageService } from '../../services/language.service';
import { WalletService } from '../../services/wallet.service';

@Component({
  selector: 'app-history',
  templateUrl: 'history.page.html',
  imports: [
    DatePipe,
    TranslatePipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonButton,
  ],
})
export class HistoryPage {
  wallet = inject(WalletService);
  private alerts = inject(AlertController);
  private language = inject(LanguageService);

  totalProfit = computed(() => this.wallet.history().reduce((sum, record) => sum + record.payout - record.bet, 0));

  async clear(): Promise<void> {
    const alert = await this.alerts.create({
      header: this.language.translate('Smazat historii?'),
      buttons: [
        { text: this.language.translate('Zrušit'), role: 'cancel' },
        { text: this.language.translate('Smazat'), handler: () => this.wallet.clearHistory() },
      ],
    });
    await alert.present();
  }
}
