import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { GamesService } from '../../services/games.service';
import { WalletService } from '../../services/wallet.service';

import { CoinFlipPage } from './coin-flip.page';

describe('CoinFlipPage', () => {
  let page: CoinFlipPage;
  let games: GamesService;
  let wallet: WalletService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CoinFlipPage],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(CoinFlipPage);
    page = fixture.componentInstance;
    games = TestBed.inject(GamesService);
    wallet = TestBed.inject(WalletService);
  });

  it('vytvoří komponentu s výchozí sázkou a volbou', () => {
    expect(page).toBeTruthy();
    expect(page.bet).toBe(10);
    expect(page.choice).toBe('Panna');
  });

  it('odmítne neplatnou sázku a neodečte kredity', async () => {
    const initialBalance = wallet.balance();
    page.bet = 0;

    await page.play();

    expect(page.error).toBeTruthy();
    expect(wallet.balance()).toBe(initialBalance);
  });

  it('vyhodnotí výhru při shodě volby a připíše násobek', async () => {
    const initialBalance = wallet.balance();
    page.bet = 100;
    page.choice = 'Panna';
    vi.spyOn(games, 'flipCoin').mockReturnValue('Panna');

    await page.play();

    expect(page.error).toBeNull();
    expect(page.win).toBe(true);
    expect(page.result).toContain('Výhra');
    expect(wallet.balance()).toBe(initialBalance - 100 + 195);
  });

  it('vyhodnotí prohru při neshodě volby', async () => {
    const initialBalance = wallet.balance();
    page.bet = 50;
    page.choice = 'Panna';
    vi.spyOn(games, 'flipCoin').mockReturnValue('Orel');

    await page.play();

    expect(page.error).toBeNull();
    expect(page.win).toBe(false);
    expect(page.result).toContain('Prohra');
    expect(wallet.balance()).toBe(initialBalance - 50);
  });
});
