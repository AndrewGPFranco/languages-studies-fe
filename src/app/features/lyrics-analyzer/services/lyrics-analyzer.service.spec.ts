import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LyricsAnalysisResponse } from '../models/lyrics-analysis.model';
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
        lyrics: { content: '  Butterfly, fly away  ' },
        username: '  andrew  ',
      })
      .subscribe((res) => {
        result = res;
      });

    const req = httpTesting.expectOne('/api/v1/lyrics/analyze');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      songName: 'Butterfly Fly Away',
      lyrics: { content: 'Butterfly, fly away' },
      username: 'andrew',
    });
    req.flush(mockResponse);

    expect(result).toEqual(mockResponse);
  });
});
