import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { GamesService } from '../../services/games.service';
import { WalletService } from '../../services/wallet.service';

import { DicePage } from './dice.page';

describe('DicePage', () => {
  let page: DicePage;
  let games: GamesService;
  let wallet: WalletService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DicePage],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(DicePage);
    page = fixture.componentInstance;
    games = TestBed.inject(GamesService);
    wallet = TestBed.inject(WalletService);
    wallet.balance.set(1000);
    wallet.history.set([]);
  });

  it('vytvoří komponentu s výchozí sázkou, cílem a směrem', () => {
    expect(page).toBeTruthy();
    expect(page.bet).toBe(10);
    expect(page.target).toBe(50);
    expect(page.direction).toBe('under');
  });

  it('odmítne neplatnou sázku a neodečte kredity', async () => {
    page.bet = 0;

    await page.roll();

    expect(page.error).toBeTruthy();
    expect(wallet.balance()).toBe(1000);
    expect(wallet.history()).toEqual([]);
  });

  it('vyplatí výhru při hodu pod cílem', async () => {
    page.bet = 100;
    page.target = 50;
    vi.spyOn(games, 'rollDice').mockReturnValue(49);

    await page.roll();

    expect(page.error).toBeNull();
    expect(page.win).toBe(true);
    expect(page.result).toContain('Výhra 202.04 kreditů!');
    expect(wallet.balance()).toBe(1102.04);
    expect(wallet.history()[0]).toMatchObject({
      game: 'Kostky',
      bet: 100,
      multiplier: 2.0204,
      payout: 202.04,
      detail: 'Padlo 49 (< 50)',
    });
  });

  it('vyplatí výhru při hodu nad cílem', async () => {
    page.bet = 100;
    page.direction = 'over';
    vi.spyOn(games, 'rollDice').mockReturnValue(51);

    await page.roll();

    expect(page.error).toBeNull();
    expect(page.win).toBe(true);
    expect(page.result).toContain('Výhra 198 kreditů!');
    expect(wallet.balance()).toBe(1098);
    expect(wallet.history()[0]).toMatchObject({
      game: 'Kostky',
      bet: 100,
      multiplier: 1.98,
      payout: 198,
      detail: 'Padlo 51 (> 50)',
    });
  });

  it.each([
    { direction: 'under' as const, detail: 'Padlo 50 (< 50)' },
    { direction: 'over' as const, detail: 'Padlo 50 (> 50)' },
  ])('považuje přesný cíl za prohru při směru $direction', async ({ direction, detail }) => {
    page.bet = 100;
    page.direction = direction;
    vi.spyOn(games, 'rollDice').mockReturnValue(50);

    await page.roll();

    expect(page.win).toBe(false);
    expect(page.result).toContain('Prohra.');
    expect(wallet.balance()).toBe(900);
    expect(wallet.history()[0]).toMatchObject({
      game: 'Kostky',
      bet: 100,
      multiplier: 0,
      payout: 0,
      detail,
    });
  });
});
