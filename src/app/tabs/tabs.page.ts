import { Component } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { gameControllerOutline, timeOutline, personOutline } from 'ionicons/icons';

/** Spodní lišta se třemi záložkami: Hry, Historie, Profil. */
@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
})
export class TabsPage {
  constructor() {
    addIcons({ gameControllerOutline, timeOutline, personOutline });
  }
}
