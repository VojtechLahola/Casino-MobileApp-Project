import { Component, inject } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { type ThemeMode, ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-settings-ui',
  templateUrl: 'settings-ui.page.html',
  styleUrls: ['settings.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
  ],
})
export class SettingsUiPage {
  theme = inject(ThemeService);

  setTheme(mode: unknown): void {
    if (mode === 'system' || mode === 'light' || mode === 'dark') {
      void this.theme.setMode(mode as ThemeMode);
    }
  }
}
