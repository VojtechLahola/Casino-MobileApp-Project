import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { GamesService } from '../../services/games.service';
import { WalletService } from '../../services/wallet.service';

import { WheelPage } from './wheel.page';

describe('WheelPage', () => {
  let page: WheelPage;
  let games: GamesService;
  let wallet: WalletService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WheelPage],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(WheelPage);
    page = fixture.componentInstance;
    games = TestBed.inject(GamesService);
    wallet = TestBed.inject(WalletService);
  });

  it('vytvoří komponentu s výchozí sázkou', () => {
    expect(page).toBeTruthy();
    expect(page.bet).toBe(10);
    expect(page.selectedIndex).toBeNull();
  });

  it('odmítne neplatnou sázku a neodečte kredity', async () => {
    const initialBalance = wallet.balance();
    page.bet = -5;

    await page.spin();

    expect(page.error).toBeTruthy();
    expect(wallet.balance()).toBe(initialBalance);
  });

  it('vybere políčko s násobitelem a vyplatí výhru', async () => {
    const initialBalance = wallet.balance();
    page.bet = 100;
    // wheelSegments[8] === 3
    vi.spyOn(games, 'spinWheel').mockReturnValue(8);

    await page.spin();

    expect(page.error).toBeNull();
    expect(page.selectedIndex).toBe(8);
    expect(page.win).toBe(true);
    expect(page.result).toContain('3×');
    expect(wallet.balance()).toBe(initialBalance - 100 + 300);
  });

  it('vyhodnotí prohru při zastavení na 0×', async () => {
    const initialBalance = wallet.balance();
    page.bet = 50;
    // wheelSegments[0] === 0
    vi.spyOn(games, 'spinWheel').mockReturnValue(0);

    await page.spin();

    expect(page.error).toBeNull();
    expect(page.selectedIndex).toBe(0);
    expect(page.win).toBe(false);
    expect(page.result).toContain('0×');
    expect(wallet.balance()).toBe(initialBalance - 50);
  });
});
