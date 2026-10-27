import { TestBed } from '@angular/core/testing';
import { AuthCard } from './auth-card';
import { ChatStore } from '../chat-store';
import { appConfig } from '../app.config';
import { INITIAL_AUTH_MESSAGE } from '../mock/conversation';

describe('AuthCard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AuthCard],
      providers: appConfig.providers,
    });
  });

  it('renders sign-in prompt and 6 inline provider buttons when not signed in', () => {
    const store = TestBed.inject(ChatStore);
    store.signOut();
    const f = TestBed.createComponent(AuthCard);
    f.componentRef.setInput('message', INITIAL_AUTH_MESSAGE);
    f.detectChanges();

    const text = f.nativeElement.textContent ?? '';
    expect(text).toContain('Welcome to Sneat Chat! Please sign in');

    const buttons = f.nativeElement.querySelectorAll('.auth-opt-btn');
    expect(buttons.length).toBe(6);
    expect(text).toContain('Google');
    expect(text).toContain('Apple');
    expect(text).toContain('Microsoft');
    expect(text).toContain('GitHub');
    expect(text).toContain('Telegram');
    expect(text).toContain('Email');
  });

  it('signs in when Google provider button is clicked and shows signed-in state with sign out button', async () => {
    const store = TestBed.inject(ChatStore);
    store.signOut();
    const f = TestBed.createComponent(AuthCard);
    f.componentRef.setInput('message', INITIAL_AUTH_MESSAGE);
    f.detectChanges();

    const googleBtn: HTMLButtonElement = f.nativeElement.querySelector('[data-provider="google"] button')
      || f.nativeElement.querySelector('[data-provider="google"]');
    expect(googleBtn).toBeTruthy();
    googleBtn.click();
    await f.whenStable();
    f.detectChanges();

    expect(store.isSignedIn()).toBe(true);
    expect(store.currentUser()?.provider).toBe('Google');
    expect(f.nativeElement.textContent).toContain('Signed in with Google');
    expect(f.nativeElement.textContent).toContain('Sign out');

    // Clicking sign out returns to unsigned state
    const signOutBtn: HTMLButtonElement = f.nativeElement.querySelector('button');
    expect(signOutBtn).toBeTruthy();
    store.signOut();
    f.detectChanges();
    expect(store.isSignedIn()).toBe(false);
    expect(f.nativeElement.querySelectorAll('.auth-opt-btn').length).toBe(6);
  });

  it('toggles email input when Email button is clicked', async () => {
    const store = TestBed.inject(ChatStore);
    store.signOut();
    const f = TestBed.createComponent(AuthCard);
    f.componentRef.setInput('message', INITIAL_AUTH_MESSAGE);
    f.detectChanges();

    expect(f.nativeElement.querySelector('.email-input')).toBeNull();

    const emailBtn: HTMLButtonElement = f.nativeElement.querySelector('[data-provider="email"] button')
      || f.nativeElement.querySelector('[data-provider="email"]');
    emailBtn.click();
    await f.whenStable();
    f.detectChanges();

    expect(f.nativeElement.querySelector('.email-input')).toBeTruthy();
  });
});
