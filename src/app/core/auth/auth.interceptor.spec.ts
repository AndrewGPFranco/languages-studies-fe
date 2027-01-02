import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;
  let authService: AuthService;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('languages-studies:auth-token', 'my-jwt');
    localStorage.setItem(
      'languages-studies:auth-user',
      JSON.stringify({
        id: '11111111-1111-1111-1111-111111111111',
        username: 'andrew',
        email: 'andrew@example.com',
        role: 'USER',
      }),
    );

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should attach Authorization Bearer header on protected API calls', () => {
    http.get('/api/v1/memory-card/cards').subscribe();

    const req = httpTesting.expectOne('/api/v1/memory-card/cards');
    expect(req.request.headers.get('Authorization')).toBe('Bearer my-jwt');
    req.flush([]);
  });

  it('should not attach Authorization header on public login/register endpoints', () => {
    http.post('/api/v1/auth/login', { username: 'andrew', password: '123' }).subscribe();

    const req = httpTesting.expectOne('/api/v1/auth/login');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('should clear session and redirect to /login on 401 from protected endpoint', () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    http.get('/api/v1/lyrics/get-lyrics').subscribe({
      error: () => {
        // Expected
      },
    });

    const req = httpTesting.expectOne('/api/v1/lyrics/get-lyrics');
    req.flush(
      { status: 401, detail: 'Sessão expirada.' },
      { status: 401, statusText: 'Unauthorized' },
    );

    expect(authService.isAuthenticated()).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });
});
