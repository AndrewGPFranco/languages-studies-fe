import { HttpErrorResponse } from '@angular/common/http';

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresInSeconds: number;
  user: AuthUser;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
}

export function extractProblemDetail(err: unknown): string | null {
  if (!(err instanceof HttpErrorResponse) || err.status === 0) {
    return null;
  }

  const body = err.error;
  if (body && typeof body === 'object' && 'detail' in body) {
    const detail = (body as ProblemDetail).detail;
    return typeof detail === 'string' && detail.trim().length > 0 ? detail.trim() : null;
  }

  if (typeof body === 'string' && body.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(body) as ProblemDetail;
      return typeof parsed.detail === 'string' && parsed.detail.trim().length > 0
        ? parsed.detail.trim()
        : null;
    } catch {
      return null;
    }
  }

  return null;
}
