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

import { WalletService } from '../../services/wallet.service';

@Component({
  selector: 'app-history',
  templateUrl: 'history.page.html',
  imports: [DatePipe, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonNote, IonButton],
})
export class HistoryPage {
  wallet = inject(WalletService);
  private alerts = inject(AlertController);

  totalProfit = computed(() => this.wallet.history().reduce((sum, record) => sum + record.payout - record.bet, 0));

  async clear(): Promise<void> {
    const alert = await this.alerts.create({
      header: 'Smazat historii?',
      buttons: [
        { text: 'Zrušit', role: 'cancel' },
        { text: 'Smazat', handler: () => this.wallet.clearHistory() },
      ],
    });
    await alert.present();
  }
}
