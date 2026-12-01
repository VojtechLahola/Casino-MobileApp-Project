import { Haptics, ImpactStyle } from '@capacitor/haptics';

import { FeedbackService } from './feedback.service';

vi.mock('@capacitor/haptics', () => ({
  Haptics: {
    impact: vi.fn(),
    vibrate: vi.fn(),
  },
  ImpactStyle: {
    Heavy: 'HEAVY',
  },
}));

describe('FeedbackService', () => {
  const feedback = new FeedbackService();

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('uses a heavy impact for a win', async () => {
    vi.mocked(Haptics.impact).mockResolvedValue(undefined);

    await feedback.gameResult(true);

    expect(Haptics.impact).toHaveBeenCalledWith({ style: ImpactStyle.Heavy });
    expect(Haptics.vibrate).not.toHaveBeenCalled();
  });

  it('vibrates for a loss', async () => {
    vi.mocked(Haptics.vibrate).mockResolvedValue(undefined);

    await feedback.gameResult(false);

    expect(Haptics.vibrate).toHaveBeenCalledWith({ duration: 300 });
    expect(Haptics.impact).not.toHaveBeenCalled();
  });

  it('logs haptics errors without interrupting the game result', async () => {
    const error = new Error('Unavailable');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.mocked(Haptics.impact).mockRejectedValue(error);

    await expect(feedback.gameResult(true)).resolves.toBeUndefined();

    expect(warn).toHaveBeenCalledWith('Haptic feedback is unavailable.', error);
  });
});
