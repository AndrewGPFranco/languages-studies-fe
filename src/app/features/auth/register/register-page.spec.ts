import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { I18nService } from '../../../core/services/i18n.service';
import { RegisterPage } from './register-page';

describe('RegisterPage', () => {
  let httpTesting: HttpTestingController;
  let i18n: I18nService;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [RegisterPage],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpTesting = TestBed.inject(HttpTestingController);
    i18n = TestBed.inject(I18nService);
    i18n.setLocale('pt-BR');
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should enforce username/email/password validation and display 409 detail on conflict', async () => {
    const fixture = TestBed.createComponent(RegisterPage);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const submitBtn = element.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    const usernameInput = element.querySelector<HTMLInputElement>('#register-username')!;
    const emailInput = element.querySelector<HTMLInputElement>('#register-email')!;
    const passwordInput = element.querySelector<HTMLInputElement>('#register-password')!;

    // Invalid username with space keeps submit disabled
    usernameInput.value = 'invalid user';
    usernameInput.dispatchEvent(new Event('input'));
    emailInput.value = 'andrew@example.com';
    emailInput.dispatchEvent(new Event('input'));
    passwordInput.value = 'secret123';
    passwordInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(submitBtn.disabled).toBe(true);

    // Valid username enables submit
    usernameInput.value = 'andrew_dev';
    usernameInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(submitBtn.disabled).toBe(false);

    element.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const req = httpTesting.expectOne('/api/v1/auth/register');
    expect(req.request.body).toEqual({
      username: 'andrew_dev',
      email: 'andrew@example.com',
      password: 'secret123',
    });
    req.flush(
      {
        type: 'about:blank',
        title: 'Conflict',
        status: 409,
        detail: 'Usuário já cadastrado.',
      },
      { status: 409, statusText: 'Conflict' },
    );
    await fixture.whenStable();

    expect(element.querySelector('.error-banner')?.textContent).toContain('Usuário já cadastrado.');
  });
});
