import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { AuthResponse, AuthUser, LoginRequest, RegisterRequest } from './auth.model';

const TOKEN_STORAGE_KEY = 'languages-studies:auth-token';
const USER_STORAGE_KEY = 'languages-studies:auth-user';
const LEGACY_USERNAME_STORAGE_KEY = 'languages-studies:username';

@Service()
export class AuthService {
  private readonly document = inject(DOCUMENT);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = '/api/v1/auth';

  private readonly _token = signal<string | null>(this.readStoredToken());
  private readonly _user = signal<AuthUser | null>(this.readStoredUser());

  readonly token = this._token.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => Boolean(this._token() && this._user()));

  constructor() {
    this.removeLegacyUsername();
  }

  login(input: LoginRequest): Observable<AuthResponse> {
    const payload: LoginRequest = {
      username: input.username.trim(),
      password: input.password,
    };

    return this.http
      .post<AuthResponse>(`${this.baseUrl}/login`, payload)
      .pipe(tap((response) => this.persistSession(response)));
  }

  register(input: RegisterRequest): Observable<AuthResponse> {
    const payload: RegisterRequest = {
      username: input.username.trim(),
      email: input.email.trim(),
      password: input.password,
    };

    return this.http
      .post<AuthResponse>(`${this.baseUrl}/register`, payload)
      .pipe(tap((response) => this.persistSession(response)));
  }

  fetchMe(): Observable<AuthUser> {
    return this.http.get<AuthUser>(`${this.baseUrl}/me`).pipe(
      tap((user) => {
        this._user.set(user);
        this.writeStorage(USER_STORAGE_KEY, JSON.stringify(user));
      }),
    );
  }

  initializeSession(): Observable<void> {
    if (!this._token()) {
      this.clearSession();
      return of(undefined);
    }

    return this.fetchMe().pipe(
      map(() => undefined),
      catchError(() => {
        this.clearSession();
        return of(undefined);
      }),
    );
  }

  logout(): void {
    this.clearSession();
    void this.router.navigate(['/login']);
  }

  clearSession(): void {
    this._token.set(null);
    this._user.set(null);
    this.removeStorage(TOKEN_STORAGE_KEY);
    this.removeStorage(USER_STORAGE_KEY);
  }

  private persistSession(response: AuthResponse): void {
    this._token.set(response.token);
    this._user.set(response.user);
    this.writeStorage(TOKEN_STORAGE_KEY, response.token);
    this.writeStorage(USER_STORAGE_KEY, JSON.stringify(response.user));
  }

  private readStoredToken(): string | null {
    try {
      const value = this.document.defaultView?.localStorage?.getItem(TOKEN_STORAGE_KEY);
      return value && value.trim().length > 0 ? value.trim() : null;
    } catch {
      return null;
    }
  }

  private readStoredUser(): AuthUser | null {
    try {
      const raw = this.document.defaultView?.localStorage?.getItem(USER_STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as Partial<AuthUser>;
      if (parsed && typeof parsed.id === 'string' && typeof parsed.username === 'string') {
        return {
          id: parsed.id,
          username: parsed.username,
          email: typeof parsed.email === 'string' ? parsed.email : '',
          role: typeof parsed.role === 'string' ? parsed.role : 'USER',
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  private removeLegacyUsername(): void {
    this.removeStorage(LEGACY_USERNAME_STORAGE_KEY);
  }

  private writeStorage(key: string, value: string): void {
    try {
      this.document.defaultView?.localStorage?.setItem(key, value);
    } catch {
      // Ignore storage errors
    }
  }

  private removeStorage(key: string): void {
    try {
      this.document.defaultView?.localStorage?.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  }
}
