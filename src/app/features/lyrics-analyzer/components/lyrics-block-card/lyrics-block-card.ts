import { Component, input, linkedSignal } from '@angular/core';
import { LyricsBlock } from '../../models/lyrics-analysis.model';

@Component({
  selector: 'app-lyrics-block-card',
  templateUrl: './lyrics-block-card.html',
  styleUrl: './lyrics-block-card.css',
})
export class LyricsBlockCard {
  readonly block = input.required<LyricsBlock>();
  readonly stanzaNumber = input.required<number>();
  readonly showTranslation = input(true);

  protected readonly translationVisible = linkedSignal(() => this.showTranslation());

  protected toggleTranslation(): void {
    this.translationVisible.update((visible) => !visible);
  }
}
