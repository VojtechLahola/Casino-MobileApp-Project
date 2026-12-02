import { TestBed } from '@angular/core/testing';
import { Preferences } from '@capacitor/preferences';
import { vi } from 'vitest';

import { ThemeService } from './theme.service';

vi.mock('@capacitor/preferences', () => ({
  Preferences: { get: vi.fn(), set: vi.fn() },
}));

describe('ThemeService', () => {
  it('toggles the dark palette class and remembers the choice', async () => {
    vi.mocked(Preferences.set).mockResolvedValue(undefined);
    const theme = TestBed.inject(ThemeService);

    await theme.setMode('dark');
    TestBed.tick();
    expect(document.documentElement.classList.contains('ion-palette-dark')).toBe(true);
    expect(Preferences.set).toHaveBeenCalledWith({ key: 'theme', value: 'dark' });

    await theme.toggle();
    TestBed.tick();
    expect(theme.mode()).toBe('light');
    expect(document.documentElement.classList.contains('ion-palette-dark')).toBe(false);
  });

  it('loads the saved mode', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: 'dark' });
    const theme = TestBed.inject(ThemeService);

    await theme.load();

    expect(theme.mode()).toBe('dark');
  });
});
