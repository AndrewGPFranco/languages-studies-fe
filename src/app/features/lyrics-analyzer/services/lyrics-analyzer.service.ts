import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { catchError, map, Observable, of, throwError } from 'rxjs';
import {
  ExistingSongMatch,
  InputLyricsAnalysisRequest,
  LyricsAnalysisResponse,
} from '../models/lyrics-analysis.model';

@Service()
export class LyricsAnalyzerService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/v1/lyrics';

  analyze(input: InputLyricsAnalysisRequest): Observable<LyricsAnalysisResponse> {
    const payload: InputLyricsAnalysisRequest = {
      songName: input.songName.trim(),
      lyrics: input.lyrics.trim(),
      username: input.username.trim(),
    };

    return this.http.post<LyricsAnalysisResponse>(`${this.baseUrl}/analyze`, payload);
  }

  findBySongName(songName: string): Observable<ExistingSongMatch | null> {
    const trimmed = songName.trim();
    const params = new HttpParams().set('songName', trimmed);

    return this.http.get<LyricsAnalysisResponse>(this.baseUrl, { params }).pipe(
      map((response) => this.parseExistingResponse(trimmed, response)),
      catchError((err: unknown) => {
        if (err instanceof HttpErrorResponse && err.status === 404) {
          return of(null);
        }
        return throwError(() => err);
      }),
    );
  }

  translateExcerpt(excerpt: string): Observable<string> {
    const params = new HttpParams().set('excertpt', excerpt.trim());

    return this.http.get(`${this.baseUrl}/translate-excerpt`, {
      params,
      responseType: 'text',
    });
  }

  getTranslatedLyrics(pageSize: number, currentPage: number): Observable<string[]> {
    const params = new HttpParams()
      .set('pageSize', String(pageSize))
      .set('currentPage', String(currentPage));

    return this.http.get<string[]>(`${this.baseUrl}/get-lyrics`, { params });
  }

  private parseExistingResponse(
    songName: string,
    response: LyricsAnalysisResponse | null | undefined,
  ): ExistingSongMatch | null {
    if (!response || !Array.isArray(response.blocos) || response.blocos.length === 0) {
      return null;
    }

    return {
      songName,
      rawText: response.blocos.map((block) => block.original).join('\n\n'),
      analysis: response,
    };
  }
}
