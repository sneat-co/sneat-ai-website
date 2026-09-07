import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ChatStore } from './chat-store';
import { AuthService, type AuthUser } from './live/auth';
import { ChatApiService } from './live/chat-api';
import { appConfig } from './app.config';

describe('ChatStore', () => {
  afterEach(() => sessionStorage.clear());

  it('falls back to the mockup reply when nobody is signed in', () => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
    const store = TestBed.inject(ChatStore);
    const before = store.messages().length;
    store.send('Buy shoes');
    const after = store.messages();
    expect(after.length).toBe(before + 2);
    expect(after.at(-1)).toMatchObject({ from: 'ai' });
    expect(after.at(-1)!.kind === 'text' && (after.at(-1) as { text: string }).text).toContain('mockup');
  });

  it('calls the real chat API once signed in, shows a pending bubble, then the reply with links', async () => {
    const fakeUser: AuthUser = { uid: 'u1', displayName: 'Test User', email: 'u1@test.dev' };
    const sendMessage = vi.fn().mockResolvedValue({
      conversationID: 'conv_abc123',
      reply: 'Added shoes to your list.',
      links: ['https://sneat.app/space/fam1/list/buy!groceries'],
      usage: { turns: 1, costMicroUSD: 100, durationMS: 10 },
    });

    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        { provide: AuthService, useValue: { user: signal(fakeUser) } },
        { provide: ChatApiService, useValue: { sendMessage, apiBaseUrl: 'http://localhost:4310/v0/' } },
      ],
    });
    const store = TestBed.inject(ChatStore);

    store.send('Buy shoes');
    const pending = store.messages().at(-1);
    expect(pending).toMatchObject({ from: 'ai', pending: true });

    // Let the mocked promise resolve (.then + .finally are two more microtask hops).
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();

    const done = store.messages().at(-1);
    expect(done).toMatchObject({ from: 'ai', pending: false, text: 'Added shoes to your list.' });
    expect((done as { links?: string[] }).links).toEqual(['https://sneat.app/space/fam1/list/buy!groceries']);
    expect(sendMessage).toHaveBeenCalledWith('family', null, 'Buy shoes');
    expect(store.loading()).toBe(false);
  });

  it('shows an error bubble when the API call rejects', async () => {
    const fakeUser: AuthUser = { uid: 'u1', displayName: null, email: null };
    const sendMessage = vi.fn().mockRejectedValue(new Error('boom'));

    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        { provide: AuthService, useValue: { user: signal(fakeUser) } },
        { provide: ChatApiService, useValue: { sendMessage, apiBaseUrl: 'http://localhost:4310/v0/' } },
      ],
    });
    const store = TestBed.inject(ChatStore);

    store.send('Buy shoes');
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();

    const done = store.messages().at(-1);
    expect(done).toMatchObject({ from: 'ai', failed: true });
    expect(store.error()).toBe('boom');
  });
});
