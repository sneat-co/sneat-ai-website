import { Injectable, computed, inject, signal } from '@angular/core';
import {
  CONVERSATIONS,
  MOCK_CHAT_OPTIONS,
  SPACES,
  type Message,
  type ScopeId,
  type SpaceId,
} from './mock/conversation';
import { AuthService, type AuthUser } from './live/auth';
import {
  ChatApiService,
  type ChatOptionsResponse,
  type ChatProviderOption,
  type SpaceBrief,
} from './live/chat-api';

const CONVERSATION_ID_STORAGE_PREFIX = 'sneatai-chat-conversation:';
const PROVIDER_STORAGE_KEY = 'sneatai-chat-provider';
const MODEL_STORAGE_KEY = 'sneatai-chat-model';

/** What a real, signed-in space's thread starts with — never the
 * unauthenticated preview's canned mock conversation. */
const SIGNED_IN_WELCOME: Message[] = [
  {
    id: 'welcome',
    kind: 'text',
    from: 'ai',
    text: "You're signed in. Ask anything, or forward something to get started.",
  },
];

function readLocalStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocalStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // localStorage unavailable (private mode, etc.) — selection just won't persist across reloads.
  }
}

@Injectable({ providedIn: 'root' })
export class ChatStore {
  private readonly authService = inject(AuthService);
  private readonly api = inject(ChatApiService);

  readonly space = signal<SpaceId>('family');
  private readonly all = signal<Record<SpaceId, Message[]>>(structuredClone(CONVERSATIONS));
  readonly messages = computed(() => this.all()[this.space()] ?? []);
  readonly scopes = signal<Record<ScopeId, boolean>>({
    contacts: true,
    calendar: true,
    lists: true,
    budget: true,
    assets: false,
  });

  /** The providers/models the caller may choose from. Empty when the host
   * offers no choice (or before options have loaded) — the picker hides then. */
  readonly providers = signal<ChatProviderOption[]>([]);
  readonly selectedProvider = signal<string | null>(null);
  readonly selectedModel = signal<string | null>(null);

  /** Loads the mock provider list for the unauthenticated preview so the
   * picker has something to demo before sign-in; signIn() replaces this
   * with the real chat_options response. */
  constructor() {
    this.applyChatOptions(MOCK_CHAT_OPTIONS);
  }

  private applyChatOptions(options: ChatOptionsResponse) {
    this.providers.set(options.providers);
    if (!options.providers.length) {
      this.selectedProvider.set(null);
      this.selectedModel.set(null);
      return;
    }
    const storedProvider = readLocalStorage(PROVIDER_STORAGE_KEY);
    const provider =
      options.providers.find((p) => p.id === storedProvider) ??
      options.providers.find((p) => p.id === options.defaultProvider) ??
      options.providers[0];
    const storedModel = readLocalStorage(MODEL_STORAGE_KEY);
    const model =
      provider.models.find((m) => m.id === storedModel) ??
      provider.models.find((m) => m.id === provider.defaultModel) ??
      provider.models[0];
    this.selectedProvider.set(provider.id);
    this.selectedModel.set(model?.id ?? null);
  }

  /** Called by the picker when the caller changes provider; resets the
   * model to that provider's default and persists both. */
  setProvider(providerId: string) {
    const provider = this.providers().find((p) => p.id === providerId);
    if (!provider) return;
    this.selectedProvider.set(provider.id);
    const model = provider.models.find((m) => m.id === provider.defaultModel) ?? provider.models[0];
    this.selectedModel.set(model?.id ?? null);
    writeLocalStorage(PROVIDER_STORAGE_KEY, provider.id);
    if (model) writeLocalStorage(MODEL_STORAGE_KEY, model.id);
  }

  setModel(modelId: string) {
    this.selectedModel.set(modelId);
    writeLocalStorage(MODEL_STORAGE_KEY, modelId);
  }

  /** The signed-in user, or null before sign-in / in preview mode. */
  readonly user = computed<AuthUser | null>(() => this.authService.user());
  /** True while a real chat_send/init_user_record call is in flight. */
  readonly loading = signal(false);
  /** The last live-call error, or null. */
  readonly error = signal<string | null>(null);
  /** The caller's real spaces, once signIn() has bootstrapped them; empty
   * (mock spaces shown instead) before sign-in. */
  readonly liveSpaces = signal<{ id: string; type: string; title?: string }[]>([]);

  private readonly conversationIds = new Map<SpaceId, string>();

  private convStorageKey(spaceId: SpaceId): string {
    return `${CONVERSATION_ID_STORAGE_PREFIX}${spaceId}`;
  }

  private conversationIdFor(spaceId: SpaceId): string | null {
    const cached = this.conversationIds.get(spaceId);
    if (cached) return cached;
    try {
      return sessionStorage.getItem(this.convStorageKey(spaceId));
    } catch {
      return null;
    }
  }

