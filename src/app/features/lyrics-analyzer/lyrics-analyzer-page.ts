import { NgOptimizedImage } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { LyricsBlockCard } from './components/lyrics-block-card/lyrics-block-card';
import { LyricsBlock } from './models/lyrics-analysis.model';
import { LyricsAnalyzerService } from './services/lyrics-analyzer.service';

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

  protected readonly lyrics = signal('');
  protected readonly blocks = signal<LyricsBlock[]>([]);
  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly showAllTranslations = signal(true);

  protected readonly canSubmit = computed(
    () => !this.isLoading() && this.lyrics().trim().length > 0,
  );
  protected readonly hasResults = computed(() => this.blocks().length > 0);
  protected readonly characterCount = computed(() => this.lyrics().length);

  protected onLyricsInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.lyrics.set(target.value);
    if (this.errorMessage()) {
      this.errorMessage.set(null);
    }
  }

  protected loadExample(): void {
    this.lyrics.set(EXAMPLE_LYRICS);
    this.errorMessage.set(null);
  }

  protected clear(): void {
    this.lyrics.set('');
    this.blocks.set([]);
    this.errorMessage.set(null);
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
    this.errorMessage.set(null);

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
            this.errorMessage.set('A API não retornou blocos de análise para esta letra.');
          }
        },
        error: (err: unknown) => {
          this.errorMessage.set(this.formatError(err));
        },
      });
  }

  private formatError(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) {
        return 'Não foi possível conectar à API. Verifique se o backend está rodando em http://localhost:8080.';
      }
      if (err.status >= 500) {
        return 'Erro interno no servidor ao analisar a letra. Tente novamente em instantes.';
      }
      if (err.status === 400) {
        return 'A letra enviada é inválida ou está vazia.';
      }
    }
    return 'Não foi possível concluir a análise da letra. Tente novamente.';
  }
}
