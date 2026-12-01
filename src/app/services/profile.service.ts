import { Injectable, signal } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Preferences } from '@capacitor/preferences';

const NAME_KEY = 'profileName';
const PHOTO_KEY = 'profilePhoto';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  name = signal('Hráč');
  photo = signal<string | null>(null);

  async load(): Promise<void> {
    const [name, photo] = await Promise.all([Preferences.get({ key: NAME_KEY }), Preferences.get({ key: PHOTO_KEY })]);

    this.name.set(name.value ?? 'Hráč');
    this.photo.set(photo.value);
  }

  async saveName(name: string): Promise<void> {
    this.name.set(name);
    await Preferences.set({ key: NAME_KEY, value: name });
  }

  async takePhoto(): Promise<void> {
    const image = await Camera.getPhoto({
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Prompt,
      quality: 60,
      width: 300,
    });

    if (!image.dataUrl) {
      throw new Error('Fotoaparát nevrátil obrázek.');
    }

    this.photo.set(image.dataUrl);
    await Preferences.set({ key: PHOTO_KEY, value: image.dataUrl });
  }
}
