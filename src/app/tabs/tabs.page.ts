import { Component } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { gameControllerOutline, timeOutline, personOutline, trophyOutline } from 'ionicons/icons';

/** Spodní lišta se čtyřmi záložkami: Hry, Žebříček, Historie, Profil. */
@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
})
export class TabsPage {
  constructor() {
    addIcons({ gameControllerOutline, timeOutline, personOutline, trophyOutline });
  }
}
