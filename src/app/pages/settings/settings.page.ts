import { Component, Input, inject, signal } from '@angular/core';
import {
  IonAvatar,
  IonButton,
  IonContent,
  IonHeader,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { type PhotoSource, ProfileService } from '../../services/profile.service';
import { type ThemeMode, ThemeService } from '../../services/theme.service';

type Section = 'ui' | 'account';

@Component({
  selector: 'app-settings',
  templateUrl: 'settings.page.html',
  styleUrls: ['settings.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonAvatar,
    IonButton,
    IonText,
  ],
})
export class SettingsPage {
  theme = inject(ThemeService);
  profile = inject(ProfileService);

  section = signal<Section>('ui');
  message = signal<string | null>(null);

  /** Query parametr `?section=account` otevře rovnou záložku Účet. */
  @Input('section') set sectionParam(value: string | undefined) {
    if (value === 'account' || value === 'ui') {
      this.section.set(value);
    }
  }

  setSection(value: unknown): void {
    if (value === 'ui' || value === 'account') {
      this.section.set(value);
      this.message.set(null);
    }
  }

  setTheme(mode: unknown): void {
    if (mode === 'system' || mode === 'light' || mode === 'dark') {
      void this.theme.setMode(mode as ThemeMode);
    }
  }

  async takePhoto(source: PhotoSource): Promise<void> {
    try {
      const saved = await this.profile.takePhoto(source);
      if (saved) {
        this.message.set('Profilová fotka uložena.');
      }
    } catch (error) {
      this.message.set(
        `Fotku se nepodařilo uložit: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async removePhoto(): Promise<void> {
    await this.profile.removePhoto();
    this.message.set('Profilová fotka odebrána.');
  }
}
