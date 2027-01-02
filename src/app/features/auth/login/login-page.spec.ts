import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { I18nService } from '../../../core/services/i18n.service';
import { LoginPage } from './login-page';

describe('LoginPage', () => {
  let httpTesting: HttpTestingController;
  let i18n: I18nService;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
    i18n = TestBed.inject(I18nService);
    i18n.setLocale('pt-BR');
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should display RFC 7807 detail message on 401 login error', async () => {
    const fixture = TestBed.createComponent(LoginPage);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const identifierInput = element.querySelector<HTMLInputElement>('#login-identifier')!;
    const passwordInput = element.querySelector<HTMLInputElement>('#login-password')!;

    identifierInput.value = 'andrew@example.com';
    identifierInput.dispatchEvent(new Event('input'));
    passwordInput.value = 'wrongpass';
    passwordInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    element.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const req = httpTesting.expectOne('/api/v1/auth/login');
    expect(req.request.body).toEqual({
      username: 'andrew@example.com',
      password: 'wrongpass',
    });
    req.flush(
      {
        type: 'about:blank',
        title: 'Unauthorized',
        status: 401,
        detail: 'Credenciais inválidas.',
      },
      { status: 401, statusText: 'Unauthorized' },
    );
    await fixture.whenStable();

    expect(element.querySelector('.error-banner')?.textContent).toContain('Credenciais inválidas.');
  });
});
