import { Component, inject, input, output } from '@angular/core';
import { I18nService } from '../../../../core/services/i18n.service';
import { MemoryCard } from '../../models/memory-card.model';

@Component({
  selector: 'app-memory-card-item',
  templateUrl: './memory-card-item.html',
  styleUrl: './memory-card-item.css',
})
export class MemoryCardItem {
  private readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  readonly card = input.required<MemoryCard>();
  readonly translationHidden = input(false);
  readonly toggleTranslation = output<string>();

  protected languageLabel(): string {
    return this.card().language === 'ENGLISH'
      ? this.t().memoryCards.form.languageEnglish
      : this.t().memoryCards.form.languagePortuguese;
  }

  protected sourceLabel(): string {
    return this.card().sourceCard === 'LYRICS'
      ? this.t().memoryCards.list.sourceLyrics
      : this.t().memoryCards.list.sourceForm;
  }

  protected formattedDate(): string {
    const value = this.card().createdAt;
    if (!value) {
      return '';
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    return new Intl.DateTimeFormat(this.i18n.locale(), { dateStyle: 'short' }).format(date);
  }
}
