import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MemoryCard } from '../models/memory-card.model';
import { MemoryCardService } from './memory-card.service';

describe('MemoryCardService', () => {
  let service: MemoryCardService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(MemoryCardService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should POST trimmed CreateMemoryCardRequest JSON to /api/v1/memory-card and return text', () => {
    let result: string | undefined;

    service
      .create({
        originalText: '  Break a leg!  ',
        translatedText: '  Boa sorte!  ',
        language: 'ENGLISH',
        sourceCard: 'MEMORY_CARD_FORM',
        forStudies: true,
      })
      .subscribe((res) => {
        result = res;
      });

    const req = httpTesting.expectOne('/api/v1/memory-card');
    expect(req.request.method).toBe('POST');
    expect(req.request.responseType).toBe('text');
    expect(req.request.body).toEqual({
      originalText: 'Break a leg!',
      translatedText: 'Boa sorte!',
      language: 'ENGLISH',
      sourceCard: 'MEMORY_CARD_FORM',
      forStudies: true,
    });

    req.flush('Card de memória salvo.');
    expect(result).toBe('Card de memória salvo.');
  });

  it('should GET /api/v1/memory-card/cards with pageSize and currentPage params', () => {
    const mockCards: MemoryCard[] = [
      {
        id: '11111111-1111-1111-1111-111111111111',
        originalText: 'Break a leg!',
        translatedText: 'Boa sorte!',
        language: 'ENGLISH',
        sourceCard: 'MEMORY_CARD_FORM',
        forStudies: true,
        amountTests: 3,
        amountCorrect: 2,
        amountErrors: 1,
        createdAt: '2026-12-30T10:00:00Z',
      },
    ];

    let result: MemoryCard[] | undefined;
    service.getCards(10, 0).subscribe((cards) => {
      result = cards;
    });

    const req = httpTesting.expectOne(
      (request) =>
        request.url === '/api/v1/memory-card/cards' &&
        request.params.get('pageSize') === '10' &&
        request.params.get('currentPage') === '0',
    );
    expect(req.request.method).toBe('GET');

    req.flush(mockCards);
    expect(result).toEqual(mockCards);
  });

  it('should GET /api/v1/memory-card/cards-tests with pageSize param', () => {
    const mockCards: MemoryCard[] = [
      {
        id: '11111111-1111-1111-1111-111111111111',
        originalText: 'Break a leg!',
        translatedText: 'Boa sorte!',
        language: 'ENGLISH',
        sourceCard: 'MEMORY_CARD_FORM',
        forStudies: true,
        amountTests: 0,
        amountCorrect: 0,
        amountErrors: 0,
        createdAt: '2026-12-30T10:00:00Z',
      },
    ];

    let result: MemoryCard[] | undefined;
    service.getStudyRound(15).subscribe((cards) => {
      result = cards;
    });

    const req = httpTesting.expectOne(
      (request) =>
        request.url === '/api/v1/memory-card/cards-tests' &&
        request.params.get('pageSize') === '15',
    );
    expect(req.request.method).toBe('GET');

    req.flush(mockCards);
    expect(result).toEqual(mockCards);
  });

  it('should PUT batch answers to /api/v1/memory-card/cards-tests-answers', () => {
    let result: string | undefined;
    const answers = [
      {
        idMemoryCard: '11111111-1111-1111-1111-111111111111',
        isCorrect: true,
        keepsForStudies: false,
      },
      {
        idMemoryCard: '22222222-2222-2222-2222-222222222222',
        isCorrect: false,
        keepsForStudies: true,
      },
    ];

    service.submitAnswers(answers).subscribe((res) => {
      result = res;
    });

    const req = httpTesting.expectOne('/api/v1/memory-card/cards-tests-answers');
    expect(req.request.method).toBe('PUT');
    expect(req.request.responseType).toBe('text');
    expect(req.request.body).toEqual(answers);

    req.flush('Respostas salvas.');
    expect(result).toBe('Respostas salvas.');
  });
});
