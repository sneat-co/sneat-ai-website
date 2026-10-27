import { Injectable, computed, signal } from '@angular/core';
import {
  CONVERSATIONS,
  INITIAL_AUTH_MESSAGE,
  MODELS,
  type Message,
  type ScopeId,
  type SpaceId,
  type TextMessage,
} from './mock/conversation';

export interface ChatUser {
  name: string;
  email: string;
  provider: string;
}

@Injectable({ providedIn: 'root' })
export class ChatStore {
  readonly isPreview = signal<boolean>(false);
  readonly isSignedIn = signal<boolean>(false);
  readonly currentUser = signal<ChatUser | null>(null);

  readonly space = signal<SpaceId>('family');
  private readonly previewConversations = signal<Record<SpaceId, Message[]>>(
    structuredClone(CONVERSATIONS),
  );
  private readonly liveConversations = signal<Record<SpaceId, Message[]>>(
    this.createInitialLiveConversations(),
  );

  readonly messages = computed(() => {
    if (this.isPreview()) {
      return this.previewConversations()[this.space()];
    }
    return this.liveConversations()[this.space()];
  });

  readonly scopes = signal<Record<ScopeId, boolean>>({
    contacts: true,
    calendar: true,
    lists: true,
    budget: true,
    assets: false,
  });
  readonly model = signal<string>(MODELS[0]);

  constructor() {
    this.restoreUser();
  }

  private createInitialLiveConversations(): Record<SpaceId, Message[]> {
    return {
      family: [{ ...INITIAL_AUTH_MESSAGE }],
      private: [{ ...INITIAL_AUTH_MESSAGE }],
      work: [{ ...INITIAL_AUTH_MESSAGE }],
    };
  }

  private restoreUser() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const saved = localStorage.getItem('sneat_chat_user');
        if (saved) {
          const u = JSON.parse(saved) as ChatUser;
          if (u && u.provider) {
            this.currentUser.set(u);
            this.isSignedIn.set(true);
            this.appendSignedInWelcome(u.provider);
          }
        }
      } catch {
        // Ignore storage or parsing errors
      }
    }
  }

  setPreview(preview: boolean) {
    this.isPreview.set(preview);
  }

  signIn(providerId: string, providerName: string, customEmail?: string) {
    const email =
      customEmail?.trim() ||
      (providerId === 'telegram'
        ? '@alex'
        : `alex@${providerId === 'google' ? 'gmail.com' : providerId === 'apple' ? 'icloud.com' : providerId === 'github' ? 'github.com' : providerId === 'microsoft' ? 'outlook.com' : 'sneat.ai'}`);

    const user: ChatUser = {
      name: 'Alex',
      email,
      provider: providerName,
    };
    this.currentUser.set(user);
    this.isSignedIn.set(true);

    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem('sneat_chat_user', JSON.stringify(user));
      } catch {
        // Ignore storage errors
      }
    }

    this.appendSignedInWelcome(providerName);
  }

  private appendSignedInWelcome(providerName: string) {
    const welcomeMsg: TextMessage = {
      id: `w-${Date.now()}`,
      kind: 'text',
      from: 'ai',
      text: `You're signed in with ${providerName}! How can I help you today?`,
    };
    this.liveConversations.update((all) => ({
      ...all,
      [this.space()]: [...all[this.space()], welcomeMsg],
    }));
  }

  signOut() {
    this.isSignedIn.set(false);
    this.currentUser.set(null);
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.removeItem('sneat_chat_user');
      } catch {
        // Ignore storage errors
      }
    }
    this.liveConversations.set(this.createInitialLiveConversations());
  }

  private patch(id: string, fn: (m: Message) => Message) {
    const target = this.isPreview() ? this.previewConversations : this.liveConversations;
    target.update((all) => ({
      ...all,
      [this.space()]: all[this.space()].map((m) => (m.id === id ? fn(m) : m)),
    }));
  }

  confirm(id: string) {
    this.patch(id, (m) => (m.kind === 'action' ? { ...m, state: 'confirmed' } : m));
  }

  cancel(id: string) {
    this.patch(id, (m) => (m.kind === 'action' ? { ...m, state: 'cancelled' } : m));
  }

  send(text: string) {
    const t = text.trim();
    if (!t) return;
    if (!this.isPreview() && !this.isSignedIn()) return;

    const id = `u${Date.now()}`;
    const target = this.isPreview() ? this.previewConversations : this.liveConversations;
    const aiResponseText = this.isPreview()
      ? 'This is a mockup. In the product this becomes a typed action you confirm.'
      : `Got it. In Sneat Chat, this will propose a confirmable action for your ${this.space()} Space.`;

    target.update((all) => ({
      ...all,
      [this.space()]: [
        ...all[this.space()],
        { id, kind: 'text', from: 'you', text: t },
        { id: `${id}-ai`, kind: 'text', from: 'ai', text: aiResponseText },
      ],
    }));
  }
}
