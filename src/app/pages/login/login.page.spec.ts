import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { LoginPage } from './login.page';

describe('LoginPage', () => {
  let page: LoginPage;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [provideRouter([])],
    }).compileComponents();

    page = TestBed.createComponent(LoginPage).componentInstance;
  });

  it('začíná v režimu přihlášení', () => {
    expect(page.mode).toBe('login');
    expect(page.error()).toBeNull();
  });

  it('odmítne neplatný e-mail', async () => {
    page.email = 'neni-email';
    page.password = 'tajneheslo';

    await page.submit();

    expect(page.error()).toBe('Zadej platný e-mail.');
  });

  it('obnovení hesla vyžaduje platný e-mail', async () => {
    page.email = 'neni-email';

    await page.resetPassword();

    expect(page.error()).toBe('Zadej platný e-mail.');
  });

  it('odmítne příliš krátké heslo', async () => {
    page.email = 'hrac@example.com';
    page.password = '123';

    await page.submit();

    expect(page.error()).toBe('Heslo musí mít alespoň 6 znaků.');
  });

  it('při registraci vyžaduje shodná hesla', async () => {
    page.mode = 'register';
    page.email = 'hrac@example.com';
    page.password = 'tajneheslo';
    page.passwordConfirm = 'jineheslo';

    await page.submit();

    expect(page.error()).toBe('Hesla se neshodují.');
  });
});
