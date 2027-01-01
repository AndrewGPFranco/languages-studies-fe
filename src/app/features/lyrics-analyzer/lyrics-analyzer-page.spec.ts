import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { I18nService } from '../../core/services/i18n.service';
import { LyricsAnalyzerPage } from './lyrics-analyzer-page';

describe('LyricsAnalyzerPage', () => {
  let httpTesting: HttpTestingController;
  let i18n: I18nService;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [LyricsAnalyzerPage],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
    i18n = TestBed.inject(I18nService);
    i18n.setLocale('pt-BR');
  });

  afterEach(() => {
    httpTesting.verify();
  });

  function flushInitialSavedLyrics(songs: string[] = []): void {
    const req = httpTesting.expectOne('/api/v1/lyrics/get-lyrics?pageSize=6&currentPage=0');
    expect(req.request.method).toBe('GET');
    req.flush(songs);
  }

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
    fixture.detectChanges();
    flushInitialSavedLyrics();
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
    fixture.detectChanges();
    flushInitialSavedLyrics(['Butterfly Fly Away']);
    await fixture.whenStable();

    expect(element.textContent).toContain('Butterfly Fly Away');
    expect(element.textContent).toContain('1 estrofe analisada');
    expect(element.textContent).toContain('Butterfly, fly away');
    expect(element.textContent).toContain('Borboleta, voe para longe');
    expect(element.textContent).toContain("Flap T em 'butterfly'.");
  });

  it('should display an error banner when the API is unreachable', async () => {
    const fixture = TestBed.createComponent(LyricsAnalyzerPage);
    fixture.detectChanges();
    flushInitialSavedLyrics();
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

  it('should reflect English translations when locale changes', async () => {
    const fixture = TestBed.createComponent(LyricsAnalyzerPage);
    fixture.detectChanges();
    flushInitialSavedLyrics();
    i18n.setLocale('en');
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toContain('Lyrics Analyzer for Listening');
    expect(element.textContent).toContain('Translated lyrics');
  });

  it('should list translated lyrics from database and load analysis when clicking a song', async () => {
    const fixture = TestBed.createComponent(LyricsAnalyzerPage);
    fixture.detectChanges();
    flushInitialSavedLyrics(['Butterfly Fly Away', 'Yesterday']);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const songButtons = Array.from(
      element.querySelectorAll<HTMLButtonElement>('.song-item-btn'),
    );
    expect(songButtons.map((btn) => btn.textContent?.trim())).toEqual([
      'Butterfly Fly Away',
      'Yesterday',
    ]);

    songButtons[1].click();
    await fixture.whenStable();

    const req = httpTesting.expectOne(
      (request) =>
        request.url === '/api/v1/lyrics' && request.params.get('songName') === 'Yesterday',
    );
    expect(req.request.method).toBe('GET');
    req.flush({
      blocos: [
        {
          original: 'Yesterday, all my troubles seemed so far away',
          traducao: 'Ontem, todos os meus problemas pareciam tão distantes',
          expressao: 'Far away = distante.',
          dica_escuta: 'Conexão em seemed so.',
        },
      ],
    });
    await fixture.whenStable();

    expect(element.textContent).toContain('Yesterday, all my troubles seemed so far away');
    expect(element.textContent).toContain('1 estrofe analisada');
  });

  it('should query existing lyrics by songName and open confirmation modal when found', () => {
    vi.useFakeTimers();
    try {
      const fixture = TestBed.createComponent(LyricsAnalyzerPage);
      fixture.detectChanges();
      flushInitialSavedLyrics();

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
      flushInitialSavedLyrics();

      expect(element.querySelector('.workbench')).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });

  it('should create a memory card with sourceCard LYRICS from a selected excerpt', () => {
    vi.useFakeTimers();
    try {
      const fixture = TestBed.createComponent(LyricsAnalyzerPage);
      fixture.detectChanges();
      flushInitialSavedLyrics();

      const element = fixture.nativeElement as HTMLElement;
      const form = element.querySelector<HTMLFormElement>('form')!;

      fillForm(element, {
        songName: 'Butterfly Fly Away',
        username: 'andrew',
        lyrics: 'Butterfly, fly away',
      });
      fixture.detectChanges();

      form.dispatchEvent(new Event('submit'));
      fixture.detectChanges();

      httpTesting.expectOne('/api/v1/lyrics/analyze').flush({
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
      flushInitialSavedLyrics(['Butterfly Fly Away']);

      const originalParagraph = element.querySelector<HTMLElement>('.lyrics-text.original')!;
      const textNode = originalParagraph.firstChild!;
      const rawText = textNode.textContent ?? '';
      const startOffset = rawText.indexOf('fly away');
      const range = document.createRange();
      range.setStart(textNode, startOffset);
      range.setEnd(textNode, startOffset + 'fly away'.length);

      originalParagraph.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      const selection = window.getSelection()!;
      selection.removeAllRanges();
      selection.addRange(range);
      document.dispatchEvent(new Event('selectionchange'));
      fixture.detectChanges();

      // Should not render selection bar while pointer is still dragging
      expect(element.querySelector('.selection-bar')).toBeNull();

      document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      vi.advanceTimersByTime(250);
      fixture.detectChanges();

      const selectionBar = element.querySelector('.selection-bar');
      expect(selectionBar?.textContent).toContain('fly away');

      const createFromSelectionBtn =
        selectionBar!.querySelector<HTMLButtonElement>('button.btn-primary')!;
      createFromSelectionBtn.click();
      fixture.detectChanges();

      const modal = element.querySelector('[role="dialog"]')!;
      expect(modal).toBeTruthy();

      const translateReq = httpTesting.expectOne(
        (request) =>
          request.url === '/api/v1/lyrics/translate-excerpt' &&
          request.params.get('excertpt') === 'fly away',
      );
      expect(translateReq.request.method).toBe('GET');
      translateReq.flush('voe para longe');
      fixture.detectChanges();

      const originalModalInput = modal.querySelector<HTMLTextAreaElement>('#lyrics-card-original')!;
      const translatedModalInput =
        modal.querySelector<HTMLTextAreaElement>('#lyrics-card-translated')!;
      expect(originalModalInput.value).toBe('fly away');
      expect(translatedModalInput.value).toBe('voe para longe');

      modal.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
      fixture.detectChanges();

      const cardReq = httpTesting.expectOne('/api/v1/memory-card');
      expect(cardReq.request.method).toBe('POST');
      expect(cardReq.request.body).toEqual({
        originalText: 'fly away',
        translatedText: 'voe para longe',
        language: 'ENGLISH',
        sourceCard: 'LYRICS',
        forStudies: true,
        username: 'andrew',
      });
      cardReq.flush('Card de memória salvo.');
      fixture.detectChanges();

      expect(element.querySelector('[role="dialog"]')).toBeNull();
      expect(element.querySelector('.card-created-banner')?.textContent).toContain(
        'Card de memória salvo.',
      );
    } finally {
      vi.useRealTimers();
    }
  });
});
