import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { extractProblemDetail } from '../../../core/auth/auth.model';
import { AuthService } from '../../../core/auth/auth.service';
import { I18nService } from '../../../core/services/i18n.service';

@Component({
  selector: 'app-login-page',
  imports: [RouterLink],
  templateUrl: './login-page.html',
  styleUrl: './login-page.css',
})
export class LoginPage {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly i18n = inject(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly identifier = signal('');
  protected readonly password = signal('');
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly canSubmit = computed(
    () =>
      !this.isSubmitting() &&
      this.identifier().trim().length > 0 &&
      this.password().length > 0,
  );

  protected onIdentifierInput(event: Event): void {
    this.identifier.set((event.target as HTMLInputElement).value);
    this.errorMessage.set(null);
  }

  protected onPasswordInput(event: Event): void {
    this.password.set((event.target as HTMLInputElement).value);
    this.errorMessage.set(null);
  }

  protected submit(event: Event): void {
    event.preventDefault();

    const username = this.identifier().trim();
    const password = this.password();
    if (!username || !password || this.isSubmitting()) {
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.authService
      .login({ username, password })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isSubmitting.set(false)),
      )
      .subscribe({
        next: () => {
          void this.router.navigate(['/']);
        },
        error: (err: unknown) => {
          this.errorMessage.set(this.resolveError(err));
        },
      });
  }

  private resolveError(err: unknown): string {
    const detail = extractProblemDetail(err);
    if (detail) {
      return detail;
    }

    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) {
        return this.t().errors.unreachable;
      }
      if (err.status === 401) {
        return this.t().auth.invalidCredentials;
      }
      if (err.status === 400) {
        return this.t().auth.validationError;
      }
    }

    return this.t().auth.genericError;
  }
}
