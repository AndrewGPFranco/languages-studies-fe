import { Component, inject, input, output } from '@angular/core';
import { I18nService } from '../../../../core/services/i18n.service';

@Component({
  selector: 'app-existing-lyrics-modal',
  templateUrl: './existing-lyrics-modal.html',
  styleUrl: './existing-lyrics-modal.css',
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class ExistingLyricsModal {
  private readonly i18n = inject(I18nService);

  readonly songName = input.required<string>();
  readonly confirm = output<void>();
  readonly dismiss = output<void>();

  protected readonly t = this.i18n.t;

  protected onEscape(): void {
    this.dismiss.emit();
  }
}
