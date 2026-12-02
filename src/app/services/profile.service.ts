import { Injectable, signal } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Preferences } from '@capacitor/preferences';

const NAME_KEY = 'profileName';
const PHOTO_KEY = 'profilePhoto';

export type PhotoSource = 'camera' | 'gallery';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  name = signal('Hráč');
  photo = signal<string | null>(null);

  /** UID přihlášeného uživatele – každý účet má vlastní jméno a fotku. */
  private owner: string | null = null;

  async load(owner: string | null = null, defaultName = 'Hráč'): Promise<void> {
    this.owner = owner;
    const [name, photo] = await Promise.all([
      Preferences.get({ key: this.key(NAME_KEY) }),
      Preferences.get({ key: this.key(PHOTO_KEY) }),
    ]);

    this.name.set(name.value ?? defaultName);
    this.photo.set(photo.value);
  }

  async saveName(name: string): Promise<void> {
    this.name.set(name);
    await Preferences.set({ key: this.key(NAME_KEY), value: name });
  }

  /**
   * Pořídí profilovou fotku fotoaparátem nebo ji vybere z galerie.
   * Vrátí `false`, když uživatel výběr zrušil.
   */
  async takePhoto(source: PhotoSource = 'camera'): Promise<boolean> {
    let dataUrl: string | undefined;
    try {
      const image = await Camera.getPhoto({
        resultType: CameraResultType.DataUrl,
        source: source === 'camera' ? CameraSource.Camera : CameraSource.Photos,
        quality: 70,
        width: 400,
        height: 400,
        correctOrientation: true,
      });
      dataUrl = image.dataUrl;
    } catch (error) {
      if (this.isCancelled(error)) return false;
      throw error;
    }

    if (!dataUrl) {
      throw new Error('Fotoaparát nevrátil obrázek.');
    }

    this.photo.set(dataUrl);
    await Preferences.set({ key: this.key(PHOTO_KEY), value: dataUrl });
    return true;
  }

  async removePhoto(): Promise<void> {
    this.photo.set(null);
    await Preferences.remove({ key: this.key(PHOTO_KEY) });
  }

  private isCancelled(error: unknown): boolean {
    const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
    return message.includes('cancel') || message.includes('no image picked');
  }

  private key(base: string): string {
    return this.owner ? `${base}:${this.owner}` : base;
  }
}
