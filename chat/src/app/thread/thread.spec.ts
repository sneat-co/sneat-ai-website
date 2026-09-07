import { TestBed } from '@angular/core/testing';
import { Thread } from './thread';
import { appConfig } from '../app.config';
import type { ChatUsage } from '../live/chat-api';
import type { TextMessage } from '../mock/conversation';

describe('Thread', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ imports: [Thread], providers: appConfig.providers }),
  );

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

    const dataCards = Array.from(
      f.nativeElement.querySelectorAll('app-data-card'),
    ) as HTMLElement[];
    expect(dataCards.length).toBeGreaterThanOrEqual(3);
    expect(text).toContain('Dentist · Leo');
    expect(text).toContain('Groceries');
    expect(text).toContain('Boiler');
  });
});

describe('Thread usage caption', () => {
  const aiMessage = (usage: Partial<ChatUsage>, provider?: string, model?: string) =>
    ({
      id: 'a1',
      kind: 'text' as const,
      from: 'ai' as const,
      text: 'Added milk to Groceries',
      provider,
      model,
      usage: { turns: 1, costMicroUSD: 0, durationMS: 0, ...usage } as ChatUsage,
    }) satisfies TextMessage;

  it('names the provider and the total for a model turn', () => {
    TestBed.configureTestingModule({ imports: [Thread], providers: appConfig.providers });
    const t = TestBed.createComponent(Thread).componentInstance;
    const m = aiMessage(
      {
        route: 'model',
        durationMS: 1240,
        contextMS: 90,
        modelMS: 1020,
        actionMS: 110,
        inputTokens: 2688,
        outputTokens: 165,
        costMicroUSD: 42,
      },
      'zai',
      'glm-5.3-flash',
    );
    expect(t.answeredBy(m)).toBe('zai · glm-5.3-flash · 1.24 s');
    const detail = t.usageDetail(m);
    expect(detail).toContain('total 1.24 s');
    expect(detail).toContain('model 1.02 s');
    expect(detail).toContain('context + history 90 ms');
    expect(detail).toContain('validate + commit 110 ms');
    expect(detail).toContain('tokens 2688 in / 165 out');
    expect(detail).toContain('cost 42 µ$');
  });

  it('says plainly when no model was involved', () => {
    TestBed.configureTestingModule({ imports: [Thread], providers: appConfig.providers });
    const t = TestBed.createComponent(Thread).componentInstance;
    // A fast-path turn has no provider to name, and must not borrow one.
    const m = aiMessage({ route: 'fastpath', durationMS: 48, contextMS: 12, actionMS: 33 });
    expect(t.answeredBy(m)).toBe('no model needed · 48 ms');
    const detail = t.usageDetail(m);
    expect(detail).toContain('cost none');
    expect(detail).toContain('answered by a deterministic pattern');
    expect(detail).not.toContain('model 0');
  });
});
