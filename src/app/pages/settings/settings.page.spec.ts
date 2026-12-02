import { TestBed } from '@angular/core/testing';

import { SettingsPage } from './settings.page';

describe('SettingsPage', () => {
  async function create() {
    await TestBed.configureTestingModule({ imports: [SettingsPage] }).compileComponents();
    const fixture = TestBed.createComponent(SettingsPage);
    fixture.detectChanges();
    return fixture;
  }

  it('starts on the UI tab with the theme choices', async () => {
    const fixture = await create();
    const text = fixture.nativeElement.textContent as string;

    expect(text).toContain('Systém');
    expect(text).toContain('Světlý');
    expect(text).toContain('Tmavý');
    expect(text).not.toContain('Vyfotit');
  });

  it('shows the photo controls on the Account tab', async () => {
    const fixture = await create();

    fixture.componentInstance.setSection('account');
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Vyfotit');
    expect(text).toContain('Z galerie');
  });

  it('opens the Account tab from the section parameter', async () => {
    const fixture = await create();

    fixture.componentInstance.sectionParam = 'account';

    expect(fixture.componentInstance.section()).toBe('account');
  });
});
