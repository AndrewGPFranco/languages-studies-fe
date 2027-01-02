import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import {
  catchError,
  debounce,
  distinctUntilChanged,
  EMPTY,
  finalize,
  map,
  of,
  Subject,
  switchMap,
  timer,
} from 'rxjs';
import { extractProblemDetail } from '../../core/auth/auth.model';
import { Translations } from '../../core/i18n/translations';
import { I18nService } from '../../core/services/i18n.service';
import {
  CreateCardFromLyricsModal,
  LyricsCardCreatedEvent,
  LyricsCardDraft,
} from './components/create-card-from-lyrics-modal/create-card-from-lyrics-modal';
import { ExistingLyricsModal } from './components/existing-lyrics-modal/existing-lyrics-modal';
import { LyricsBlockCard } from './components/lyrics-block-card/lyrics-block-card';
import { SavedLyricsList } from './components/saved-lyrics-list/saved-lyrics-list';
import { ExistingSongMatch, LyricsBlock } from './models/lyrics-analysis.model';
import { LyricsAnalyzerService } from './services/lyrics-analyzer.service';

type ErrorKey = keyof Translations['errors'];

const SONG_NAME_MAX_LENGTH = 50;
const LYRICS_MAX_LENGTH = 10_000;
const SONG_LOOKUP_DEBOUNCE_MS = 450;
const TOAST_DURATION_MS = 5000;

@Component({
  selector: 'app-lyrics-analyzer-page',
  imports: [
    CreateCardFromLyricsModal,
    ExistingLyricsModal,
    LyricsBlockCard,
    RouterLink,
    SavedLyricsList,
  ],
  templateUrl: './lyrics-analyzer-page.html',
  styleUrl: './lyrics-analyzer-page.css',
})
export class LyricsAnalyzerPage {
  private readonly analyzerService = inject(LyricsAnalyzerService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly i18n = inject(I18nService);

  private readonly songNameLookup$ = new Subject<string>();
  private dismissedSongName: string | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly t = this.i18n.t;
  protected readonly songNameMaxLength = SONG_NAME_MAX_LENGTH;
  protected readonly lyricsMaxLength = LYRICS_MAX_LENGTH;
  protected readonly songName = signal('');
  protected readonly lyrics = signal('');
  protected readonly analyzedSongName = signal('');
  protected readonly blocks = signal<LyricsBlock[]>([]);
  protected readonly existingSongMatch = signal<ExistingSongMatch | null>(null);
  protected readonly isLoading = signal(false);
  protected readonly errorKey = signal<ErrorKey | null>(null);
  protected readonly errorDetail = signal<string | null>(null);
  protected readonly showAllTranslations = signal(true);
  protected readonly isReaderExpanded = signal(false);
  protected readonly cardDraft = signal<LyricsCardDraft | null>(null);
  protected readonly cardCreatedMessage = signal<string | null>(null);
  protected readonly loadingSavedSongName = signal<string | null>(null);
  protected readonly savedLyricsRefreshTrigger = signal(0);

  protected readonly errorMessage = computed(() => {
    const detail = this.errorDetail();
    if (detail) {
      return detail;
    }
    const key = this.errorKey();
    return key ? this.t().errors[key] : null;
  });

  protected readonly canSubmit = computed(() => {
    const name = this.songName().trim();
    const content = this.lyrics().trim();
    return (
      !this.isLoading() &&
      name.length > 0 &&
      name.length <= SONG_NAME_MAX_LENGTH &&
      content.length > 0 &&
      content.length <= LYRICS_MAX_LENGTH
    );
  });
  protected readonly hasResults = computed(() => this.blocks().length > 0);
  protected readonly characterCount = computed(() => this.lyrics().length);

  constructor() {
    this.songNameLookup$
      .pipe(
        map((name) => name.trim()),
        debounce((name) => (name.length >= 2 ? timer(SONG_LOOKUP_DEBOUNCE_MS) : EMPTY)),
        distinctUntilChanged(),
        switchMap((name) => {
          if (name.length < 2) {
            return of(null);
          }
          return this.analyzerService.findBySongName(name).pipe(catchError(() => of(null)));
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((match) => {
        if (match && match.songName.toLowerCase() !== this.dismissedSongName) {
          this.existingSongMatch.set(match);
        } else if (!match) {
          this.existingSongMatch.set(null);
        }
      });

    this.destroyRef.onDestroy(() => this.clearToastTimer());
  }

  protected onSongNameInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.songName.set(target.value);
    if (target.value.trim().toLowerCase() !== this.dismissedSongName) {
      this.dismissedSongName = null;
    }
    this.songNameLookup$.next(target.value);
    this.clearError();
  }

  protected onLyricsInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.lyrics.set(target.value);
    this.clearError();
  }

  protected acceptExistingSong(): void {
    const match = this.existingSongMatch();
    if (!match) {
      return;
    }

    this.dismissedSongName = match.songName.toLowerCase();
    this.existingSongMatch.set(null);
    this.lyrics.set(match.rawText);

    if (match.analysis) {
      this.blocks.set(match.analysis.blocos);
      this.analyzedSongName.set(match.songName);
    }

    this.clearError();
  }

  protected dismissExistingSong(): void {
    const match = this.existingSongMatch();
    if (match) {
      this.dismissedSongName = match.songName.toLowerCase();
    }
    this.existingSongMatch.set(null);
  }

  protected clear(): void {
    this.songName.set('');
    this.lyrics.set('');
    this.analyzedSongName.set('');
    this.blocks.set([]);
    this.existingSongMatch.set(null);
    this.isReaderExpanded.set(false);
    this.dismissedSongName = null;
    this.songNameLookup$.next('');
    this.clearError();
  }

  protected toggleAllTranslations(): void {
    this.showAllTranslations.update((visible) => !visible);
  }

  protected toggleReaderExpanded(): void {
    this.isReaderExpanded.update((expanded) => !expanded);
  }

  protected openCreateCardModal(draft: LyricsCardDraft): void {
    this.cardCreatedMessage.set(null);
    this.cardDraft.set(draft);
  }

  protected closeCreateCardModal(): void {
    this.cardDraft.set(null);
  }

  protected onCardCreated(event: LyricsCardCreatedEvent): void {
    this.cardDraft.set(null);
    this.cardCreatedMessage.set(event.message);
    this.scheduleToastDismiss();
  }

  protected dismissCardCreatedNotice(): void {
    this.clearToastTimer();
    this.cardCreatedMessage.set(null);
  }

  protected loadSavedSong(songName: string): void {
    const trimmed = songName.trim();
    if (!trimmed || this.loadingSavedSongName() || this.isLoading()) {
      return;
    }

    this.loadingSavedSongName.set(trimmed);
    this.errorKey.set(null);

    this.analyzerService
      .findBySongName(trimmed)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loadingSavedSongName.set(null)),
      )
      .subscribe({
        next: (match) => {
          if (!match || !match.analysis?.blocos?.length) {
            this.errorKey.set('emptyBlocks');
            return;
          }

          this.dismissedSongName = match.songName.toLowerCase();
          this.existingSongMatch.set(null);
          this.songName.set(match.songName);
          this.lyrics.set(match.rawText);
          this.blocks.set(match.analysis.blocos);
          this.analyzedSongName.set(match.songName);
        },
        error: (err: unknown) => {
          this.setError(err);
        },
      });
  }

