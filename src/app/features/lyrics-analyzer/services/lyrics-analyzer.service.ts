import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { LyricsAnalysisResponse } from '../models/lyrics-analysis.model';

@Service()
export class LyricsAnalyzerService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/api/v1/lyrics/analyze';

  analyze(lyrics: string): Observable<LyricsAnalysisResponse> {
    const headers = new HttpHeaders({
      'Content-Type': 'text/plain; charset=utf-8',
    });

    return this.http.post<LyricsAnalysisResponse>(this.endpoint, lyrics.trim(), { headers });
  }
}
