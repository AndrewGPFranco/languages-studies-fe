import { DOCUMENT } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { I18nService } from '../../../../core/services/i18n.service';
import { LyricsBlock } from '../../models/lyrics-analysis.model';
import { LyricsCardDraft } from '../create-card-from-lyrics-modal/create-card-from-lyrics-modal';

interface SelectedExcerpt {
  text: string;
  source: 'original' | 'translation';
}

const SELECTION_SETTLE_MS = 250;

@Component({
  selector: 'app-lyrics-block-card',
  templateUrl: './lyrics-block-card.html',
  styleUrl: './lyrics-block-card.css',
  host: {
    '(document:mouseup)': 'onDocumentMouseUp()',
    '(document:selectionchange)': 'onDocumentSelectionChange()',
  },
})
export class LyricsBlockCard {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly i18n = inject(I18nService);
  private readonly originalTextEl = viewChild<ElementRef<HTMLElement>>('originalTextEl');
  private readonly translationTextEl = viewChild<ElementRef<HTMLElement>>('translationTextEl');

  private isPointerSelecting = false;
  private selectionTimer: ReturnType<typeof setTimeout> | null = null;

  readonly block = input.required<LyricsBlock>();
  readonly stanzaNumber = input.required<number>();
  readonly showTranslation = input(true);
  readonly createCard = output<LyricsCardDraft>();

  protected readonly t = this.i18n.t;
  protected readonly formattedNumber = computed(() =>
    String(this.stanzaNumber()).padStart(2, '0'),
  );
  protected readonly translationVisible = linkedSignal(() => this.showTranslation());
  protected readonly selectedExcerpt = signal<SelectedExcerpt | null>(null);

  protected readonly selectionPreview = computed(() => {
    const text = this.selectedExcerpt()?.text ?? '';
    return text.length > 64 ? `${text.slice(0, 64)}…` : text;
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.clearSelectionTimer());
  }

  protected toggleTranslation(): void {
    this.translationVisible.update((visible) => !visible);
  }

  protected onTextMouseDown(): void {
    this.isPointerSelecting = true;
    this.clearSelectionTimer();
  }

  protected onTextKeyUp(): void {
    this.scheduleSelectionCheck();
  }

  protected onDocumentMouseUp(): void {
    if (!this.isPointerSelecting) {
      return;
    }
    this.isPointerSelecting = false;
    this.scheduleSelectionCheck();
  }

  protected onDocumentSelectionChange(): void {
    if (this.isPointerSelecting) {
      return;
    }

    const selection = this.document.defaultView?.getSelection?.();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
      this.clearSelectionTimer();
      if (this.selectedExcerpt()) {
        this.selectedExcerpt.set(null);
      }
      return;
    }

    this.scheduleSelectionCheck();
  }

  protected openCreateCardFromStanza(): void {
    const selected = this.selectedExcerpt();
    if (selected) {
      this.openCreateCardFromSelection();
      return;
    }

    this.createCard.emit({
      originalText: this.block().original,
      translatedText: this.block().traducao,
    });
  }

  protected openCreateCardFromSelection(): void {
    const selected = this.selectedExcerpt();
    if (!selected) {
      return;
    }

    const draft: LyricsCardDraft =
      selected.source === 'original'
        ? {
            originalText: selected.text,
            translatedText: '',
            needsTranslation: true,
          }
        : {
            originalText: this.block().original,
            translatedText: selected.text,
            needsTranslation: false,
          };

    this.clearSelectionTimer();
    this.selectedExcerpt.set(null);
    this.document.defaultView?.getSelection?.()?.removeAllRanges();
    this.createCard.emit(draft);
  }

  private scheduleSelectionCheck(): void {
    this.clearSelectionTimer();
    this.selectionTimer = setTimeout(() => {
      this.selectionTimer = null;
      this.evaluateSelection();
    }, SELECTION_SETTLE_MS);
  }

  private clearSelectionTimer(): void {
    if (this.selectionTimer !== null) {
      clearTimeout(this.selectionTimer);
      this.selectionTimer = null;
    }
  }

  private evaluateSelection(): void {
    const selection = this.document.defaultView?.getSelection?.();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
      if (this.selectedExcerpt()) {
        this.selectedExcerpt.set(null);
      }
      return;
    }

    const text = selection.toString().trim();
    if (!text) {
      if (this.selectedExcerpt()) {
        this.selectedExcerpt.set(null);
      }
      return;
    }

    const range = selection.getRangeAt(0);
    const container = range.commonAncestorContainer;

    const originalEl = this.originalTextEl()?.nativeElement;
    if (originalEl && originalEl.contains(container)) {
      this.selectedExcerpt.set({ text, source: 'original' });
      return;
    }

    const translationEl = this.translationTextEl()?.nativeElement;
    if (translationEl && translationEl.contains(container)) {
      this.selectedExcerpt.set({ text, source: 'translation' });
      return;
    }

    if (this.selectedExcerpt()) {
      this.selectedExcerpt.set(null);
    }
  }
}
