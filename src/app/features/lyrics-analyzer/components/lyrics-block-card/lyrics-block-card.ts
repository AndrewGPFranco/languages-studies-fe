import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { I18nService } from '../../../../core/services/i18n.service';
import { LyricsBlock } from '../../models/lyrics-analysis.model';

@Component({
  selector: 'app-lyrics-block-card',
  templateUrl: './lyrics-block-card.html',
  styleUrl: './lyrics-block-card.css',
})
export class LyricsBlockCard {
  private readonly i18n = inject(I18nService);

  readonly block = input.required<LyricsBlock>();
  readonly stanzaNumber = input.required<number>();
  readonly showTranslation = input(true);

  protected readonly t = this.i18n.t;
  protected readonly formattedNumber = computed(() =>
    String(this.stanzaNumber()).padStart(2, '0'),
  );
  protected readonly translationVisible = linkedSignal(() => this.showTranslation());

  protected toggleTranslation(): void {
    this.translationVisible.update((visible) => !visible);
  }
}
