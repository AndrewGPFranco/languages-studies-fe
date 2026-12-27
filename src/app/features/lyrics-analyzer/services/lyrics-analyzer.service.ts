import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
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
      lyrics: {
        content: input.lyrics.content.trim(),
      },
      username: input.username.trim(),
    };

    return this.http.post<LyricsAnalysisResponse>(`${this.baseUrl}/analyze`, payload);
  }

  findBySongName(songName: string): Observable<ExistingSongMatch | null> {
    const trimmed = songName.trim();
    return this.http
      .get<string | LyricsAnalysisResponse | null>(
        `${this.baseUrl}/${encodeURIComponent(trimmed)}`,
      )
      .pipe(map((response) => this.parseExistingResponse(trimmed, response)));
  }

  private parseExistingResponse(
    songName: string,
    response: string | LyricsAnalysisResponse | null | undefined,
  ): ExistingSongMatch | null {
    if (!response) {
      return null;
    }

    if (typeof response === 'object' && Array.isArray(response.blocos) && response.blocos.length > 0) {
      return {
        songName,
        rawText: response.blocos.map((block) => block.original).join('\n\n'),
        analysis: response,
      };
    }

    if (typeof response === 'string') {
      const text = response.trim();
      if (!text) {
        return null;
      }

      const parsed = this.tryParseAnalysis(text);
      if (parsed) {
        return {
          songName,
          rawText: parsed.blocos.map((block) => block.original).join('\n\n'),
          analysis: parsed,
        };
      }

      return {
        songName,
        rawText: text,
        analysis: null,
      };
    }

    return null;
  }

  private tryParseAnalysis(text: string): LyricsAnalysisResponse | null {
    if (!text.startsWith('{')) {
      return null;
    }

    try {
      const parsed: unknown = JSON.parse(text);
      if (
        typeof parsed === 'object' &&
        parsed !== null &&
        'blocos' in parsed &&
        Array.isArray((parsed as LyricsAnalysisResponse).blocos) &&
        (parsed as LyricsAnalysisResponse).blocos.length > 0
      ) {
        return parsed as LyricsAnalysisResponse;
      }
      return null;
    } catch {
      return null;
    }
  }
}