  private scheduleToastDismiss(): void {
    this.clearToastTimer();
    this.toastTimer = setTimeout(() => {
      this.toastTimer = null;
      this.cardCreatedMessage.set(null);
    }, TOAST_DURATION_MS);
  }

  private clearToastTimer(): void {
    if (this.toastTimer !== null) {
      clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
  }

  protected analyze(event: Event): void {
    event.preventDefault();

    const songName = this.songName().trim();
    const content = this.lyrics().trim();

    if (
      !songName ||
      songName.length > SONG_NAME_MAX_LENGTH ||
      !content ||
      content.length > LYRICS_MAX_LENGTH ||
      this.isLoading()
    ) {
      return;
    }

    this.isLoading.set(true);
    this.clearError();

    this.analyzerService
      .analyze({
        songName,
        lyrics: content,
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (response) => {
          this.blocks.set(response.blocos ?? []);
          this.analyzedSongName.set(songName);
          if (!response.blocos?.length) {
            this.errorKey.set('emptyBlocks');
          } else {
            this.savedLyricsRefreshTrigger.update((count) => count + 1);
          }
        },
        error: (err: unknown) => {
          this.setError(err);
        },
      });
  }

  private setError(err: unknown): void {
    const detail = extractProblemDetail(err);
    this.errorDetail.set(detail);
    this.errorKey.set(detail ? null : this.resolveErrorKey(err));
  }

  private clearError(): void {
    if (this.errorKey()) {
      this.errorKey.set(null);
    }
    if (this.errorDetail()) {
      this.errorDetail.set(null);
    }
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
