import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Service, signal } from '@angular/core';
import { AppLocale, TRANSLATIONS } from '../i18n/translations';

const LOCALE_STORAGE_KEY = 'languages-studies:locale';

@Service()
export class I18nService {
  private readonly document = inject(DOCUMENT);
  private readonly localeSignal = signal<AppLocale>(this.resolveInitialLocale());

  readonly locale = this.localeSignal.asReadonly();
  readonly t = computed(() => TRANSLATIONS[this.localeSignal()]);

  constructor() {
    effect(() => {
      const current = this.localeSignal();
      this.document.documentElement.lang = current;
      this.document.title = TRANSLATIONS[current].pageTitle;
      this.saveLocale(current);
    });
  }

  setLocale(locale: AppLocale): void {
    this.localeSignal.set(locale);
  }

  toggleLocale(): void {
    this.localeSignal.update((current) => (current === 'pt-BR' ? 'en' : 'pt-BR'));
  }

  private resolveInitialLocale(): AppLocale {
    const saved = this.readSavedLocale();
    if (saved) {
      return saved;
    }

    const browserLang = this.document.defaultView?.navigator?.language?.toLowerCase() ?? '';
    return browserLang.startsWith('en') ? 'en' : 'pt-BR';
  }

  private readSavedLocale(): AppLocale | null {
    try {
      const value = this.document.defaultView?.localStorage?.getItem(LOCALE_STORAGE_KEY);
      return value === 'en' || value === 'pt-BR' ? value : null;
    } catch {
      return null;
    }
  }

  private saveLocale(locale: AppLocale): void {
    try {
      this.document.defaultView?.localStorage?.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Ignore storage errors (e.g., private browsing)
    }
  }
}
