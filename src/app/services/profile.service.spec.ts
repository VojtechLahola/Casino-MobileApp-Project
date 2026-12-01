import { Camera } from '@capacitor/camera';
import { Preferences } from '@capacitor/preferences';
import { vi } from 'vitest';

import { ProfileService } from './profile.service';

vi.mock('@capacitor/camera', () => ({
  Camera: { getPhoto: vi.fn() },
  CameraResultType: { DataUrl: 'dataUrl' },
  CameraSource: { Prompt: 'PROMPT' },
}));

vi.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: vi.fn(),
    set: vi.fn(),
  },
}));

describe('ProfileService', () => {
  const profile = new ProfileService();

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('loads the saved profile', async () => {
    vi.mocked(Preferences.get).mockResolvedValueOnce({ value: 'Alex' }).mockResolvedValueOnce({
      value: 'data:image/jpeg;base64,photo',
    });

    await profile.load();

    expect(profile.name()).toBe('Alex');
    expect(profile.photo()).toBe('data:image/jpeg;base64,photo');
  });

  it('uses the default name when no name is saved', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: null });

    await profile.load();

    expect(profile.name()).toBe('Hráč');
    expect(profile.photo()).toBeNull();
  });

  it('saves the profile name', async () => {
    vi.mocked(Preferences.set).mockResolvedValue(undefined);

    await profile.saveName('Alex');

    expect(profile.name()).toBe('Alex');
    expect(Preferences.set).toHaveBeenCalledWith({ key: 'profileName', value: 'Alex' });
  });

  it('captures and saves a profile photo', async () => {
    vi.mocked(Camera.getPhoto).mockResolvedValue({
      dataUrl: 'data:image/jpeg;base64,photo',
    } as Awaited<ReturnType<typeof Camera.getPhoto>>);
    vi.mocked(Preferences.set).mockResolvedValue(undefined);

    await profile.takePhoto();

    expect(profile.photo()).toBe('data:image/jpeg;base64,photo');
    expect(Preferences.set).toHaveBeenCalledWith({
      key: 'profilePhoto',
      value: 'data:image/jpeg;base64,photo',
    });
  });
});
