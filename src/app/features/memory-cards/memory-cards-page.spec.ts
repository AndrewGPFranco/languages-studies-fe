import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { I18nService } from '../../core/services/i18n.service';
import { MemoryCard } from './models/memory-card.model';
import { MemoryCardsPage } from './memory-cards-page';

const SAMPLE_CARD: MemoryCard = {
  id: '11111111-1111-1111-1111-111111111111',
  originalText: 'Break a leg!',
  translatedText: 'Boa sorte!',
  language: 'ENGLISH',
  sourceCard: 'LYRICS',
  forStudies: true,
  amountTests: 4,
  amountCorrect: 3,
  amountErrors: 1,
  createdAt: '2026-12-30T12:00:00Z',
};

describe('MemoryCardsPage', () => {
  let httpTesting: HttpTestingController;
  let i18n: I18nService;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [MemoryCardsPage],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
    i18n = TestBed.inject(I18nService);
    i18n.setLocale('pt-BR');
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should load saved cards on init and display stats and source badge', async () => {
    const fixture = TestBed.createComponent(MemoryCardsPage);
    fixture.detectChanges();

    const getReq = httpTesting.expectOne(
      (req) =>
        req.url === '/api/v1/memory-card/cards' &&
        req.params.get('pageSize') === '10' &&
        req.params.get('currentPage') === '0',
    );
    expect(getReq.request.method).toBe('GET');
    getReq.flush([SAMPLE_CARD]);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('.cards-list .memory-card').length).toBe(1);
    expect(element.textContent).toContain('Break a leg!');
    expect(element.textContent).toContain('Boa sorte!');
    expect(element.textContent).toContain('Letra de música');
    expect(element.textContent).toContain('Testes: 4');
    expect(element.textContent).toContain('Acertos: 3');
    expect(element.textContent).toContain('Erros: 1');
  });

  it('should submit memory card to /api/v1/memory-card and reload cards from page 0', async () => {
    const fixture = TestBed.createComponent(MemoryCardsPage);
    fixture.detectChanges();

    httpTesting.expectOne('/api/v1/memory-card/cards?pageSize=10&currentPage=0').flush([]);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const usernameInput = element.querySelector<HTMLInputElement>('#card-username-input')!;
    const originalInput = element.querySelector<HTMLTextAreaElement>('#card-original-input')!;
    const translatedInput = element.querySelector<HTMLTextAreaElement>('#card-translated-input')!;
    const ptButton = Array.from(element.querySelectorAll<HTMLButtonElement>('.segment-btn')).find(
      (btn) => btn.textContent?.trim() === 'Português',
    )!;
    const form = element.querySelector<HTMLFormElement>('form')!;

    usernameInput.value = 'andrew';
    usernameInput.dispatchEvent(new Event('input'));
    ptButton.click();
    originalInput.value = 'Bom dia';
    originalInput.dispatchEvent(new Event('input'));
    translatedInput.value = 'Good morning';
    translatedInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const postReq = httpTesting.expectOne('/api/v1/memory-card');
    expect(postReq.request.method).toBe('POST');
    expect(postReq.request.body).toEqual({
      originalText: 'Bom dia',
      translatedText: 'Good morning',
      language: 'PORTUGUESE',
      sourceCard: 'MEMORY_CARD_FORM',
      forStudies: true,
      username: 'andrew',
    });
    postReq.flush('Card de memória salvo.');

    const reloadReq = httpTesting.expectOne('/api/v1/memory-card/cards?pageSize=10&currentPage=0');
    expect(reloadReq.request.method).toBe('GET');
    reloadReq.flush([
      {
        ...SAMPLE_CARD,
        id: '22222222-2222-2222-2222-222222222222',
        originalText: 'Bom dia',
        translatedText: 'Good morning',
        language: 'PORTUGUESE',
        sourceCard: 'MEMORY_CARD_FORM',
      },
    ]);
    await fixture.whenStable();

    expect(element.querySelector('.success-banner')?.textContent).toContain(
      'Card de memória salvo.',
    );
    expect(originalInput.value).toBe('');
    expect(translatedInput.value).toBe('');
    expect(element.querySelector('.cards-list')?.textContent).toContain('Bom dia');
  });

  it('should request next page when clicking Próxima on a full page', async () => {
    const fixture = TestBed.createComponent(MemoryCardsPage);
    fixture.detectChanges();

    const fullPage: MemoryCard[] = Array.from({ length: 10 }, (_, index) => ({
      ...SAMPLE_CARD,
      id: `00000000-0000-0000-0000-00000000000${index}`,
      originalText: `Card ${index + 1}`,
    }));

    httpTesting.expectOne('/api/v1/memory-card/cards?pageSize=10&currentPage=0').flush(fullPage);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const nextButton = Array.from(
      element.querySelectorAll<HTMLButtonElement>('.pagination-controls button'),
    ).find((btn) => btn.textContent?.trim() === 'Próxima')!;

    expect(nextButton.disabled).toBe(false);
    nextButton.click();
    await fixture.whenStable();

    const page1Req = httpTesting.expectOne('/api/v1/memory-card/cards?pageSize=10&currentPage=1');
    expect(page1Req.request.method).toBe('GET');
    page1Req.flush([{ ...SAMPLE_CARD, originalText: 'Page 2 Card' }]);
    await fixture.whenStable();

    expect(element.textContent).toContain('Página 2');
    expect(element.textContent).toContain('Page 2 Card');
  });

  it('should display an error banner when loading cards fails', async () => {
    const fixture = TestBed.createComponent(MemoryCardsPage);
    fixture.detectChanges();

    httpTesting
      .expectOne('/api/v1/memory-card/cards?pageSize=10&currentPage=0')
      .flush('Server Error', { status: 500, statusText: 'Server Error' });
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.error-banner')?.textContent).toContain(
      'Não foi possível carregar os cards salvos',
    );
  });
});
