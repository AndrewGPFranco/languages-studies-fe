import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Service, signal } from '@angular/core';

export type AppTheme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'languages-studies:theme';

@Service()
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly themeSignal = signal<AppTheme>(this.resolveInitialTheme());

  readonly theme = this.themeSignal.asReadonly();
  readonly isDark = computed(() => this.themeSignal() === 'dark');

  constructor() {
    effect(() => {
      const current = this.themeSignal();
      this.document.documentElement.dataset['theme'] = current;
      this.saveTheme(current);
    });
  }

  toggle(): void {
    this.themeSignal.update((current) => (current === 'dark' ? 'light' : 'dark'));
  }

  setTheme(theme: AppTheme): void {
    this.themeSignal.set(theme);
  }

  private resolveInitialTheme(): AppTheme {
    const saved = this.readSavedTheme();
    if (saved) {
      return saved;
    }

    const win = this.document.defaultView;
    if (win?.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }

    return 'light';
  }

  private readSavedTheme(): AppTheme | null {
    try {
      const value = this.document.defaultView?.localStorage?.getItem(THEME_STORAGE_KEY);
      return value === 'dark' || value === 'light' ? value : null;
    } catch {
      return null;
    }
  }

  private saveTheme(theme: AppTheme): void {
    try {
      this.document.defaultView?.localStorage?.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors (e.g., private browsing)
    }
  }
}
