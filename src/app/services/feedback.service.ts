import { Injectable } from '@angular/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

@Injectable({ providedIn: 'root' })
export class FeedbackService {
  async gameResult(win: boolean): Promise<void> {
    try {
      if (win) {
        await Haptics.impact({ style: ImpactStyle.Heavy });
      } else {
        await Haptics.vibrate({ duration: 300 });
      }
    } catch (error) {
      console.warn('Haptic feedback is unavailable.', error);
    }
  }
}
