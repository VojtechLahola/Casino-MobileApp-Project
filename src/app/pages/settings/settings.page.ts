import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  chevronForward,
  colorPaletteOutline,
  informationCircleOutline,
  languageOutline,
  notificationsOutline,
  personCircleOutline,
  shieldCheckmarkOutline,
  volumeHighOutline,
} from 'ionicons/icons';

import { TranslatePipe } from '../../pipes/translate.pipe';
import { LanguageService } from '../../services/language.service';

interface SettingsSection {
  title: string;
  icon: string;
  /** Odkaz na podstránku; bez odkazu je sekce zatím jen „Brzy“. */
  link: string | null;
}

@Component({
  selector: 'app-settings',
  templateUrl: 'settings.page.html',
  styleUrls: ['settings.page.scss'],
  imports: [
    RouterLink,
    TranslatePipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonIcon,
    IonLabel,
    IonNote,
    IonSelect,
    IonSelectOption,
  ],
})
export class SettingsPage {
  readonly language = inject(LanguageService);

  /** Seznam sekcí – novou zprovozníš doplněním `link` a vytvořením stránky. */
  sections: SettingsSection[] = [
    { title: 'Vzhled', icon: 'color-palette-outline', link: '/tabs/settings/ui' },
    { title: 'Účet', icon: 'person-circle-outline', link: '/tabs/settings/account' },
    { title: 'Oznámení', icon: 'notifications-outline', link: null },
    { title: 'Zvuky a vibrace', icon: 'volume-high-outline', link: null },
    { title: 'Jazyk', icon: 'language-outline', link: null },
    { title: 'Soukromí a data', icon: 'shield-checkmark-outline', link: null },
    { title: 'O aplikaci', icon: 'information-circle-outline', link: null },
  ];

  constructor() {
    addIcons({
      chevronForward,
      colorPaletteOutline,
      informationCircleOutline,
      languageOutline,
      notificationsOutline,
      personCircleOutline,
      shieldCheckmarkOutline,
      volumeHighOutline,
    });
  }

  setLanguage(value: unknown): void {
    if (value === 'cs' || value === 'en') {
      void this.language.setLanguage(value);
    }
  }
}
