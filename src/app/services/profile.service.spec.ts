import { Camera, CameraSource } from '@capacitor/camera';
import { Preferences } from '@capacitor/preferences';
import { vi } from 'vitest';

import { ProfileService } from './profile.service';

vi.mock('@capacitor/camera', () => ({
  Camera: { getPhoto: vi.fn() },
  CameraResultType: { DataUrl: 'dataUrl' },
  CameraSource: { Prompt: 'PROMPT', Camera: 'CAMERA', Photos: 'PHOTOS' },
}));

vi.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: vi.fn(),
    set: vi.fn(),
    remove: vi.fn(),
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

  it('opens the camera or the gallery depending on the chosen source', async () => {
    vi.mocked(Camera.getPhoto).mockResolvedValue({
      dataUrl: 'data:image/jpeg;base64,photo',
    } as Awaited<ReturnType<typeof Camera.getPhoto>>);
    vi.mocked(Preferences.set).mockResolvedValue(undefined);

    await profile.takePhoto('camera');
    expect(Camera.getPhoto).toHaveBeenLastCalledWith(
      expect.objectContaining({ source: CameraSource.Camera }),
    );

    await profile.takePhoto('gallery');
    expect(Camera.getPhoto).toHaveBeenLastCalledWith(
      expect.objectContaining({ source: CameraSource.Photos }),
    );
  });

  it('keeps the old photo when the user cancels', async () => {
    profile.photo.set('data:image/jpeg;base64,old');
    vi.mocked(Camera.getPhoto).mockRejectedValue(new Error('User cancelled photos app'));

    await expect(profile.takePhoto()).resolves.toBe(false);

    expect(profile.photo()).toBe('data:image/jpeg;base64,old');
    expect(Preferences.set).not.toHaveBeenCalled();
  });

  it('stores the photo per user and can remove it', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: null });
    vi.mocked(Preferences.remove).mockResolvedValue(undefined);

    await profile.load('uid-1', 'Alex');
    await profile.removePhoto();

    expect(profile.name()).toBe('Alex');
    expect(Preferences.get).toHaveBeenCalledWith({ key: 'profilePhoto:uid-1' });
    expect(Preferences.remove).toHaveBeenCalledWith({ key: 'profilePhoto:uid-1' });
    await profile.load();
  });
});
