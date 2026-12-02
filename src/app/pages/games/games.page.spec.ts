import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { WalletService } from '../../services/wallet.service';

import { GamesPage } from './games.page';

describe('GamesPage', () => {
  it('renders the available games, current balance, and virtual-credit notice', async () => {
    await TestBed.configureTestingModule({
      imports: [GamesPage],
      providers: [provideRouter([])],
    }).compileComponents();

    const wallet = TestBed.inject(WalletService);
    wallet.balance.set(375);
    const fixture = TestBed.createComponent(GamesPage);
    fixture.detectChanges();

    const content = fixture.nativeElement.textContent as string;
    expect(content).toContain('Zůstatek');
    expect(content).toContain('375 kreditů');
    expect(content).toContain('Coin Flip');
    expect(content).toContain('Kolo štěstí');
    expect(content).toContain('Kostky');
    expect(content).toContain('Miny');
    expect(content).toContain('Hraje se pouze o virtuální kredity.');
  });
});
