import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AlertController, type AlertOptions } from '@ionic/angular';

import { WalletService } from '../../services/wallet.service';

import { HistoryPage } from './history.page';

describe('HistoryPage', () => {
  let page: HistoryPage;
  let wallet: WalletService;
  let alertOptions: AlertOptions | undefined;
  let presentAlert: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    alertOptions = undefined;
    presentAlert = vi.fn();

    await TestBed.configureTestingModule({
      imports: [HistoryPage],
      providers: [
        provideRouter([]),
        {
          provide: AlertController,
          useValue: {
            create: vi.fn(async (options: AlertOptions) => {
              alertOptions = options;
              return { present: presentAlert };
            }),
          },
        },
      ],
    }).compileComponents();

    page = TestBed.createComponent(HistoryPage).componentInstance;
    wallet = TestBed.inject(WalletService);
    vi.spyOn(wallet, 'clearHistory').mockResolvedValue();
  });

  it('součtem výher a sázek vypočítá celkový zisk nebo ztrátu', () => {
    wallet.history.set([
      {
        game: 'Kostky',
        bet: 100,
        multiplier: 2,
        payout: 200,
        detail: 'Výhra',
        date: '2026-01-01T00:00:00.000Z',
      },
      {
        game: 'Miny',
        bet: 50,
        multiplier: 0,
        payout: 0,
        detail: 'Prohra',
        date: '2026-01-02T00:00:00.000Z',
      },
    ]);

    expect(page.totalProfit()).toBe(50);

    wallet.history.set([{ ...wallet.history()[1], bet: 75 }]);

    expect(page.totalProfit()).toBe(-75);
  });

  it('při mazání zobrazí potvrzení a smaže historii až po potvrzení', async () => {
    await page.clear();

    expect(presentAlert).toHaveBeenCalledOnce();
    expect(wallet.clearHistory).not.toHaveBeenCalled();

    const deleteButton = alertOptions?.buttons?.find(
      (button) => typeof button !== 'string' && button.text === 'Smazat',
    );
    expect(deleteButton).toBeTruthy();
    if (typeof deleteButton === 'string' || !deleteButton?.handler) {
      throw new Error('Tlačítko pro smazání historie nemá potvrzovací akci.');
    }

    await deleteButton.handler(undefined);

    expect(wallet.clearHistory).toHaveBeenCalledOnce();
  });
});
