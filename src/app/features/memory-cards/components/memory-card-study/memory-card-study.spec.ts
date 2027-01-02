import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { I18nService } from '../../../../core/services/i18n.service';
import { MemoryCard } from '../../models/memory-card.model';
import { MemoryCardStudy } from './memory-card-study';

const ROUND_CARDS: MemoryCard[] = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    originalText: 'Break a leg!',
    translatedText: 'Boa sorte!',
    language: 'ENGLISH',
    sourceCard: 'MEMORY_CARD_FORM',
    forStudies: true,
    amountTests: 2,
    amountCorrect: 1,
    amountErrors: 1,
    createdAt: '2026-12-30T10:00:00Z',
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    originalText: 'Piece of cake',
    translatedText: 'Moleza',
    language: 'ENGLISH',
    sourceCard: 'LYRICS',
    forStudies: true,
    amountTests: 1,
    amountCorrect: 1,
    amountErrors: 0,
    createdAt: '2026-12-30T11:00:00Z',
  },
];

describe('MemoryCardStudy', () => {
  let httpTesting: HttpTestingController;
  let i18n: I18nService;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [MemoryCardStudy],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
    i18n = TestBed.inject(I18nService);
    i18n.setLocale('pt-BR');
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should store answers in memory during the round and PUT them in batch at the end', async () => {
    const fixture = TestBed.createComponent(MemoryCardStudy);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const qty5Button = Array.from(element.querySelectorAll<HTMLButtonElement>('.qty-btn')).find(
      (btn) => btn.textContent?.includes('5'),
    )!;
    qty5Button.click();
    await fixture.whenStable();

    element.querySelector<HTMLButtonElement>('.start-btn')!.click();
    await fixture.whenStable();

    const roundReq = httpTesting.expectOne('/api/v1/memory-card/cards-tests?pageSize=5');
    expect(roundReq.request.method).toBe('GET');
    roundReq.flush(ROUND_CARDS);
    await fixture.whenStable();

    // Card 1: front visible, back hidden until revealed
    expect(element.textContent).toContain('Break a leg!');
    expect(element.textContent).not.toContain('Boa sorte!');

    element.querySelector<HTMLButtonElement>('.reveal-btn')!.click();
    await fixture.whenStable();
    expect(element.textContent).toContain('Boa sorte!');

    // Mark Card 1 as wrong (saved only in memory, no HTTP call yet)
    element.querySelector<HTMLButtonElement>('.answer-wrong')!.click();
    await fixture.whenStable();
    httpTesting.expectNone('/api/v1/memory-card/cards-tests-answers');

    // Card 2 appears immediately
    expect(element.textContent).toContain('Piece of cake');
    expect(element.textContent).not.toContain('Moleza');

    element.querySelector<HTMLButtonElement>('.reveal-btn')!.click();
    await fixture.whenStable();

    // Uncheck "Manter este card para estudos" on Card 2
    const keepCheckbox = element.querySelector<HTMLInputElement>('#study-keep-for-studies')!;
    expect(keepCheckbox.checked).toBe(true);
    keepCheckbox.checked = false;
    keepCheckbox.dispatchEvent(new Event('change'));
    await fixture.whenStable();

    // Mark Card 2 as correct -> triggers single batch PUT at the end of the round
    element.querySelector<HTMLButtonElement>('.answer-correct')!.click();
    await fixture.whenStable();

    const batchReq = httpTesting.expectOne('/api/v1/memory-card/cards-tests-answers');
    expect(batchReq.request.method).toBe('PUT');
    expect(batchReq.request.body).toEqual([
      {
        idMemoryCard: '11111111-1111-1111-1111-111111111111',
        isCorrect: false,
        keepsForStudies: true,
      },
      {
        idMemoryCard: '22222222-2222-2222-2222-222222222222',
        isCorrect: true,
        keepsForStudies: false,
      },
    ]);
    batchReq.flush('Respostas registradas com sucesso.');
    await fixture.whenStable();

    // Summary screen with saved banner and missed cards
    expect(element.textContent).toContain('Resumo da sua revisão');
    expect(element.querySelector('.success-banner')?.textContent).toContain(
      'Respostas registradas com sucesso.',
    );
    expect(element.textContent).toContain('50%');
    expect(element.querySelector('.missed-list')?.textContent).toContain('Break a leg!');
  });

  it('should show empty state when API returns no cards for the study round', async () => {
    const fixture = TestBed.createComponent(MemoryCardStudy);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    element.querySelector<HTMLButtonElement>('.start-btn')!.click();
    await fixture.whenStable();

    httpTesting.expectOne('/api/v1/memory-card/cards-tests?pageSize=10').flush([]);
    await fixture.whenStable();

    expect(element.textContent).toContain('Nenhum card disponível para estudo');
  });
});
