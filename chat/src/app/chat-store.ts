import { Injectable, computed, signal } from '@angular/core';
import { CONVERSATIONS, type Message, type ScopeId, type SpaceId, MODELS } from './mock/conversation';

@Injectable({ providedIn: 'root' })
export class ChatStore {
  readonly space = signal<SpaceId>('family');
  private readonly all = signal<Record<SpaceId, Message[]>>(structuredClone(CONVERSATIONS));
  readonly messages = computed(() => this.all()[this.space()]);
  readonly scopes = signal<Record<ScopeId, boolean>>({ contacts: true, calendar: true, lists: true, budget: true, assets: false });
  readonly model = signal<string>(MODELS[0]);

  private patch(id: string, fn: (m: Message) => Message) {
    this.all.update((all) => ({ ...all, [this.space()]: all[this.space()].map((m) => (m.id === id ? fn(m) : m)) }));
  }
  confirm(id: string) { this.patch(id, (m) => (m.kind === 'action' ? { ...m, state: 'confirmed' } : m)); }
  cancel(id: string) { this.patch(id, (m) => (m.kind === 'action' ? { ...m, state: 'cancelled' } : m)); }
  send(text: string) {
    const t = text.trim(); if (!t) return;
    const id = `u${Date.now()}`;
    this.all.update((all) => ({ ...all, [this.space()]: [...all[this.space()], { id, kind: 'text', from: 'you', text: t }, { id: `${id}-ai`, kind: 'text', from: 'ai', text: 'This is a mockup. In the product this becomes a typed action you confirm.' }] }));
  }
}
