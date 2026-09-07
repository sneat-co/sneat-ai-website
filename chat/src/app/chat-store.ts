import { Injectable, computed, inject, signal } from '@angular/core';
import { CONVERSATIONS, SPACES, type Message, type ScopeId, type SpaceId, MODELS } from './mock/conversation';
import { AuthService, type AuthUser } from './live/auth';
import { ChatApiService, type SpaceBrief } from './live/chat-api';

const CONVERSATION_ID_STORAGE_PREFIX = 'sneatai-chat-conversation:';

@Injectable({ providedIn: 'root' })
export class ChatStore {
  private readonly authService = inject(AuthService);
  private readonly api = inject(ChatApiService);

  readonly space = signal<SpaceId>('family');
  private readonly all = signal<Record<SpaceId, Message[]>>(structuredClone(CONVERSATIONS));
  readonly messages = computed(() => this.all()[this.space()] ?? []);
  readonly scopes = signal<Record<ScopeId, boolean>>({ contacts: true, calendar: true, lists: true, budget: true, assets: false });
  readonly model = signal<string>(MODELS[0]);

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
    this.all.update((all) => ({ ...all, [this.space()]: all[this.space()].map((m) => (m.id === id ? fn(m) : m)) }));
  }
  private append(msg: Message) {
    this.all.update((all) => ({ ...all, [this.space()]: [...(all[this.space()] ?? []), msg] }));
  }

  confirm(id: string) { this.patch(id, (m) => (m.kind === 'action' ? { ...m, state: 'confirmed' } : m)); }
  cancel(id: string) { this.patch(id, (m) => (m.kind === 'action' ? { ...m, state: 'cancelled' } : m)); }

  /** Signs the user in, then bootstraps their real spaces and switches to
   * the first family space (falling back to the first space of any type). */
  async signIn(): Promise<void> {
    this.error.set(null);
    await this.authService.signIn();
    if (!this.authService.user()) return;
    try {
      const spaces = await this.api.initUserRecord();
      const entries = Object.entries(spaces).map(([id, brief]: [string, SpaceBrief]) => ({ id, type: brief.type, title: brief.title }));
      this.liveSpaces.set(entries);
      const family = entries.find((s) => s.type === 'family') ?? entries[0];
      if (family) {
        this.space.set(family.id);
        this.all.update((all) => (all[family.id] ? all : { ...all, [family.id]: [] }));
      }
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'Could not load your spaces');
    }
  }

  async signOut(): Promise<void> {
    await this.authService.signOut();
    this.liveSpaces.set([]);
    this.space.set(SPACES[0].id);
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
      this.append({ id: `${userMsgId}-ai`, kind: 'text', from: 'ai', text: 'This is a mockup. Sign in (top right) to talk to the real Sneat.ai agent.' });
      return;
    }

    const replyId = `${userMsgId}-ai`;
    this.append({ id: replyId, kind: 'text', from: 'ai', text: '', pending: true });
    this.loading.set(true);
    this.error.set(null);

    this.api
      .sendMessage(spaceId, this.conversationIdFor(spaceId), t)
      .then((resp) => {
        this.rememberConversationId(spaceId, resp.conversationID);
        this.patch(replyId, (m) => (m.kind === 'text' ? { ...m, text: resp.reply, links: resp.links, pending: false } : m));
      })
      .catch((e) => {
        const message = e instanceof Error ? e.message : 'Something went wrong';
        this.error.set(message);
        this.patch(replyId, (m) => (m.kind === 'text' ? { ...m, text: `Error: ${message}`, pending: false, failed: true } : m));
      })
      .finally(() => this.loading.set(false));
  }
}
