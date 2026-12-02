import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  chevronForward,
  dice,
  diceOutline,
  flameOutline,
  logoBitcoin,
  moon,
  sunny,
  syncCircleOutline,
  trophyOutline,
} from 'ionicons/icons';

import { ProfileService } from '../../services/profile.service';
import { ThemeService } from '../../services/theme.service';
import { WalletService } from '../../services/wallet.service';

@Component({
  selector: 'app-games',
  templateUrl: 'games.page.html',
  styleUrls: ['games.page.scss'],
  imports: [RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton, IonIcon],
})
export class GamesPage {
  wallet = inject(WalletService);
  profile = inject(ProfileService);
  theme = inject(ThemeService);

  games = [
    { name: 'Coin Flip', description: 'Panna nebo orel, výhra 1.95×', link: '/tabs/games/coin-flip', icon: 'logo-bitcoin' },
    { name: 'Kolo štěstí', description: 'Násobitel 0× až 3×', link: '/tabs/games/wheel', icon: 'sync-circle-outline' },
    { name: 'Kostky', description: 'Číslo 1–100, pod nebo nad', link: '/tabs/games/dice', icon: 'dice-outline' },
    { name: 'Miny', description: 'Odkrývej a vyhni se minám', link: '/tabs/games/mines', icon: 'flame-outline' },
  ];

  constructor() {
    addIcons({ chevronForward, dice, diceOutline, flameOutline, logoBitcoin, moon, sunny, syncCircleOutline, trophyOutline });
  }
}
