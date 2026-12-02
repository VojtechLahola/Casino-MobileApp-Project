import { TestBed } from '@angular/core/testing';
import { getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDocs, setDoc } from 'firebase/firestore';
import { vi } from 'vitest';

import type { GameRecord } from '../models/game-record.model';

import { LeaderboardService } from './leaderboard.service';
import { WalletService } from './wallet.service';

vi.mock('@capacitor/preferences', () => ({
  Preferences: { get: vi.fn(), set: vi.fn(), remove: vi.fn() },
}));
vi.mock('firebase/app', () => ({ getApp: vi.fn(() => ({})), getApps: vi.fn(() => [{}]) }));
vi.mock('firebase/auth', () => ({ getAuth: vi.fn() }));
vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(() => ({})),
  collection: vi.fn(),
  doc: vi.fn((_db: unknown, ...path: string[]) => path.join('/')),
  query: vi.fn(),
  orderBy: vi.fn(),
  limit: vi.fn(),
  increment: vi.fn((n: number) => ({ increment: n })),
  serverTimestamp: vi.fn(() => 'ts'),
  setDoc: vi.fn(),
  getDocs: vi.fn(),
}));

const record: GameRecord = {
  game: 'Kostky',
  bet: 100,
  multiplier: 1.5,
  payout: 150,
  detail: 'x',
  date: '2026-01-01T00:00:00.000Z',
};

describe('LeaderboardService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getApps).mockReturnValue([{}] as never);
  });

  it('writes the net profit of a finished game for the signed-in user', async () => {
    vi.mocked(getAuth).mockReturnValue({ currentUser: { uid: 'u1' } } as never);
    const service = TestBed.inject(LeaderboardService);

    await service.recordGame(record);

    expect(setDoc).toHaveBeenCalledWith(
      'leaderboard/u1',
      expect.objectContaining({ totalWon: { increment: 50 }, games: { increment: 1 } }),
      { merge: true },
    );
  });

  it('is triggered by WalletService.finishGame', async () => {
    vi.mocked(getAuth).mockReturnValue({ currentUser: { uid: 'u1' } } as never);
    vi.mocked(setDoc).mockResolvedValue(undefined);
    TestBed.inject(LeaderboardService);
    const wallet = TestBed.inject(WalletService);

    await wallet.finishGame('Kostky', 10, 0, 'x');

    expect(setDoc).toHaveBeenCalledWith(
      'leaderboard/u1',
      expect.objectContaining({ totalWon: { increment: -10 } }),
      { merge: true },
    );
  });

  it('writes nothing when nobody is signed in', async () => {
    vi.mocked(getAuth).mockReturnValue({ currentUser: null } as never);

    await TestBed.inject(LeaderboardService).recordGame(record);

    expect(setDoc).not.toHaveBeenCalled();
  });

  it('maps the top players', async () => {
    vi.mocked(getDocs).mockResolvedValue({
      docs: [{ id: 'u1', data: () => ({ name: 'Eva', totalWon: 500, games: 7 }) }],
    } as never);

    const top = await TestBed.inject(LeaderboardService).top(10);

    expect(top).toEqual([{ uid: 'u1', name: 'Eva', totalWon: 500, games: 7 }]);
  });
});
