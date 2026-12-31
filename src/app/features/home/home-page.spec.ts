import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { I18nService } from '../../core/services/i18n.service';
import { HomePage } from './home-page';

describe('HomePage', () => {
  let i18n: I18nService;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [HomePage],
      providers: [provideRouter([])],
    }).compileComponents();

    i18n = TestBed.inject(I18nService);
    i18n.setLocale('pt-BR');
  });

  it('should render home intro and link to lyrics analyzer', async () => {
    const fixture = TestBed.createComponent(HomePage);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const cardLink = element.querySelector<HTMLAnchorElement>('a.tool-card');

    expect(element.querySelector('h1')?.textContent).toContain('Estude idiomas na prática');
    expect(cardLink?.getAttribute('href')).toBe('/lyrics');
    expect(cardLink?.textContent).toContain('Análise de Letras');
  });

  it('should reflect English translations when locale changes', async () => {
    const fixture = TestBed.createComponent(HomePage);
    i18n.setLocale('en');
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toContain(
      'Practice languages with real context',
    );
    expect(element.textContent).toContain('Lyrics Analyzer');
  });
});
