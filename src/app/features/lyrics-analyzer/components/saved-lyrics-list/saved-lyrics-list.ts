import { Component, computed, DestroyRef, effect, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { I18nService } from '../../../../core/services/i18n.service';
import { LyricsAnalyzerService } from '../../services/lyrics-analyzer.service';

const DEFAULT_PAGE_SIZE = 6;

@Component({
  selector: 'app-saved-lyrics-list',
  templateUrl: './saved-lyrics-list.html',
  styleUrl: './saved-lyrics-list.css',
})
export class SavedLyricsList {
  private readonly analyzerService = inject(LyricsAnalyzerService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly i18n = inject(I18nService);

  readonly activeSongName = input('');
  readonly loadingSongName = input<string | null>(null);
  readonly refreshTrigger = input(0);
  readonly selectSong = output<string>();

  protected readonly t = this.i18n.t;
  protected readonly pageSize = DEFAULT_PAGE_SIZE;
  protected readonly songs = signal<string[]>([]);
  protected readonly currentPage = signal(0);
  protected readonly isLoading = signal(false);
  protected readonly hasError = signal(false);

  protected readonly canGoPrevious = computed(
    () => this.currentPage() > 0 && !this.isLoading(),
  );
  protected readonly canGoNext = computed(
    () => this.songs().length === this.pageSize && !this.isLoading(),
  );

  constructor() {
    effect(() => {
      this.refreshTrigger();
      this.currentPage.set(0);
      this.loadSongs(0);
    });
  }

  protected refresh(): void {
    this.loadSongs(this.currentPage());
  }

  protected previousPage(): void {
    if (!this.canGoPrevious()) {
      return;
    }
    const next = Math.max(0, this.currentPage() - 1);
    this.currentPage.set(next);
    this.loadSongs(next);
  }

  protected nextPage(): void {
    if (!this.canGoNext()) {
      return;
    }
    const next = this.currentPage() + 1;
    this.currentPage.set(next);
    this.loadSongs(next);
  }

  protected isActive(songName: string): boolean {
    return songName.trim().toLowerCase() === this.activeSongName().trim().toLowerCase();
  }

  private loadSongs(page: number): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    this.analyzerService
      .getTranslatedLyrics(this.pageSize, page)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (list) => {
          this.songs.set(Array.isArray(list) ? list : []);
        },
        error: () => {
          this.hasError.set(true);
        },
      });
  }
}
