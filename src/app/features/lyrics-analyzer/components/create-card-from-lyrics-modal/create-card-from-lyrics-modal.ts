import { HttpErrorResponse } from '@angular/common/http';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  OnInit,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { extractProblemDetail } from '../../../../core/auth/auth.model';
import { Translations } from '../../../../core/i18n/translations';
import { I18nService } from '../../../../core/services/i18n.service';
import { LanguageType } from '../../../memory-cards/models/memory-card.model';
import { MemoryCardService } from '../../../memory-cards/services/memory-card.service';
import { LyricsAnalyzerService } from '../../services/lyrics-analyzer.service';

type MemoryCardErrorKey = keyof Translations['memoryCards']['errors'];

const TEXT_MAX_LENGTH = 500;

export interface LyricsCardDraft {
  originalText: string;
  translatedText: string;
  needsTranslation?: boolean;
}

export interface LyricsCardCreatedEvent {
  message: string;
}

@Component({
  selector: 'app-create-card-from-lyrics-modal',
  templateUrl: './create-card-from-lyrics-modal.html',
  styleUrl: './create-card-from-lyrics-modal.css',
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class CreateCardFromLyricsModal implements OnInit {
  private readonly i18n = inject(I18nService);
  private readonly memoryCardService = inject(MemoryCardService);
  private readonly lyricsAnalyzerService = inject(LyricsAnalyzerService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly originalInput = viewChild<ElementRef<HTMLTextAreaElement>>('originalInput');

  readonly draft = input.required<LyricsCardDraft>();
  readonly created = output<LyricsCardCreatedEvent>();
  readonly dismiss = output<void>();

  protected readonly t = this.i18n.t;
  protected readonly textMaxLength = TEXT_MAX_LENGTH;

  protected readonly originalText = linkedSignal(() =>
    this.draft().originalText.trim().slice(0, TEXT_MAX_LENGTH),
  );
  protected readonly translatedText = linkedSignal(() =>
    this.draft().translatedText.trim().slice(0, TEXT_MAX_LENGTH),
  );
  protected readonly language = signal<LanguageType>('ENGLISH');
  protected readonly forStudies = signal(true);
  protected readonly isSubmitting = signal(false);
  protected readonly isTranslating = signal(false);
  protected readonly translationFailed = signal(false);
  protected readonly errorKey = signal<MemoryCardErrorKey | null>(null);
  protected readonly errorDetail = signal<string | null>(null);

  protected readonly errorMessage = computed(() => {
    const detail = this.errorDetail();
    if (detail) {
      return detail;
    }
    const key = this.errorKey();
    return key ? this.t().memoryCards.errors[key] : null;
  });

  protected readonly canTranslate = computed(
    () => !this.isTranslating() && !this.isSubmitting() && this.originalText().trim().length > 0,
  );

  protected readonly canSubmit = computed(() => {
    const original = this.originalText().trim();
    const translated = this.translatedText().trim();

    return (
      !this.isSubmitting() &&
      !this.isTranslating() &&
      original.length > 0 &&
      original.length <= TEXT_MAX_LENGTH &&
      translated.length > 0 &&
      translated.length <= TEXT_MAX_LENGTH
    );
  });

  constructor() {
    afterNextRender(() => {
      this.originalInput()?.nativeElement.focus();
    });
  }

  ngOnInit(): void {
    if (this.draft().needsTranslation && this.originalText().trim()) {
      this.requestTranslation();
    }
  }

  protected requestTranslation(): void {
    const excerpt = this.originalText().trim();
    if (!excerpt || this.isTranslating() || this.isSubmitting()) {
      return;
    }

    this.isTranslating.set(true);
    this.translationFailed.set(false);
    this.errorKey.set(null);

    this.lyricsAnalyzerService
      .translateExcerpt(excerpt)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isTranslating.set(false)),
      )
      .subscribe({
        next: (translated) => {
          this.translatedText.set((translated ?? '').trim().slice(0, TEXT_MAX_LENGTH));
        },
        error: () => {
          this.translationFailed.set(true);
        },
      });
  }

  protected onEscape(): void {
    if (!this.isSubmitting()) {
      this.dismiss.emit();
    }
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget && !this.isSubmitting()) {
      this.dismiss.emit();
    }
  }

  protected onOriginalInput(event: Event): void {
    this.originalText.set((event.target as HTMLTextAreaElement).value);
    this.clearError();
  }

  protected onTranslatedInput(event: Event): void {
    this.translatedText.set((event.target as HTMLTextAreaElement).value);
    this.translationFailed.set(false);
    this.clearError();
  }

  protected setLanguage(language: LanguageType): void {
    if (!this.isSubmitting()) {
      this.language.set(language);
    }
  }

  protected onForStudiesChange(event: Event): void {
    this.forStudies.set((event.target as HTMLInputElement).checked);
  }

  protected submit(event: Event): void {
    event.preventDefault();

    const originalText = this.originalText().trim();
    const translatedText = this.translatedText().trim();

    if (
      this.isSubmitting() ||
      this.isTranslating() ||
      !originalText ||
      originalText.length > TEXT_MAX_LENGTH ||
      !translatedText ||
      translatedText.length > TEXT_MAX_LENGTH
    ) {
      return;
    }

    this.isSubmitting.set(true);
    this.clearError();

    this.memoryCardService
      .create({
        originalText,
        translatedText,
        language: this.language(),
        sourceCard: 'LYRICS',
        forStudies: this.forStudies(),
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSubmitting.set(false)),
      )
      .subscribe({
        next: (responseText) => {
          const message = responseText?.trim() || this.t().memoryCards.feedback.savedFallback;
          this.created.emit({ message });
        },
        error: (err: unknown) => {
          const detail = extractProblemDetail(err);
          this.errorDetail.set(detail);
          this.errorKey.set(detail ? null : this.resolveErrorKey(err));
        },
      });
  }

  private clearError(): void {
    this.errorKey.set(null);
    this.errorDetail.set(null);
  }

  private resolveErrorKey(err: unknown): MemoryCardErrorKey {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) {
        return 'unreachable';
      }
      if (err.status >= 500) {
        return 'serverError';
      }
      if (err.status === 400) {
        return 'invalidCard';
      }
    }
    return 'generic';
  }
}
