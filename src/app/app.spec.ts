import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { I18nService } from './core/services/i18n.service';
import { ThemeService } from './core/services/theme.service';

describe('App', () => {
  let i18n: I18nService;
  let theme: ThemeService;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();

    i18n = TestBed.inject(I18nService);
    theme = TestBed.inject(ThemeService);
    i18n.setLocale('pt-BR');
    theme.setTheme('light');
  });

  it('should create the app with navigation links', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const navLinks = Array.from(element.querySelectorAll<HTMLAnchorElement>('.primary-nav a')).map(
      (link) => link.getAttribute('href'),
    );

    expect(fixture.componentInstance).toBeTruthy();
    expect(navLinks).toEqual(['/', '/lyrics', '/memory-cards']);
  });

  it('should switch interface language to English', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const enButton = Array.from(element.querySelectorAll<HTMLButtonElement>('.locale-btn')).find(
      (btn) => btn.textContent?.trim() === 'EN',
    )!;

    enButton.click();
    await fixture.whenStable();

    expect(element.textContent).toContain('Lyrics Analyzer');
    expect(document.documentElement.lang).toBe('en');
  });

  it('should toggle dark mode and update document theme attribute', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const themeButton = element.querySelector<HTMLButtonElement>('.theme-btn')!;

    expect(document.documentElement.dataset['theme']).toBe('light');

    themeButton.click();
    await fixture.whenStable();

    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(theme.isDark()).toBe(true);
  });
});
