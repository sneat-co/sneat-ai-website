import { TestBed } from '@angular/core/testing';
import { Thread } from './thread';
import { appConfig } from '../app.config';

describe('Thread', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [Thread], providers: appConfig.providers }));

  it('renders the family thread: a you-bubble, an action card, a graph card and data cards', () => {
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
});
