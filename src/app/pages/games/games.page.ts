import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonNote } from '@ionic/angular';

import { WalletService } from '../../services/wallet.service';

@Component({
  selector: 'app-games',
  templateUrl: 'games.page.html',
  imports: [RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonNote],
})
export class GamesPage {
  wallet = inject(WalletService);

  games = [
    { name: 'Coin Flip', description: 'Panna nebo orel, výhra 1.95×', link: '/tabs/games/coin-flip' },
    { name: 'Kolo štěstí', description: 'Náhodný násobitel 0× až 3×', link: '/tabs/games/wheel' },
    { name: 'Kostky', description: 'Číslo 1–100, pod nebo nad cílem', link: '/tabs/games/dice' },
    { name: 'Miny', description: 'Odkrývej políčka a vyhni se minám', link: '/tabs/games/mines' },
  ];
}
