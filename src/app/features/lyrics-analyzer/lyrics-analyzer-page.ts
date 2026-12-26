import { NgOptimizedImage } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { AppLocale, Translations } from '../../core/i18n/translations';
import { I18nService } from '../../core/services/i18n.service';
import { ThemeService } from '../../core/services/theme.service';
import { LyricsBlockCard } from './components/lyrics-block-card/lyrics-block-card';
import { LyricsBlock } from './models/lyrics-analysis.model';
import { LyricsAnalyzerService } from './services/lyrics-analyzer.service';

type ErrorKey = keyof Translations['errors'];

const EXAMPLE_LYRICS = `Butterfly, fly away (butterfly, fly away)
Got your wings, now you can't stay
Take those dreams and make them all come true

Butterfly, fly away (butterfly, fly away)
We've been waiting for this day
All along you've known just what to do`;

@Component({
  selector: 'app-lyrics-analyzer-page',
  imports: [LyricsBlockCard, NgOptimizedImage],
  templateUrl: './lyrics-analyzer-page.html',
  styleUrl: './lyrics-analyzer-page.css',
})
export class LyricsAnalyzerPage {
  private readonly analyzerService = inject(LyricsAnalyzerService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly themeService = inject(ThemeService);
  protected readonly i18n = inject(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly lyrics = signal('');
  protected readonly blocks = signal<LyricsBlock[]>([]);
  protected readonly isLoading = signal(false);
  protected readonly errorKey = signal<ErrorKey | null>(null);
  protected readonly showAllTranslations = signal(true);

  protected readonly errorMessage = computed(() => {
    const key = this.errorKey();
    return key ? this.t().errors[key] : null;
  });

  protected readonly canSubmit = computed(
    () => !this.isLoading() && this.lyrics().trim().length > 0,
  );
  protected readonly hasResults = computed(() => this.blocks().length > 0);
  protected readonly characterCount = computed(() => this.lyrics().length);

  protected setLocale(locale: AppLocale): void {
    this.i18n.setLocale(locale);
  }

  protected toggleTheme(): void {
    this.themeService.toggle();
  }

  protected onLyricsInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.lyrics.set(target.value);
    if (this.errorKey()) {
      this.errorKey.set(null);
    }
  }

  protected loadExample(): void {
    this.lyrics.set(EXAMPLE_LYRICS);
    this.errorKey.set(null);
  }

  protected clear(): void {
    this.lyrics.set('');
    this.blocks.set([]);
    this.errorKey.set(null);
  }

  protected toggleAllTranslations(): void {
    this.showAllTranslations.update((visible) => !visible);
  }

  protected analyze(event: Event): void {
    event.preventDefault();

    const content = this.lyrics().trim();
    if (!content || this.isLoading()) {
      return;
    }

    this.isLoading.set(true);
    this.errorKey.set(null);

    this.analyzerService
      .analyze(content)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (response) => {
          this.blocks.set(response.blocos ?? []);
          if (!response.blocos?.length) {
            this.errorKey.set('emptyBlocks');
          }
        },
        error: (err: unknown) => {
          this.errorKey.set(this.resolveErrorKey(err));
        },
      });
  }

  private resolveErrorKey(err: unknown): ErrorKey {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) {
        return 'unreachable';
      }
      if (err.status >= 500) {
        return 'serverError';
      }
      if (err.status === 400) {
        return 'invalidLyrics';
      }
    }
    return 'generic';
  }
}
