import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import {
  InputLyricsAnalysisRequest,
  LyricsAnalysisResponse,
} from '../models/lyrics-analysis.model';

@Service()
export class LyricsAnalyzerService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/api/v1/lyrics/analyze';

  analyze(input: InputLyricsAnalysisRequest): Observable<LyricsAnalysisResponse> {
    const payload: InputLyricsAnalysisRequest = {
      songName: input.songName.trim(),
      lyrics: {
        content: input.lyrics.content.trim(),
      },
      username: input.username.trim(),
    };

    return this.http.post<LyricsAnalysisResponse>(this.endpoint, payload);
  }
}
