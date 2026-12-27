import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { I18nService } from '../../core/services/i18n.service';
import { ThemeService } from '../../core/services/theme.service';
import { LyricsAnalyzerPage } from './lyrics-analyzer-page';

describe('LyricsAnalyzerPage', () => {
  let httpTesting: HttpTestingController;
  let i18n: I18nService;
  let theme: ThemeService;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [LyricsAnalyzerPage],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
    i18n = TestBed.inject(I18nService);
    theme = TestBed.inject(ThemeService);
    i18n.setLocale('pt-BR');
    theme.setTheme('light');
  });

  afterEach(() => {
    httpTesting.verify();
  });

  function fillForm(
    element: HTMLElement,
    values: { songName: string; username: string; lyrics: string },
  ): void {
    const songInput = element.querySelector<HTMLInputElement>('#song-name-input')!;
    const userInput = element.querySelector<HTMLInputElement>('#username-input')!;
    const textarea = element.querySelector<HTMLTextAreaElement>('#lyrics-input')!;

    songInput.value = values.songName;
    songInput.dispatchEvent(new Event('input'));

    userInput.value = values.username;
    userInput.dispatchEvent(new Event('input'));

    textarea.value = values.lyrics;
    textarea.dispatchEvent(new Event('input'));
  }

  it('should analyze lyrics with new DTO contract and render returned stanza cards', async () => {
    const fixture = TestBed.createComponent(LyricsAnalyzerPage);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const form = element.querySelector<HTMLFormElement>('form')!;

    fillForm(element, {
      songName: 'Butterfly Fly Away',
      username: 'andrew',
      lyrics: 'Butterfly, fly away',
    });
    await fixture.whenStable();

    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const req = httpTesting.expectOne('/api/v1/lyrics/analyze');
    expect(req.request.body).toEqual({
      songName: 'Butterfly Fly Away',
      lyrics: 'Butterfly, fly away',
      username: 'andrew',
    });
    req.flush({
      blocos: [
        {
          original: 'Butterfly, fly away',
          traducao: 'Borboleta, voe para longe',
          expressao: "'Fly away' significa voar para longe.",
          dica_escuta: "Flap T em 'butterfly'.",
        },
      ],
    });
    await fixture.whenStable();

    expect(element.textContent).toContain('Butterfly Fly Away');
    expect(element.textContent).toContain('1 estrofe analisada');
    expect(element.textContent).toContain('Butterfly, fly away');
    expect(element.textContent).toContain('Borboleta, voe para longe');
    expect(element.textContent).toContain("Flap T em 'butterfly'.");
  });

  it('should display an error banner when the API is unreachable', async () => {
    const fixture = TestBed.createComponent(LyricsAnalyzerPage);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const form = element.querySelector<HTMLFormElement>('form')!;

    fillForm(element, {
      songName: 'Test Song',
      username: 'andrew',
      lyrics: 'Hello world',
    });
    await fixture.whenStable();

    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const req = httpTesting.expectOne('/api/v1/lyrics/analyze');
    req.error(new ProgressEvent('error'));
    await fixture.whenStable();

    const alert = element.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Não foi possível conectar à API');
  });

  it('should switch interface language to English', async () => {
    const fixture = TestBed.createComponent(LyricsAnalyzerPage);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const enButton = Array.from(element.querySelectorAll<HTMLButtonElement>('.locale-btn')).find(
      (btn) => btn.textContent?.trim() === 'EN',
    )!;

    enButton.click();
    await fixture.whenStable();

    expect(element.querySelector('h1')?.textContent).toContain('Lyrics Analyzer for Listening');
    expect(document.documentElement.lang).toBe('en');
  });

  it('should toggle dark mode and update document theme attribute', async () => {
    const fixture = TestBed.createComponent(LyricsAnalyzerPage);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const themeButton = element.querySelector<HTMLButtonElement>('.theme-btn')!;

    expect(document.documentElement.dataset['theme']).toBe('light');

    themeButton.click();
    await fixture.whenStable();

    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(theme.isDark()).toBe(true);
  });

  it('should query existing lyrics by songName and open confirmation modal when found', () => {
    vi.useFakeTimers();
    try {
      const fixture = TestBed.createComponent(LyricsAnalyzerPage);
      fixture.detectChanges();

      const element = fixture.nativeElement as HTMLElement;
      const songInput = element.querySelector<HTMLInputElement>('#song-name-input')!;

      songInput.value = 'Butterfly Fly Away';
      songInput.dispatchEvent(new Event('input'));

      vi.advanceTimersByTime(450);

      const req = httpTesting.expectOne(
        (request) =>
          request.url === '/api/v1/lyrics' &&
          request.params.get('songName') === 'Butterfly Fly Away',
      );
      expect(req.request.method).toBe('GET');
      req.flush({
        blocos: [
          {
            original: 'Butterfly, fly away',
            traducao: 'Borboleta, voe para longe',
            expressao: 'Fly away',
            dica_escuta: 'Flap T',
          },
        ],
      });
      fixture.detectChanges();

      const dialog = element.querySelector('[role="dialog"]');
      expect(dialog).toBeTruthy();
      expect(dialog?.textContent).toContain('Butterfly Fly Away');

      const confirmButton = dialog!.querySelector<HTMLButtonElement>('.btn-primary')!;
      confirmButton.click();
      fixture.detectChanges();

      expect(element.querySelector('[role="dialog"]')).toBeNull();
      expect(element.querySelector('#username-input')).toBeNull();
      expect(element.textContent).toContain('1 estrofe analisada');
      expect(element.textContent).toContain('Borboleta, voe para longe');

      const expandButton = Array.from(
        element.querySelectorAll<HTMLButtonElement>('.reader-actions button'),
      ).find((btn) => btn.textContent?.includes('Maximizar leitura'))!;
      expandButton.click();
      fixture.detectChanges();

      expect(element.querySelector('.workbench')).toBeNull();
      expect(element.querySelector('.workspace')?.classList.contains('reader-expanded')).toBe(true);

      const restoreButton = Array.from(
        element.querySelectorAll<HTMLButtonElement>('.reader-actions button'),
      ).find((btn) => btn.textContent?.includes('Escolher outra música'))!;
      restoreButton.click();
      fixture.detectChanges();

      expect(element.querySelector('.workbench')).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });
});
