import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LyricsAnalyzerPage } from './lyrics-analyzer-page';

describe('LyricsAnalyzerPage', () => {
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LyricsAnalyzerPage],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should analyze lyrics and render returned stanza cards', async () => {
    const fixture = TestBed.createComponent(LyricsAnalyzerPage);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const textarea = element.querySelector<HTMLTextAreaElement>('#lyrics-input')!;
    const form = element.querySelector<HTMLFormElement>('form')!;

    textarea.value = 'Butterfly, fly away';
    textarea.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const req = httpTesting.expectOne('/api/v1/lyrics/analyze');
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

    expect(element.textContent).toContain('1 estrofe analisada');
    expect(element.textContent).toContain('Butterfly, fly away');
    expect(element.textContent).toContain('Borboleta, voe para longe');
    expect(element.textContent).toContain("Flap T em 'butterfly'.");
  });

  it('should display an error banner when the API is unreachable', async () => {
    const fixture = TestBed.createComponent(LyricsAnalyzerPage);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const textarea = element.querySelector<HTMLTextAreaElement>('#lyrics-input')!;
    const form = element.querySelector<HTMLFormElement>('form')!;

    textarea.value = 'Hello world';
    textarea.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const req = httpTesting.expectOne('/api/v1/lyrics/analyze');
    req.error(new ProgressEvent('error'));
    await fixture.whenStable();

    const alert = element.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Não foi possível conectar à API');
  });
});
