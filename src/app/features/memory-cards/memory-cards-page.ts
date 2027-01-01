import { DOCUMENT } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { Translations } from '../../core/i18n/translations';
import { I18nService } from '../../core/services/i18n.service';
import { MemoryCardItem } from './components/memory-card-item/memory-card-item';
import { MemoryCardStudy } from './components/memory-card-study/memory-card-study';
import { LanguageType, MemoryCard } from './models/memory-card.model';
import { MemoryCardService } from './services/memory-card.service';

type MemoryCardErrorKey = keyof Translations['memoryCards']['errors'];
type MemoryCardsMode = 'manage' | 'study';

const USERNAME_STORAGE_KEY = 'languages-studies:username';
const TEXT_MAX_LENGTH = 500;
const USERNAME_MAX_LENGTH = 25;
const DEFAULT_PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [5, 10, 20] as const;
const TOAST_DURATION_MS = 5000;

@Component({
  selector: 'app-memory-cards-page',
  imports: [MemoryCardItem, MemoryCardStudy],
  templateUrl: './memory-cards-page.html',
  styleUrl: './memory-cards-page.css',
})
export class MemoryCardsPage implements OnInit {
  private readonly document = inject(DOCUMENT);
  private readonly memoryCardService = inject(MemoryCardService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly i18n = inject(I18nService);

  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly t = this.i18n.t;
  protected readonly textMaxLength = TEXT_MAX_LENGTH;
  protected readonly usernameMaxLength = USERNAME_MAX_LENGTH;
  protected readonly pageSizeOptions = PAGE_SIZE_OPTIONS;

  protected readonly activeMode = signal<MemoryCardsMode>('manage');
  protected readonly username = signal(this.readSavedUsername());
  protected readonly language = signal<LanguageType>('ENGLISH');
  protected readonly originalText = signal('');
  protected readonly translatedText = signal('');
  protected readonly forStudies = signal(true);

  protected readonly isSubmitting = signal(false);
  protected readonly errorKey = signal<MemoryCardErrorKey | null>(null);
  protected readonly successMessage = signal<string | null>(null);

  protected readonly cards = signal<MemoryCard[]>([]);
  protected readonly isLoadingCards = signal(false);
  protected readonly loadErrorKey = signal<MemoryCardErrorKey | null>(null);
  protected readonly currentPage = signal(0);
  protected readonly pageSize = signal(DEFAULT_PAGE_SIZE);
  protected readonly showAllTranslations = signal(true);
  protected readonly hiddenTranslations = signal<ReadonlySet<string>>(new Set());

  protected readonly errorMessage = computed(() => {
    const key = this.errorKey();
    return key ? this.t().memoryCards.errors[key] : null;
  });

  protected readonly loadErrorMessage = computed(() => {
    const key = this.loadErrorKey();
    return key ? this.t().memoryCards.errors[key] : null;
  });

  protected readonly canSubmit = computed(() => {
    const user = this.username().trim();
    const original = this.originalText().trim();
    const translated = this.translatedText().trim();

    return (
      !this.isSubmitting() &&
      user.length > 0 &&
      user.length <= USERNAME_MAX_LENGTH &&
      original.length > 0 &&
      original.length <= TEXT_MAX_LENGTH &&
      translated.length > 0 &&
      translated.length <= TEXT_MAX_LENGTH
    );
  });

  protected readonly hasDraft = computed(
    () => this.originalText().trim().length > 0 || this.translatedText().trim().length > 0,
  );

  protected readonly hasCards = computed(() => this.cards().length > 0);
  protected readonly canGoPrevious = computed(
    () => this.currentPage() > 0 && !this.isLoadingCards(),
  );
  protected readonly canGoNext = computed(
    () => this.cards().length === this.pageSize() && !this.isLoadingCards(),
  );

  ngOnInit(): void {
    this.destroyRef.onDestroy(() => this.clearToastTimer());
    this.loadCards();
  }

  protected setMode(mode: MemoryCardsMode): void {
    if (this.activeMode() === mode) {
      return;
    }
    this.activeMode.set(mode);
    if (mode === 'manage') {
      this.loadCards();
    }
  }

  protected onUsernameInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.username.set(target.value);
    this.saveUsername(target.value);
    this.clearFeedback();
  }

  protected setLanguage(language: LanguageType): void {
    if (this.isSubmitting()) {
      return;
    }
    this.language.set(language);
    this.clearFeedback();
  }

