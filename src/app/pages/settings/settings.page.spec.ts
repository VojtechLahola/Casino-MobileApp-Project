import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { SettingsAccountPage } from './settings-account.page';
import { SettingsPage } from './settings.page';

describe('SettingsPage', () => {
  it('lists the working sections and the upcoming ones', async () => {
    await TestBed.configureTestingModule({
      imports: [SettingsPage],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Vzhled');
    expect(text).toContain('Účet');
    expect(text).toContain('Čeština');
    expect(text).toContain('English');
    expect(text).toContain('Oznámení');
    expect(text).toContain('Brzy');
  });
});

describe('SettingsAccountPage', () => {
  async function create() {
    await TestBed.configureTestingModule({
      imports: [SettingsAccountPage],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(SettingsAccountPage);
    fixture.detectChanges();
    return fixture.componentInstance;
  }

  it('rejects a name shorter than 2 characters', async () => {
    const page = await create();
    page.name = 'A';

    await page.saveName();

    expect(page.message()).toBe('Jméno musí mít alespoň 2 znaky.');
  });

  it('rejects a non-positive daily limit', async () => {
    const page = await create();
    page.limit = 0;

    await page.saveLimit();

    expect(page.message()).toBe('Zadej kladnou částku.');
  });
});
