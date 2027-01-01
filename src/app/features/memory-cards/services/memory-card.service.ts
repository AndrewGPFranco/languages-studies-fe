import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AnswersMemoryCardsRequest,
  CreateMemoryCardRequest,
  MemoryCard,
} from '../models/memory-card.model';

@Service()
export class MemoryCardService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/v1/memory-card';

  create(input: CreateMemoryCardRequest): Observable<string> {
    const payload: CreateMemoryCardRequest = {
      originalText: input.originalText.trim(),
      translatedText: input.translatedText.trim(),
      language: input.language,
      sourceCard: input.sourceCard,
      forStudies: input.forStudies,
      username: input.username.trim(),
    };

    return this.http.post(this.baseUrl, payload, { responseType: 'text' });
  }

  getCards(pageSize: number, currentPage: number): Observable<MemoryCard[]> {
    const params = new HttpParams()
      .set('pageSize', String(pageSize))
      .set('currentPage', String(currentPage));

    return this.http.get<MemoryCard[]>(`${this.baseUrl}/cards`, { params });
  }

  getStudyRound(pageSize: number): Observable<MemoryCard[]> {
    const params = new HttpParams().set('pageSize', String(pageSize));

    return this.http.get<MemoryCard[]>(`${this.baseUrl}/cards-tests`, { params });
  }

  submitAnswers(answers: AnswersMemoryCardsRequest[]): Observable<string> {
    return this.http.put(`${this.baseUrl}/cards-tests-answers`, answers, {
      responseType: 'text',
    });
  }
}
