import { TestBed } from '@angular/core/testing';
import { Thread } from './thread';
import { ChatStore } from '../chat-store';
import { appConfig } from '../app.config';

describe('Thread', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [Thread], providers: appConfig.providers }));

  it('renders the family thread in preview mode: a you-bubble, an action card, a graph card and data cards', () => {
    const store = TestBed.inject(ChatStore);
    store.setPreview(true);
    const f = TestBed.createComponent(Thread);
    f.detectChanges();
    const text = (f.nativeElement as HTMLElement).textContent ?? '';

    const bubbleYou = f.nativeElement.querySelector('.bubble.you');
    expect(bubbleYou).toBeTruthy();

    const actionCard = f.nativeElement.querySelector('app-action-card');
    expect(actionCard).toBeTruthy();
    expect(actionCard!.textContent).toContain('Send 3 messages');

    const graphCard = f.nativeElement.querySelector('app-graph-card');
    expect(graphCard).toBeTruthy();
    expect(graphCard!.textContent).toContain('Anna');

    const dataCards = Array.from(f.nativeElement.querySelectorAll('app-data-card')) as HTMLElement[];
    expect(dataCards.length).toBeGreaterThanOrEqual(3);
    expect(text).toContain('Dentist · Leo');
    expect(text).toContain('Groceries');
    expect(text).toContain('Boiler');
  });

  it('renders sign-in message with inline buttons on live /chat/', () => {
    const store = TestBed.inject(ChatStore);
    store.setPreview(false);
    store.signOut();
    const f = TestBed.createComponent(Thread);
    f.detectChanges();

    const authCard = f.nativeElement.querySelector('app-auth-card');
    expect(authCard).toBeTruthy();
    expect(authCard!.textContent).toContain('Sign in');
    expect(authCard!.textContent).toContain('Google');
    expect(authCard!.textContent).toContain('Apple');
  });
});
