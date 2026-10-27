import { Component, inject } from '@angular/core';
import { ChatStore } from '../chat-store';
import type { AssetCard, AuthMessage, EventCard, ListCard } from '../mock/conversation';
import { ActionCard } from './action-card';
import { DataCard } from './data-card';
import { GraphCard } from './graph-card';
import { AuthCard } from './auth-card';

@Component({
  selector: 'app-thread',
  imports: [ActionCard, DataCard, GraphCard, AuthCard],
  template: `
  <div class="messages">
    @for (m of store.messages(); track m.id) {
      @switch (m.kind) {
        @case ('text') { <p class="bubble" [class.you]="m.from === 'you'">{{ m.text }}</p> }
        @case ('action') { <app-action-card [message]="m" /> }
        @case ('graph') { <app-graph-card [message]="m" /> }
        @case ('auth') { <app-auth-card [message]="asAuth(m)" /> }
        @default { <app-data-card [message]="asData(m)" /> }
      }
    }
  </div>`,
  styles: `:host { display: flex; flex-direction: column; flex: 1; min-height: 0; overflow-y: auto; } .messages { display: grid; gap: .75rem; padding: 1rem; } .bubble { max-width: 70%; padding: .6rem .9rem; border-radius: 14px; background: var(--p-surface-100); margin: 0; } .you { margin-left: auto; background: var(--sneat-accent); color: #fff; }`,
})
export class Thread {
  readonly store = inject(ChatStore);
  asData(m: EventCard | ListCard | AssetCard) { return m; }
  asAuth(m: any): AuthMessage { return m as AuthMessage; }
}
