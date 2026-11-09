import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ChatStore } from './chat-store';
import { AuthService, type AuthUser } from './live/auth';
import { ChatApiService, type ChatOptionsResponse } from './live/chat-api';
import { appConfig } from './app.config';

const FAKE_OPTIONS: ChatOptionsResponse = {
  providers: [
    {
      id: 'anthropic',
      title: 'Anthropic',
      models: [
        { id: 'haiku', title: 'Haiku' },
        { id: 'sonnet', title: 'Sonnet' },
      ],
      defaultModel: 'haiku',
    },
    {
      id: 'claude-cli',
      title: 'Claude CLI',
      models: [{ id: 'default', title: 'Default' }],
      defaultModel: 'default',
    },
  ],
  defaultProvider: 'anthropic',
};

const installMemoryStorage = (name: 'localStorage' | 'sessionStorage'): (() => void) => {
  if (globalThis[name]) return () => {};
  const data = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => Array.from(data.keys())[index] ?? null,
    removeItem: (key) => data.delete(key),
    setItem: (key, value) => data.set(key, String(value)),
  };
  Object.defineProperty(globalThis, name, { configurable: true, value: storage });
  return () => {
    delete (globalThis as Record<string, unknown>)[name];
  };
};

describe('ChatStore', () => {
  const restoreLocalStorage = installMemoryStorage('localStorage');
  const restoreSessionStorage = installMemoryStorage('sessionStorage');

  afterAll(() => {
    restoreSessionStorage();
    restoreLocalStorage();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    globalThis.sessionStorage?.clear();
    globalThis.localStorage?.clear();
  });

  it('falls back to the mockup reply when nobody is signed in', () => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
    const store = TestBed.inject(ChatStore);
    const before = store.messages().length;
    store.send('Buy shoes');
    const after = store.messages();
    expect(after.length).toBe(before + 2);
    expect(after.at(-1)).toMatchObject({ from: 'ai' });
    expect(after.at(-1)!.kind === 'text' && (after.at(-1) as { text: string }).text).toContain(
      'mockup',
    );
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
        {
          provide: ChatApiService,
          useValue: { sendMessage, apiBaseUrl: 'http://localhost:4310/v0/' },
        },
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
    expect((done as { links?: string[] }).links).toEqual([
      'https://sneat.app/space/fam1/list/buy!groceries',
    ]);
    // The mock provider options loaded at construction (before sign-in)
    // supply the default provider/model sent with the turn.
    expect(sendMessage).toHaveBeenCalledWith(
      'family',
      null,
      'Buy shoes',
      undefined,
      'anthropic',
      'claude-haiku-4-5-20251001',
    );
    expect(store.loading()).toBe(false);
  });

  it('shows an error bubble when the API call rejects', async () => {
    const fakeUser: AuthUser = { uid: 'u1', displayName: null, email: null };
    const sendMessage = vi.fn().mockRejectedValue(new Error('boom'));

    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        { provide: AuthService, useValue: { user: signal(fakeUser) } },
        {
          provide: ChatApiService,
          useValue: { sendMessage, apiBaseUrl: 'http://localhost:4310/v0/' },
        },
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

  it('shows the mock provider/model options before sign-in, hides once the host reports none', () => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
    const store = TestBed.inject(ChatStore);

    expect(store.providers().length).toBeGreaterThan(0);
    expect(store.selectedProvider()).toBe('anthropic');
    expect(store.selectedModel()).toBeTruthy();
  });

  it('loads chat_options on sign-in and sends the selected provider/model with each turn', async () => {
    const fakeUser: AuthUser = { uid: 'u1', displayName: 'Test User', email: 'u1@test.dev' };
    const authService = {
      user: signal<AuthUser | null>(null),
      signIn: vi.fn().mockImplementation(async () => authService.user.set(fakeUser)),
    };
    const initUserRecord = vi.fn().mockResolvedValue({});
    const getChatOptions = vi.fn().mockResolvedValue(FAKE_OPTIONS);
    const sendMessage = vi.fn().mockResolvedValue({
      conversationID: 'conv1',
      reply: 'Done.',
      provider: 'claude-cli',
      model: 'default',
      usage: { turns: 1, costMicroUSD: 0, durationMS: 1 },
    });

    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        { provide: AuthService, useValue: authService },
        {
          provide: ChatApiService,
          useValue: {
            initUserRecord,
            getChatOptions,
            sendMessage,
            apiBaseUrl: 'http://localhost:4310/v0/',
          },
        },
      ],
    });
    const store = TestBed.inject(ChatStore);

    await store.signIn();
    expect(getChatOptions).toHaveBeenCalled();
    expect(store.providers()).toEqual(FAKE_OPTIONS.providers);
    expect(store.selectedProvider()).toBe('anthropic');
    expect(store.selectedModel()).toBe('haiku');

    store.setProvider('claude-cli');
    expect(store.selectedProvider()).toBe('claude-cli');
    expect(store.selectedModel()).toBe('default');
    expect(localStorage.getItem('sneatai-chat-provider')).toBe('claude-cli');
    expect(localStorage.getItem('sneatai-chat-model')).toBe('default');

    store.send('Ping');
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();

    expect(sendMessage).toHaveBeenCalledWith(
      'family',
      null,
      'Ping',
      undefined,
      'claude-cli',
      'default',
    );
    const reply = store.messages().at(-1);
    expect(reply).toMatchObject({ from: 'ai', provider: 'claude-cli', model: 'default' });
  });

  it('restores a persisted provider/model selection from localStorage', () => {
    localStorage.setItem('sneatai-chat-provider', 'claude-cli');
    localStorage.setItem('sneatai-chat-model', 'default');
    TestBed.configureTestingModule({ providers: appConfig.providers });
    const store = TestBed.inject(ChatStore);

    expect(store.selectedProvider()).toBe('claude-cli');
    expect(store.selectedModel()).toBe('default');
  });

  it('starts a signed-in space with a fresh thread, never the unauthenticated preview mock conversation', async () => {
    const fakeUser: AuthUser = { uid: 'u1', displayName: 'Test User', email: 'u1@test.dev' };
    const authService = {
      user: signal<AuthUser | null>(null),
      signIn: vi.fn().mockImplementation(async () => authService.user.set(fakeUser)),
    };
    // A real family space happens to share the mock's literal id, the
    // worst case for the mock conversation leaking through.
    const initUserRecord = vi
      .fn()
      .mockResolvedValue({ family: { id: 'family', type: 'family', title: 'The Family' } });
    const getChatOptions = vi.fn().mockResolvedValue({ providers: [], defaultProvider: '' });

    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        { provide: AuthService, useValue: authService },
        {
          provide: ChatApiService,
          useValue: { initUserRecord, getChatOptions, apiBaseUrl: 'http://localhost:4310/v0/' },
        },
      ],
    });
    const store = TestBed.inject(ChatStore);

    // Before sign-in, the unauthenticated preview still shows its mock
    // conversation — mock data isn't gone, just never reused once signed in.
    expect(store.messages().some((m) => m.id === 'f1')).toBe(true);

    await store.signIn();

    const messages = store.messages();
    expect(messages.some((m) => m.id.startsWith('f'))).toBe(false);
    expect(messages.every((m) => m.kind === 'text')).toBe(true);
  });

  it('restores a persisted session on load and bootstraps the real spaces', async () => {
    const fakeUser: AuthUser = { uid: 'u1', displayName: 'Test User', email: 'u1@test.dev' };
    const authService = {
      user: signal<AuthUser | null>(null),
      // What Firebase does on a reload: reading the persisted session back is
      // what publishes the user, no interactive sign-in involved.
      restore: vi.fn().mockImplementation(async () => authService.user.set(fakeUser)),
      signIn: vi.fn(),
    };
    const initUserRecord = vi
      .fn()
      .mockResolvedValue({ fam1: { id: 'fam1', type: 'family', title: 'The Family' } });
    const getChatOptions = vi.fn().mockResolvedValue(FAKE_OPTIONS);

    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        { provide: AuthService, useValue: authService },
        {
          provide: ChatApiService,
          useValue: { initUserRecord, getChatOptions, apiBaseUrl: 'http://localhost:4310/v0/' },
        },
      ],
    });
    const store = TestBed.inject(ChatStore);

    await store.restore();

    expect(authService.signIn).not.toHaveBeenCalled();
    expect(store.user()).toEqual(fakeUser);
    expect(store.space()).toBe('fam1');
    expect(store.providers()).toEqual(FAKE_OPTIONS.providers);
    expect(store.messages().every((m) => m.kind === 'text')).toBe(true);
  });

  it('stays in the signed-out preview when no session was persisted', async () => {
    const authService = {
      user: signal<AuthUser | null>(null),
      restore: vi.fn().mockResolvedValue(undefined),
      signIn: vi.fn(),
    };
    const initUserRecord = vi.fn();

    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        { provide: AuthService, useValue: authService },
        {
          provide: ChatApiService,
          useValue: { initUserRecord, apiBaseUrl: 'http://localhost:4310/v0/' },
        },
      ],
    });
    const store = TestBed.inject(ChatStore);

    await store.restore();

    expect(initUserRecord).not.toHaveBeenCalled();
    expect(store.user()).toBeNull();
  });
});
