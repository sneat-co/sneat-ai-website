import { TestBed } from '@angular/core/testing';
import { Composer } from './composer';
import { ChatStore } from '../chat-store';
import { appConfig } from '../app.config';

describe('Composer', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Composer],
      providers: appConfig.providers,
    });
  });

  it('is disabled on live /chat/ when user is not signed in', () => {
    const store = TestBed.inject(ChatStore);
    store.setPreview(false);
    store.signOut();

    const f = TestBed.createComponent(Composer);
    f.detectChanges();

    const input: HTMLInputElement = f.nativeElement.querySelector('input');
    expect(input.disabled).toBe(true);
    expect(input.placeholder).toContain('Sign in');

    const hint = f.nativeElement.querySelector('.disabled-hint');
    expect(hint).toBeTruthy();
    expect(hint.textContent).toContain('Sign in above to enable');

    // Trying to send does nothing
    store.send('Hello');
    expect(store.messages().some((m) => m.kind === 'text' && m.text === 'Hello')).toBe(false);
  });

  it('is enabled on /chat/preview even when not signed in', () => {
    const store = TestBed.inject(ChatStore);
    store.setPreview(true);
    store.signOut();

    const f = TestBed.createComponent(Composer);
    f.detectChanges();

    const input: HTMLInputElement = f.nativeElement.querySelector('input');
    expect(input.disabled).toBe(false);
    expect(input.placeholder).toBe('Message Sneat Chat…');

    const hint = f.nativeElement.querySelector('.disabled-hint');
    expect(hint).toBeNull();
  });

  it('becomes enabled on live /chat/ once user signs in', () => {
    const store = TestBed.inject(ChatStore);
    store.setPreview(false);
    store.signOut();

    const f = TestBed.createComponent(Composer);
    f.detectChanges();

    expect(f.componentInstance.isDisabled()).toBe(true);

    store.signIn('google', 'Google');
    f.detectChanges();

    expect(f.componentInstance.isDisabled()).toBe(false);
    const input: HTMLInputElement = f.nativeElement.querySelector('input');
    expect(input.disabled).toBe(false);
    expect(input.placeholder).toBe('Message Sneat Chat…');

    // Can now send messages
    store.send('Hello Sneat');
    expect(store.messages().some((m) => m.kind === 'text' && m.text === 'Hello Sneat')).toBe(true);
  });
});
