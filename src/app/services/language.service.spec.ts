import { TestBed } from '@angular/core/testing';
import { Preferences } from '@capacitor/preferences';
import { vi } from 'vitest';

import { LanguageService } from './language.service';

vi.mock('@capacitor/preferences', () => ({
  Preferences: { get: vi.fn(), set: vi.fn() },
}));

describe('LanguageService', () => {
  beforeEach(() => {
    vi.mocked(Preferences.get).mockReset();
    vi.mocked(Preferences.set).mockReset().mockResolvedValue(undefined);
  });

  it('switches languages and persists the selection', async () => {
    const language = TestBed.inject(LanguageService);

    await language.setLanguage('en');
    TestBed.tick();

    expect(language.translate('Nastavení')).toBe('Settings');
    expect(language.translate('Padlo 20. Výhra 19.5 kreditů!')).toBe('You rolled 20. You won 19.5 credits!');
    expect(language.translate('Mina po 2 políčkách')).toBe('Mine hit after 2 tiles');
    expect(document.documentElement.lang).toBe('en');
    expect(Preferences.set).toHaveBeenCalledWith({ key: 'language', value: 'en' });
  });

  it('loads the saved language', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: 'en' });
    const language = TestBed.inject(LanguageService);

    await language.load();

    expect(language.language()).toBe('en');
    expect(language.translate('Nastavení')).toBe('Settings');
  });

  it('ignores unsupported saved language values', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: 'fr' });
    const language = TestBed.inject(LanguageService);

    await language.load();

    expect(language.language()).toBe('cs');
  });
});
