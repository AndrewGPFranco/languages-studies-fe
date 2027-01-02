import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { extractProblemDetail } from '../../../core/auth/auth.model';
import { AuthService } from '../../../core/auth/auth.service';
import { I18nService } from '../../../core/services/i18n.service';

const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 25;
const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;
const EMAIL_MAX_LENGTH = 120;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 6;
const PASSWORD_MAX_LENGTH = 100;

@Component({
  selector: 'app-register-page',
  imports: [RouterLink],
  templateUrl: './register-page.html',
  styleUrl: './register-page.css',
})
export class RegisterPage {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly i18n = inject(I18nService);

  protected readonly t = this.i18n.t;
  protected readonly usernameMaxLength = USERNAME_MAX_LENGTH;
  protected readonly emailMaxLength = EMAIL_MAX_LENGTH;
  protected readonly passwordMaxLength = PASSWORD_MAX_LENGTH;

  protected readonly username = signal('');
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly confirmPassword = signal('');
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly isUsernameValid = computed(() => {
    const value = this.username().trim();
    return (
      value.length >= USERNAME_MIN_LENGTH &&
      value.length <= USERNAME_MAX_LENGTH &&
      USERNAME_PATTERN.test(value)
    );
  });

  protected readonly isEmailValid = computed(() => {
    const value = this.email().trim();
    return value.length > 0 && value.length <= EMAIL_MAX_LENGTH && EMAIL_PATTERN.test(value);
  });

  protected readonly isPasswordValid = computed(() => {
    const value = this.password();
    return value.length >= PASSWORD_MIN_LENGTH && value.length <= PASSWORD_MAX_LENGTH;
  });

  protected readonly showPasswordMismatch = computed(
    () => this.confirmPassword().length > 0 && this.confirmPassword() !== this.password(),
  );

  protected readonly canSubmit = computed(
    () =>
      !this.isSubmitting() &&
      this.isUsernameValid() &&
      this.isEmailValid() &&
      this.isPasswordValid() &&
      (this.confirmPassword().length === 0 || this.confirmPassword() === this.password()),
  );

  protected onUsernameInput(event: Event): void {
    this.username.set((event.target as HTMLInputElement).value);
    this.errorMessage.set(null);
  }

  protected onEmailInput(event: Event): void {
    this.email.set((event.target as HTMLInputElement).value);
    this.errorMessage.set(null);
  }

  protected onPasswordInput(event: Event): void {
    this.password.set((event.target as HTMLInputElement).value);
    this.errorMessage.set(null);
  }

  protected onConfirmPasswordInput(event: Event): void {
    this.confirmPassword.set((event.target as HTMLInputElement).value);
    this.errorMessage.set(null);
  }

  protected submit(event: Event): void {
    event.preventDefault();

    if (!this.canSubmit()) {
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.authService
      .register({
        username: this.username().trim(),
        email: this.email().trim(),
        password: this.password(),
      })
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
      if (err.status === 409) {
        return this.t().auth.conflictError;
      }
      if (err.status === 400) {
        return this.t().auth.validationError;
      }
    }

    return this.t().auth.genericError;
  }
}
