import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthResponse, AuthUser } from './auth.model';
import { AuthService } from './auth.service';

const MOCK_USER: AuthUser = {
  id: '11111111-1111-1111-1111-111111111111',
  username: 'andrew',
  email: 'andrew@example.com',
  role: 'USER',
};

const MOCK_AUTH_RESPONSE: AuthResponse = {
  token: 'jwt-token-123',
  tokenType: 'Bearer',
  expiresInSeconds: 86400,
  user: MOCK_USER,
};

describe('AuthService', () => {
  let service: AuthService;
  let httpTesting: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(AuthService);
    httpTesting = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should persist session on login and clear it on logout', () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    service.login({ username: '  andrew  ', password: 'secret' }).subscribe();

    const req = httpTesting.expectOne('/api/v1/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ username: 'andrew', password: 'secret' });
    req.flush(MOCK_AUTH_RESPONSE);

    expect(service.isAuthenticated()).toBe(true);
    expect(service.token()).toBe('jwt-token-123');
    expect(service.user()).toEqual(MOCK_USER);

    service.logout();

    expect(service.isAuthenticated()).toBe(false);
    expect(service.token()).toBeNull();
    expect(service.user()).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });

  it('should persist session on register (201 Created)', () => {
    service
      .register({ username: 'andrew', email: 'andrew@example.com', password: 'password123' })
      .subscribe();

    const req = httpTesting.expectOne('/api/v1/auth/register');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      username: 'andrew',
      email: 'andrew@example.com',
      password: 'password123',
    });
    req.flush(MOCK_AUTH_RESPONSE, { status: 201, statusText: 'Created' });

    expect(service.isAuthenticated()).toBe(true);
    expect(service.user()?.username).toBe('andrew');
  });

  it('should validate stored token via GET /api/v1/auth/me and clear session on 401', () => {
    localStorage.setItem('languages-studies:auth-token', 'expired-token');
    localStorage.setItem('languages-studies:auth-user', JSON.stringify(MOCK_USER));

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });

    const freshService = TestBed.inject(AuthService);
    const freshHttp = TestBed.inject(HttpTestingController);

    let completed = false;
    freshService.initializeSession().subscribe(() => {
      completed = true;
    });

    const req = freshHttp.expectOne('/api/v1/auth/me');
    expect(req.request.method).toBe('GET');
    req.flush(
      { type: 'about:blank', title: 'Unauthorized', status: 401, detail: 'Token expirado.' },
      { status: 401, statusText: 'Unauthorized' },
    );

    expect(completed).toBe(true);
    expect(freshService.isAuthenticated()).toBe(false);
    expect(freshService.token()).toBeNull();
    freshHttp.verify();
  });
});
