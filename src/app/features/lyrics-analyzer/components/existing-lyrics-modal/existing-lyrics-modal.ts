import { afterNextRender, Component, ElementRef, inject, input, output, viewChild } from '@angular/core';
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
  private readonly confirmButton = viewChild<ElementRef<HTMLButtonElement>>('confirmButton');

  readonly songName = input.required<string>();
  readonly confirm = output<void>();
  readonly dismiss = output<void>();

  protected readonly t = this.i18n.t;

  constructor() {
    afterNextRender(() => {
      this.confirmButton()?.nativeElement.focus();
    });
  }

  protected onEscape(): void {
    this.dismiss.emit();
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.dismiss.emit();
    }
  }
}
