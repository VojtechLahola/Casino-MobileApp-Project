import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  chevronForward,
  dice,
  diceOutline,
  flameOutline,
  logoBitcoin,
  syncCircleOutline,
  trophyOutline,
} from 'ionicons/icons';

import { TranslatePipe } from '../../pipes/translate.pipe';
import { ProfileService } from '../../services/profile.service';
import { WalletService } from '../../services/wallet.service';

@Component({
  selector: 'app-games',
  templateUrl: 'games.page.html',
  styleUrls: ['games.page.scss'],
  imports: [RouterLink, TranslatePipe, IonHeader, IonToolbar, IonTitle, IonContent, IonIcon],
})
export class GamesPage {
  wallet = inject(WalletService);
  profile = inject(ProfileService);

  games = [
    {
      name: 'Coin Flip',
      description: 'Panna nebo orel, výhra 1.95×',
      link: '/tabs/games/coin-flip',
      icon: 'logo-bitcoin',
    },
    { name: 'Kolo štěstí', description: 'Násobitel 0× až 3×', link: '/tabs/games/wheel', icon: 'sync-circle-outline' },
    { name: 'Kostky', description: 'Číslo 1–100, pod nebo nad', link: '/tabs/games/dice', icon: 'dice-outline' },
    { name: 'Miny', description: 'Odkrývej a vyhni se minám', link: '/tabs/games/mines', icon: 'flame-outline' },
  ];

  constructor() {
    addIcons({ chevronForward, dice, diceOutline, flameOutline, logoBitcoin, syncCircleOutline, trophyOutline });
  }
}
