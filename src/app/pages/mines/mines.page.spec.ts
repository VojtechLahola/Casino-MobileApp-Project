import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { GamesService } from '../../services/games.service';
import { WalletService } from '../../services/wallet.service';

import { MinesPage } from './mines.page';

describe('MinesPage', () => {
  let page: MinesPage;
  let games: GamesService;
  let wallet: WalletService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MinesPage],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(MinesPage);
    page = fixture.componentInstance;
    games = TestBed.inject(GamesService);
    wallet = TestBed.inject(WalletService);
    vi.spyOn(games, 'placeMines');
    wallet.balance.set(1000);
    wallet.history.set([]);
  });

  it('vytvoří mřížku 5×5 s výchozí sázkou a počtem min', () => {
    expect(page).toBeTruthy();
    expect(page.tiles).toHaveLength(25);
    expect(page.bet).toBe(10);
    expect(page.mineCount).toBe(3);
  });

  it.each([0, 25, 2.5])('odmítne neplatný počet min %s', async (mineCount) => {
    page.mineCount = mineCount;

    await page.start();

    expect(page.error).toBe('Počet min musí být 1–24.');
    expect(page.playing).toBe(false);
    expect(wallet.balance()).toBe(1000);
    expect(games.placeMines).not.toHaveBeenCalled();
  });

  it('odmítne neplatnou sázku a nezačne hru', async () => {
    page.bet = 0;

    await page.start();

    expect(page.error).toBeTruthy();
    expect(page.playing).toBe(false);
    expect(wallet.balance()).toBe(1000);
    expect(games.placeMines).not.toHaveBeenCalled();
  });

  it('zahájí hru, odečte sázku a připraví miny', async () => {
    vi.mocked(games.placeMines).mockReturnValue([1, 3, 5]);
    page.bet = 100;
    page.mineCount = 3;

    await page.start();

    expect(page.error).toBeNull();
    expect(page.playing).toBe(true);
    expect(page.mines).toEqual([1, 3, 5]);
    expect(page.revealed).toEqual([]);
    expect(page.multiplier).toBe(1);
    expect(wallet.balance()).toBe(900);
    expect(games.placeMines).toHaveBeenCalledWith(3);
  });

  it('zvyšuje násobitel po bezpečném políčku a vyplatí výhru při výběru', async () => {
    vi.mocked(games.placeMines).mockReturnValue([1, 3, 5]);
    page.bet = 100;
    await page.start();

    await page.reveal(0);

    expect(page.revealed).toEqual([0]);
    expect(page.multiplier).toBe(1.125);
    expect(page.playing).toBe(true);

    await page.cashOut();

    expect(page.playing).toBe(false);
    expect(page.win).toBe(true);
    expect(page.result).toBe('Výhra 112.5 kreditů (1.125×)!');
    expect(wallet.balance()).toBe(1012.5);
    expect(wallet.history()[0]).toMatchObject({
      game: 'Miny',
      bet: 100,
      multiplier: 1.125,
      payout: 112.5,
      detail: 'Výběr po 1 políčkách',
    });
  });

  it('ukončí hru při trefení miny a zaznamená prohru', async () => {
    vi.mocked(games.placeMines).mockReturnValue([1, 3, 5]);
    page.bet = 100;
    await page.start();
    await page.reveal(0);

    await page.reveal(1);

    expect(page.playing).toBe(false);
    expect(page.win).toBe(false);
    expect(page.result).toBe('Trefil jsi minu – prohra.');
    expect(page.tileText(1)).toBe('X');
    expect(wallet.balance()).toBe(900);
    expect(wallet.history()[0]).toMatchObject({
      game: 'Miny',
      bet: 100,
      multiplier: 0,
      payout: 0,
      detail: 'Mina po 1 políčkách',
    });
  });

  it('nedovolí vybrat výhru před odkrytím bezpečného políčka', async () => {
    vi.mocked(games.placeMines).mockReturnValue([1, 3, 5]);
    await page.start();

    await page.cashOut();

    expect(page.playing).toBe(true);
    expect(wallet.balance()).toBe(990);
    expect(wallet.history()).toEqual([]);
  });
});
