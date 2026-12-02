import { Preferences } from '@capacitor/preferences';
import { vi } from 'vitest';

import { WalletService } from './wallet.service';

vi.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: vi.fn(),
    set: vi.fn(),
    remove: vi.fn(),
  },
}));

describe('WalletService', () => {
  const wallet = new WalletService();

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('validates bets against amount, precision, and balance', () => {
    expect(wallet.validateBet(10)).toBeNull();
    expect(wallet.validateBet(10.5)).toBeNull();
    expect(wallet.validateBet(0)).not.toBeNull();
    expect(wallet.validateBet(-5)).not.toBeNull();
    expect(wallet.validateBet(1.555)).not.toBeNull();
    expect(wallet.validateBet(5000)).not.toBeNull();
    expect(wallet.validateBet(Number.NaN)).not.toBeNull();
  });

  it('loads the saved wallet', async () => {
    vi.mocked(Preferences.get)
      .mockResolvedValueOnce({ value: '825.5' })
      .mockResolvedValueOnce({
        value:
          '[{"game":"Coin Flip","bet":5,"multiplier":1.95,"payout":9.75,"detail":"Orel","date":"2026-01-01T00:00:00.000Z"}]',
      })
      .mockResolvedValueOnce({ value: '1700000000000' })
      .mockResolvedValueOnce({ value: '500' })
      .mockResolvedValueOnce({ value: null });

    await wallet.load();

    expect(wallet.balance()).toBe(825.5);
    expect(wallet.history()).toHaveLength(1);
    expect(wallet.lastTopUp()).toBe(1_700_000_000_000);
    expect(wallet.dailyLimit()).toBe(500);
  });

  it('starts with the default balance when nothing is saved', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: null });

    await wallet.load();

    expect(wallet.balance()).toBe(1000);
    expect(wallet.history()).toEqual([]);
  });

  it('stores bets and payouts in balance and history', async () => {
    vi.mocked(Preferences.set).mockResolvedValue(undefined);
    wallet.balance.set(1000);
    wallet.history.set([]);

    await wallet.placeBet(10);
    const payout = await wallet.finishGame('Coin Flip', 10, 1.95, 'Padl(a) Orel');

    expect(payout).toBe(19.5);
    expect(wallet.balance()).toBe(1009.5);
    expect(wallet.history()[0]).toMatchObject({
      game: 'Coin Flip',
      bet: 10,
      multiplier: 1.95,
      payout: 19.5,
    });
    expect(Preferences.set).toHaveBeenCalledWith({ key: 'balance', value: '990' });
    expect(Preferences.set).toHaveBeenLastCalledWith({
      key: 'history',
      value: expect.stringContaining('"payout":19.5'),
    });
  });

  it('adds credits and clears saved history', async () => {
    vi.mocked(Preferences.set).mockResolvedValue(undefined);
    vi.mocked(Preferences.remove).mockResolvedValue(undefined);
    wallet.balance.set(50);
    wallet.history.set([
      {
        game: 'Coin Flip',
        bet: 5,
        multiplier: 0,
        payout: 0,
        detail: 'Panna',
        date: '2026-01-01T00:00:00.000Z',
      },
    ]);

    await wallet.addCredits(1000);
    await wallet.clearHistory();

    expect(wallet.balance()).toBe(1050);
    expect(wallet.history()).toEqual([]);
    expect(Preferences.set).toHaveBeenCalledWith({ key: 'balance', value: '1050' });
    expect(Preferences.remove).toHaveBeenCalledWith({ key: 'history' });
  });

  it('loads a separate wallet for each user with its starting balance', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: null });
    vi.mocked(Preferences.set).mockResolvedValue(undefined);

    await wallet.load('uid-123', 10_000);
    await wallet.placeBet(100);

    expect(Preferences.get).toHaveBeenCalledWith({ key: 'balance:uid-123' });
    expect(wallet.balance()).toBe(9900);
    expect(Preferences.set).toHaveBeenCalledWith({ key: 'balance:uid-123', value: '9900' });
    await wallet.load();
  });

  it('allows a top-up only once per 24 hours', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: null });
    vi.mocked(Preferences.set).mockResolvedValue(undefined);
    await wallet.load();
    const start = Date.parse('2026-01-01T10:00:00Z');
    const hour = 60 * 60 * 1000;

    expect(await wallet.claimTopUp(1000, start)).toBe(true);
    expect(wallet.balance()).toBe(2000);
    expect(Preferences.set).toHaveBeenCalledWith({ key: 'lastTopUp', value: String(start) });

    expect(await wallet.claimTopUp(1000, start + 23 * hour)).toBe(false);
    expect(wallet.balance()).toBe(2000);
    expect(wallet.nextTopUpAt(start + 23 * hour)).toBe(start + 24 * hour);

    expect(await wallet.claimTopUp(1000, start + 24 * hour)).toBe(true);
    expect(wallet.balance()).toBe(3000);
  });

  it('keeps a separate top-up cooldown for each account', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: null });
    vi.mocked(Preferences.set).mockResolvedValue(undefined);
    await wallet.load('uid-a');
    await wallet.claimTopUp(1000, 1000);
    expect(Preferences.set).toHaveBeenCalledWith({ key: 'lastTopUp:uid-a', value: '1000' });

    await wallet.load('uid-b');

    expect(wallet.lastTopUp()).toBeNull();
    expect(wallet.nextTopUpAt(2000)).toBeNull();
  });

  it('enforces an optional daily betting limit that resets each day', async () => {
    vi.mocked(Preferences.get).mockResolvedValue({ value: null });
    vi.mocked(Preferences.set).mockResolvedValue(undefined);
    vi.mocked(Preferences.remove).mockResolvedValue(undefined);
    await wallet.load();
    wallet.balance.set(1000);

    expect(wallet.validateBet(900)).toBeNull();

    await wallet.setDailyLimit(100);
    expect(wallet.validateBet(101)).toContain('dnes zbývá 100');
    await wallet.placeBet(60);
    expect(wallet.remainingToday()).toBe(40);
    expect(wallet.validateBet(50)).toContain('dnes zbývá 40');
    expect(wallet.validateBet(40)).toBeNull();
    await wallet.placeBet(40);
    expect(wallet.validateBet(1)).toBe('Dnes jsi vyčerpal denní limit sázek.');

    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    expect(wallet.remainingToday(tomorrow)).toBe(100);

    await wallet.setDailyLimit(null);
    expect(wallet.validateBet(500)).toBeNull();
    await expect(wallet.setDailyLimit(0)).rejects.toThrow(RangeError);
  });

  it('lets an admin set the balance and rejects negative amounts', async () => {
    vi.mocked(Preferences.set).mockResolvedValue(undefined);

    await wallet.setBalance(2500.555);

    expect(wallet.balance()).toBe(2500.56);
    await expect(wallet.setBalance(-1)).rejects.toThrow(RangeError);
  });
});
