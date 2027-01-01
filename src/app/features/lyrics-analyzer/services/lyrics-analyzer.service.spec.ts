import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ExistingSongMatch, LyricsAnalysisResponse } from '../models/lyrics-analysis.model';
import { LyricsAnalyzerService } from './lyrics-analyzer.service';

describe('LyricsAnalyzerService', () => {
  let service: LyricsAnalyzerService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(LyricsAnalyzerService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should POST trimmed InputLyricsAnalysisRequest JSON to /api/v1/lyrics/analyze', () => {
    const mockResponse: LyricsAnalysisResponse = {
      blocos: [
        {
          original: 'Butterfly, fly away',
          traducao: 'Borboleta, voe para longe',
          expressao: 'Fly away significa voar para longe.',
          dica_escuta: 'Flap T em butterfly.',
        },
      ],
    };

    let result: LyricsAnalysisResponse | undefined;
    service
      .analyze({
        songName: '  Butterfly Fly Away  ',
        lyrics: '  Butterfly, fly away  ',
        username: '  andrew  ',
      })
      .subscribe((res) => {
        result = res;
      });

    const req = httpTesting.expectOne('/api/v1/lyrics/analyze');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      songName: 'Butterfly Fly Away',
      lyrics: 'Butterfly, fly away',
      username: 'andrew',
    });
    req.flush(mockResponse);

    expect(result).toEqual(mockResponse);
  });

  it('should GET /api/v1/lyrics?songName=... and map JSON analysis response', () => {
    const mockAnalysis: LyricsAnalysisResponse = {
      blocos: [
        {
          original: 'Butterfly, fly away',
          traducao: 'Borboleta, voe para longe',
          expressao: 'Fly away',
          dica_escuta: 'Flap T',
        },
      ],
    };

    let result: ExistingSongMatch | null | undefined;
    service.findBySongName('AC/DC - Back in Black').subscribe((res) => {
      result = res;
    });

    const req = httpTesting.expectOne(
      (request) =>
        request.url === '/api/v1/lyrics' &&
        request.params.get('songName') === 'AC/DC - Back in Black',
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockAnalysis);

    expect(result).toEqual({
      songName: 'AC/DC - Back in Black',
      rawText: 'Butterfly, fly away',
      analysis: mockAnalysis,
    });
  });

  it('should return null when GET /api/v1/lyrics returns 404 Not Found', () => {
    let result: ExistingSongMatch | null | undefined;
    service.findBySongName('Unknown Song').subscribe((res) => {
      result = res;
    });

    const req = httpTesting.expectOne(
      (request) =>
        request.url === '/api/v1/lyrics' && request.params.get('songName') === 'Unknown Song',
    );
    req.flush(null, { status: 404, statusText: 'Not Found' });

    expect(result).toBeNull();
  });

  it('should GET /api/v1/lyrics/translate-excerpt with trimmed excertpt param', () => {
    let result: string | undefined;
    service.translateExcerpt('  fly away  ').subscribe((res) => {
      result = res;
    });

    const req = httpTesting.expectOne(
      (request) =>
        request.url === '/api/v1/lyrics/translate-excerpt' &&
        request.params.get('excertpt') === 'fly away',
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.responseType).toBe('text');
    req.flush('voe para longe');

    expect(result).toBe('voe para longe');
  });

  it('should GET /api/v1/lyrics/get-lyrics with pageSize and currentPage params', () => {
    let result: string[] | undefined;
    service.getTranslatedLyrics(6, 0).subscribe((songs) => {
      result = songs;
    });

    const req = httpTesting.expectOne(
      (request) =>
        request.url === '/api/v1/lyrics/get-lyrics' &&
        request.params.get('pageSize') === '6' &&
        request.params.get('currentPage') === '0',
    );
    expect(req.request.method).toBe('GET');
    req.flush(['Butterfly Fly Away', 'Yesterday']);

    expect(result).toEqual(['Butterfly Fly Away', 'Yesterday']);
  });
});
