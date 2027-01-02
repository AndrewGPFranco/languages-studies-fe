import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { extractProblemDetail } from '../../../../core/auth/auth.model';
import { I18nService } from '../../../../core/services/i18n.service';
import {
  LanguageType,
  MemoryCard,
  MemoryCardAnswerRequest,
  SourceCardType,
} from '../../models/memory-card.model';
import { MemoryCardService } from '../../services/memory-card.service';

type StudyStage = 'setup' | 'empty' | 'studying' | 'completed';
type StudyErrorKind = 'unreachable' | 'load' | 'answer';

const QUANTITY_OPTIONS = [5, 10, 15, 20] as const;

@Component({
  selector: 'app-memory-card-study',
  templateUrl: './memory-card-study.html',
  styleUrl: './memory-card-study.css',
  host: {
    '(document:keydown)': 'onKeyDown($event)',
  },
})
export class MemoryCardStudy {
  private readonly memoryCardService = inject(MemoryCardService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly i18n = inject(I18nService);

  readonly exitToManage = output<void>();

  protected readonly t = this.i18n.t;
  protected readonly quantityOptions = QUANTITY_OPTIONS;

  protected readonly stage = signal<StudyStage>('setup');
  protected readonly selectedQuantity = signal<number>(10);
  protected readonly roundCards = signal<MemoryCard[]>([]);
  protected readonly currentIndex = signal(0);
  protected readonly isAnswerRevealed = signal(false);
  protected readonly keepsForStudies = signal(true);

  protected readonly answers = signal<MemoryCardAnswerRequest[]>([]);
  protected readonly correctCount = signal(0);
  protected readonly wrongCount = signal(0);
  protected readonly missedCards = signal<MemoryCard[]>([]);

  protected readonly isLoadingRound = signal(false);
  protected readonly isSubmittingResults = signal(false);
  protected readonly resultsSavedMessage = signal<string | null>(null);
  protected readonly errorKind = signal<StudyErrorKind | null>(null);
  protected readonly errorDetail = signal<string | null>(null);

  protected readonly currentCard = computed(
    () => this.roundCards()[this.currentIndex()] ?? null,
  );

  protected readonly totalCards = computed(() => this.roundCards().length);

  protected readonly reviewedCount = computed(() => this.correctCount() + this.wrongCount());

  protected readonly progressPercent = computed(() => {
    const total = this.totalCards();
    if (total === 0) {
      return 0;
    }
    return Math.round((this.reviewedCount() / total) * 100);
  });

  protected readonly accuracyPercent = computed(() => {
    const reviewed = this.reviewedCount();
    if (reviewed === 0) {
      return 0;
    }
    return Math.round((this.correctCount() / reviewed) * 100);
  });

  protected readonly errorMessage = computed(() => {
    const detail = this.errorDetail();
    if (detail) {
      return detail;
    }
    const kind = this.errorKind();
    if (!kind) {
      return null;
    }
    if (kind === 'unreachable') {
      return this.t().memoryCards.errors.unreachable;
    }
    if (kind === 'load') {
      return this.t().memoryCards.study.loadError;
    }
    return this.t().memoryCards.study.answerError;
  });

  protected selectQuantity(quantity: number): void {
    if (this.isLoadingRound()) {
      return;
    }
    this.selectedQuantity.set(quantity);
    this.errorKind.set(null);
  }

  protected startRound(): void {
    if (this.isLoadingRound() || this.isSubmittingResults()) {
      return;
    }

    this.isLoadingRound.set(true);
    this.errorKind.set(null);
    this.errorDetail.set(null);
    this.resultsSavedMessage.set(null);

    this.memoryCardService
      .getStudyRound(this.selectedQuantity())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoadingRound.set(false)),
      )
      .subscribe({
        next: (cards) => {
          const list = Array.isArray(cards) ? cards : [];
          if (list.length === 0) {
            this.roundCards.set([]);
            this.stage.set('empty');
            return;
          }
          this.beginSession(list);
        },
        error: (err: unknown) => {
          const detail = extractProblemDetail(err);
          this.errorDetail.set(detail);
          this.errorKind.set(
            detail
              ? null
              : err instanceof HttpErrorResponse && err.status === 0
                ? 'unreachable'
                : 'load',
          );
        },
      });
  }

  protected reviewMissedCards(): void {
    const missed = this.missedCards();
    if (missed.length === 0 || this.isSubmittingResults()) {
      return;
    }
    this.beginSession([...missed]);
  }

  protected revealAnswer(): void {
    if (this.stage() !== 'studying' || this.isAnswerRevealed()) {
      return;
    }
    this.isAnswerRevealed.set(true);
  }

  protected onKeepsForStudiesChange(event: Event): void {
    this.keepsForStudies.set((event.target as HTMLInputElement).checked);
  }

  protected answer(isCorrect: boolean): void {
    const card = this.currentCard();
    if (!card || !this.isAnswerRevealed()) {
      return;
    }

    this.answers.update((current) => [
      ...current,
      {
        idMemoryCard: card.id,
        isCorrect,
        keepsForStudies: this.keepsForStudies(),
      },
    ]);

    if (isCorrect) {
      this.correctCount.update((count) => count + 1);
    } else {
      this.wrongCount.update((count) => count + 1);
      this.missedCards.update((cards) => [...cards, card]);
    }

    this.isAnswerRevealed.set(false);
    this.keepsForStudies.set(true);

    const nextIndex = this.currentIndex() + 1;
    if (nextIndex >= this.totalCards()) {
      this.finishRound();
    } else {
      this.currentIndex.set(nextIndex);
    }
  }

  protected endRound(): void {
    this.isAnswerRevealed.set(false);
    if (this.answers().length > 0) {
      this.finishRound();
    } else {
      this.stage.set('setup');
    }
  }

  protected submitRoundResults(): void {
    const payload = this.answers();
    if (payload.length === 0 || this.isSubmittingResults()) {
      return;
    }

    this.isSubmittingResults.set(true);
    this.errorKind.set(null);
    this.errorDetail.set(null);
    this.resultsSavedMessage.set(null);

    this.memoryCardService
      .submitAnswers(payload)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSubmittingResults.set(false)),
      )
      .subscribe({
        next: (responseText) => {
          const message =
            responseText?.trim() || this.t().memoryCards.study.resultsSavedFallback;
          this.resultsSavedMessage.set(message);
        },
        error: (err: unknown) => {
          const detail = extractProblemDetail(err);
          this.errorDetail.set(detail);
          this.errorKind.set(
            detail
              ? null
              : err instanceof HttpErrorResponse && err.status === 0
                ? 'unreachable'
                : 'answer',
          );
        },
      });
  }

  protected languageLabel(language: LanguageType): string {
    return language === 'ENGLISH'
      ? this.t().memoryCards.form.languageEnglish
      : this.t().memoryCards.form.languagePortuguese;
  }

  protected sourceLabel(source: SourceCardType): string {
    return source === 'LYRICS'
      ? this.t().memoryCards.list.sourceLyrics
      : this.t().memoryCards.list.sourceForm;
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.stage() !== 'studying') {
      return;
    }

    const target = event.target as HTMLElement | null;
    const tag = target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      return;
    }

    if (!this.isAnswerRevealed() && (event.code === 'Space' || event.key === 'Enter')) {
      if (tag === 'BUTTON' || tag === 'A') {
        return;
      }
      event.preventDefault();
      this.revealAnswer();
      return;
    }

    if (this.isAnswerRevealed()) {
      if (event.key === '1') {
        event.preventDefault();
        this.answer(false);
      } else if (event.key === '2') {
        event.preventDefault();
        this.answer(true);
      }
    }
  }

  private finishRound(): void {
    this.stage.set('completed');
    this.submitRoundResults();
  }

  private beginSession(cards: MemoryCard[]): void {
    this.roundCards.set(cards);
    this.currentIndex.set(0);
    this.answers.set([]);
    this.correctCount.set(0);
    this.wrongCount.set(0);
    this.missedCards.set([]);
    this.isAnswerRevealed.set(false);
    this.keepsForStudies.set(true);
    this.errorKind.set(null);
    this.resultsSavedMessage.set(null);
    this.stage.set('studying');
  }
}
