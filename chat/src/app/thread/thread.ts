import { Component, inject } from '@angular/core';
import { ChatStore } from '../chat-store';
import type { AssetCard, EventCard, ListCard } from '../mock/conversation';
import { ActionCard } from './action-card';
import { DataCard } from './data-card';
import { GraphCard } from './graph-card';

@Component({
  selector: 'app-thread',
  imports: [ActionCard, DataCard, GraphCard],
  template: ` <div class="messages">
    @for (m of store.messages(); track m.id) {
      @switch (m.kind) {
        @case ('text') {
          <div
            class="bubble"
            [class.you]="m.from === 'you'"
            [class.pending]="m.pending"
            [class.failed]="m.failed"
          >
            @if (m.pending) {
              <span class="spinner" aria-label="Sending…"></span>
            } @else {
              <p>{{ m.text }}</p>
              @if (m.links?.length) {
                <div class="links">
                  @for (link of m.links; track link) {
                    <a [href]="link" target="_blank" rel="noopener">{{ link }}</a>
                  }
                </div>
              }
              @if (m.from === 'ai' && m.provider && m.model) {
                <div class="answered-by">{{ m.provider }} · {{ m.model }}</div>
              }
            }
          </div>
        }
        @case ('action') {
          <app-action-card [message]="m" />
        }
        @case ('graph') {
          <app-graph-card [message]="m" />
        }
        @default {
          <app-data-card [message]="asData(m)" />
        }
      }
    }
  </div>`,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-height: 0;
      overflow-y: auto;
    }
    .messages {
      display: grid;
      gap: 0.75rem;
      padding: 1rem;
    }
    .bubble {
      max-width: 70%;
      padding: 0.6rem 0.9rem;
      border-radius: 14px;
      background: var(--p-surface-100);
      margin: 0;
    }
    .bubble p {
      margin: 0;
    }
    .bubble.you {
      margin-left: auto;
      background: var(--sneat-accent);
      color: #fff;
    }
    .bubble.failed {
      background: var(--p-red-100, #fee2e2);
      color: var(--p-red-700, #b91c1c);
    }
    .links {
      margin-top: 0.4rem;
      display: grid;
      gap: 0.2rem;
    }
    .links a {
      font-size: 0.85em;
      word-break: break-all;
    }
    .answered-by {
      margin-top: 0.3rem;
      font-size: 0.75em;
      opacity: 0.6;
    }
    .spinner {
      display: inline-block;
      width: 1em;
      height: 1em;
      border: 2px solid currentColor;
      border-right-color: transparent;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
})
export class Thread {
  readonly store = inject(ChatStore);
  asData(m: EventCard | ListCard | AssetCard) {
    return m;
  }
}
