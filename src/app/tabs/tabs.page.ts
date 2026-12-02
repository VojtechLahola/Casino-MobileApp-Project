import { Component } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  gameControllerOutline,
  timeOutline,
  personOutline,
  settingsOutline,
  trophyOutline,
} from 'ionicons/icons';

/** Spodní lišta s pěti záložkami: Hry, Žebříček, Historie, Profil, Nastavení. */
@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
})
export class TabsPage {
  constructor() {
    addIcons({ gameControllerOutline, timeOutline, personOutline, settingsOutline, trophyOutline });
  }
}