  protected onOriginalTextInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.originalText.set(target.value);
    this.clearFeedback();
  }

  protected onTranslatedTextInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.translatedText.set(target.value);
    this.clearFeedback();
  }

  protected onForStudiesChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.forStudies.set(target.checked);
    this.clearFeedback();
  }

  protected clear(): void {
    this.originalText.set('');
    this.translatedText.set('');
    this.clearFeedback();
  }

  protected languageLabel(language: LanguageType): string {
    return language === 'ENGLISH'
      ? this.t().memoryCards.form.languageEnglish
      : this.t().memoryCards.form.languagePortuguese;
  }

  protected isTranslationHidden(cardId: string): boolean {
    return this.hiddenTranslations().has(cardId);
  }

  protected toggleCardTranslation(cardId: string): void {
    this.hiddenTranslations.update((current) => {
      const next = new Set(current);
      if (next.has(cardId)) {
        next.delete(cardId);
      } else {
        next.add(cardId);
      }
      return next;
    });
  }

  protected toggleAllTranslations(): void {
    const nextVisible = !this.showAllTranslations();
    this.showAllTranslations.set(nextVisible);
    if (nextVisible) {
      this.hiddenTranslations.set(new Set());
    } else {
      this.hiddenTranslations.set(new Set(this.cards().map((card) => card.id)));
    }
  }

  protected refreshCards(): void {
    this.loadCards();
  }

  protected previousPage(): void {
    if (!this.canGoPrevious()) {
      return;
    }
    this.currentPage.update((page) => Math.max(0, page - 1));
    this.loadCards();
  }

  protected nextPage(): void {
    if (!this.canGoNext()) {
      return;
    }
    this.currentPage.update((page) => page + 1);
    this.loadCards();
  }

  protected onPageSizeChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const size = Number(target.value);
    if (!Number.isFinite(size) || size <= 0) {
      return;
    }
    this.pageSize.set(size);
    this.currentPage.set(0);
    this.loadCards();
  }

  protected submit(event: Event): void {
    event.preventDefault();

    const username = this.username().trim();
    const originalText = this.originalText().trim();
    const translatedText = this.translatedText().trim();
    const language = this.language();
    const forStudies = this.forStudies();

    if (
      this.isSubmitting() ||
      !username ||
      username.length > USERNAME_MAX_LENGTH ||
      !originalText ||
      originalText.length > TEXT_MAX_LENGTH ||
      !translatedText ||
      translatedText.length > TEXT_MAX_LENGTH
    ) {
      return;
    }

    this.saveUsername(username);
    this.isSubmitting.set(true);
    this.errorKey.set(null);
    this.successMessage.set(null);

    this.memoryCardService
      .create({
        originalText,
        translatedText,
        language,
        sourceCard: 'MEMORY_CARD_FORM',
        forStudies,
        username,
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSubmitting.set(false)),
      )
      .subscribe({
        next: (responseText) => {
          const message = responseText?.trim() || this.t().memoryCards.feedback.savedFallback;
          this.successMessage.set(message);
          this.scheduleToastDismiss();
          this.originalText.set('');
          this.translatedText.set('');
          this.currentPage.set(0);
          this.loadCards();
        },
        error: (err: unknown) => {
          this.errorKey.set(this.resolveSubmitErrorKey(err));
        },
      });
  }

  private loadCards(): void {
    this.isLoadingCards.set(true);
    this.loadErrorKey.set(null);

    this.memoryCardService
      .getCards(this.pageSize(), this.currentPage())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoadingCards.set(false)),
      )
      .subscribe({
        next: (cards) => {
          const list = Array.isArray(cards) ? cards : [];
          this.cards.set(list);
          this.hiddenTranslations.set(
            this.showAllTranslations() ? new Set() : new Set(list.map((card) => card.id)),
          );
        },
        error: (err: unknown) => {
          this.loadErrorKey.set(this.resolveLoadErrorKey(err));
        },
      });
  }

  protected dismissSuccessNotice(): void {
    this.clearToastTimer();
    this.successMessage.set(null);
  }

  private scheduleToastDismiss(): void {
    this.clearToastTimer();
    this.toastTimer = setTimeout(() => {
      this.toastTimer = null;
      this.successMessage.set(null);
    }, TOAST_DURATION_MS);
  }

  private clearToastTimer(): void {
    if (this.toastTimer !== null) {
      clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
  }

  private clearFeedback(): void {
    if (this.errorKey()) {
      this.errorKey.set(null);
    }
    if (this.successMessage()) {
      this.dismissSuccessNotice();
    }
  }

  private resolveSubmitErrorKey(err: unknown): MemoryCardErrorKey {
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

  private resolveLoadErrorKey(err: unknown): MemoryCardErrorKey {
    if (err instanceof HttpErrorResponse && err.status === 0) {
      return 'unreachable';
    }
    return 'loadFailed';
  }

  private readSavedUsername(): string {
    try {
      return this.document.defaultView?.localStorage?.getItem(USERNAME_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  }

  private saveUsername(value: string): void {
    try {
      this.document.defaultView?.localStorage?.setItem(USERNAME_STORAGE_KEY, value);
    } catch {
      // Ignore storage errors
    }
  }
}