  private rememberConversationId(spaceId: SpaceId, conversationId: string) {
    this.conversationIds.set(spaceId, conversationId);
    try {
      sessionStorage.setItem(this.convStorageKey(spaceId), conversationId);
    } catch {
      // sessionStorage unavailable (private mode, etc.) — in-memory map still works for this tab.
    }
  }

  private patch(id: string, fn: (m: Message) => Message) {
    this.all.update((all) => ({
      ...all,
      [this.space()]: all[this.space()].map((m) => (m.id === id ? fn(m) : m)),
    }));
  }
  private append(msg: Message) {
    this.all.update((all) => ({ ...all, [this.space()]: [...(all[this.space()] ?? []), msg] }));
  }

  confirm(id: string) {
    this.patch(id, (m) => (m.kind === 'action' ? { ...m, state: 'confirmed' } : m));
  }
  cancel(id: string) {
    this.patch(id, (m) => (m.kind === 'action' ? { ...m, state: 'cancelled' } : m));
  }

  /** Signs the user in, then bootstraps their real spaces and switches to
   * the first family space (falling back to the first space of any type). */
  async signIn(): Promise<void> {
    this.error.set(null);
    await this.authService.signIn();
    if (!this.authService.user()) return;
    await this.bootstrap();
  }

  /**
   * Picks up a session persisted from an earlier visit, so a reload lands the
   * user back in their own spaces instead of the signed-out preview. Silent
   * when nobody is signed in.
   */
  async restore(): Promise<void> {
    await this.authService.restore();
    if (!this.authService.user()) return;
    this.error.set(null);
    await this.bootstrap();
  }

  /** Loads the signed-in caller's spaces and provider options. Shared by the
   * interactive sign-in and the silent restore on page load. */
  private async bootstrap(): Promise<void> {
    try {
      const spaces = await this.api.initUserRecord();
      const entries = Object.entries(spaces).map(([id, brief]: [string, SpaceBrief]) => ({
        id,
        type: brief.type,
        title: brief.title,
      }));
      this.liveSpaces.set(entries);
      const family = entries.find((s) => s.type === 'family') ?? entries[0];
      if (family) {
        this.space.set(family.id);
        // Always start a real space's thread fresh — never fall through to
        // the unauthenticated preview's mock conversation, even if the
        // server-assigned id happens to collide with a mock literal.
        this.all.update((all) => ({ ...all, [family.id]: [...SIGNED_IN_WELCOME] }));
      }
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Could not load your spaces');
    }
    try {
      const options = await this.api.getChatOptions();
      this.applyChatOptions(options);
    } catch {
      // Provider/model choice is a prototyping nicety — a host that doesn't
      // support it yet (or a transient failure) just leaves the picker
      // hidden rather than blocking sign-in.
      this.applyChatOptions({ providers: [], defaultProvider: '' });
    }
  }

  async signOut(): Promise<void> {
    await this.authService.signOut();
    this.liveSpaces.set([]);
    this.space.set(SPACES[0].id);
    this.applyChatOptions(MOCK_CHAT_OPTIONS);
  }

  /** Sends text as a real turn to the signed-in space's conversation. Falls
   * back to the mockup's canned reply when nobody is signed in, so the
   * unauthenticated preview behaves exactly as before. */
  send(text: string) {
    const t = text.trim();
    if (!t) return;
    const spaceId = this.space();
    const userMsgId = `u${Date.now()}`;
    this.append({ id: userMsgId, kind: 'text', from: 'you', text: t });

    const user = this.authService.user();
    if (!user) {
      this.append({
        id: `${userMsgId}-ai`,
        kind: 'text',
        from: 'ai',
        text: 'This is a mockup. Sign in (top right) to talk to the real Sneat.ai agent.',
      });
      return;
    }

    const replyId = `${userMsgId}-ai`;
    this.append({ id: replyId, kind: 'text', from: 'ai', text: '', pending: true });
    this.loading.set(true);
    this.error.set(null);

    this.api
      .sendMessage(
        spaceId,
        this.conversationIdFor(spaceId),
        t,
        undefined,
        this.selectedProvider() ?? undefined,
        this.selectedModel() ?? undefined,
      )
      .then((resp) => {
        this.rememberConversationId(spaceId, resp.conversationID);
        this.patch(replyId, (m) =>
          m.kind === 'text'
            ? {
                ...m,
                text: resp.reply,
                links: resp.links,
                pending: false,
                provider: resp.provider,
                model: resp.model,
                usage: resp.usage,
              }
            : m,
        );
      })
      .catch((e) => {
        const message = e instanceof Error ? e.message : 'Something went wrong';
        this.error.set(message);
        this.patch(replyId, (m) =>
          m.kind === 'text' ? { ...m, text: `Error: ${message}`, pending: false, failed: true } : m,
        );
      })
      .finally(() => this.loading.set(false));
  }
}
