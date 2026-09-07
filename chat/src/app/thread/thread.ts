import { Component, inject } from '@angular/core';
import { ChatStore } from '../chat-store';
import type { AssetCard, EventCard, ListCard } from '../mock/conversation';
import { ActionCard } from './action-card';
import { DataCard } from './data-card';
import { GraphCard } from './graph-card';
import { Tooltip } from 'primeng/tooltip';
import type { TextMessage } from '../mock/conversation';

@Component({
  selector: 'app-thread',
  imports: [ActionCard, DataCard, GraphCard, Tooltip],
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
                    <a class="link-chip" [href]="link" target="_blank" rel="noopener">
                      <span class="pi pi-link"></span>{{ link }}
                    </a>
                  }
                </div>
              }
              @if (m.from === 'ai' && answeredBy(m)) {
                <div
                  class="answered-by"
                  [pTooltip]="usageDetail(m)"
                  tooltipPosition="top"
                  tooltipStyleClass="usage-tip"
                >
                  {{ answeredBy(m) }}
                </div>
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
      gap: var(--sneat-space-md, 0.75rem);
      padding: var(--sneat-space-lg, 1rem);
    }
    .bubble {
      max-width: min(70%, 70ch);
      padding: 0.65rem 0.95rem;
      border-radius: 16px;
      background: var(--p-surface-0, #fff);
      border: 1px solid var(--p-content-border-color, #e2e8f0);
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
      margin: 0;
    }
    .bubble p {
      margin: 0;
      line-height: 1.45;
    }
    .bubble.you {
      margin-left: auto;
      background: var(--sneat-accent, #2563eb);
      border-color: var(--sneat-accent-dark, #1d4ed8);
      color: #fff;
    }
    .bubble.failed {
      background: var(--p-red-50, #fef2f2);
      border-color: var(--p-red-200, #fecaca);
      color: var(--p-red-700, #b91c1c);
    }
    .links {
      margin-top: 0.5rem;
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }
    .link-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      max-width: 100%;
      padding: 0.2rem 0.55rem;
      border-radius: 999px;
      background: color-mix(in srgb, currentColor 10%, transparent);
      font-size: 0.78em;
      text-decoration: none;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .link-chip:hover {
      text-decoration: underline;
    }
    .answered-by {
      margin-top: 0.4rem;
      font-size: 0.72em;
      color: var(--p-text-muted-color);
      opacity: 0.8;
    }
    .bubble.you .answered-by {
      color: rgba(255, 255, 255, 0.75);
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

  /** The one-line caption under a reply: who answered and how long it took.
   * A fast-path turn says so plainly — there was no provider to name. */
  answeredBy(m: TextMessage): string {
    const usage = m.usage;
    const total = usage?.durationMS ? ` · ${duration(usage.durationMS)}` : '';
    if (usage?.route === 'fastpath') return `no model needed${total}`;
    if (!m.provider || !m.model) return '';
    return `${m.provider} · ${m.model}${total}`;
  }

  /** The full breakdown, shown on hover: where the time went, what the model
   * read and wrote, and what it cost. */
  usageDetail(m: TextMessage): string {
    const u = m.usage;
    if (!u) return '';
    const lines: string[] = [];
    if (u.durationMS) lines.push(`total ${duration(u.durationMS)}`);
    if (u.contextMS !== undefined) lines.push(`  context + history ${duration(u.contextMS)}`);
    if (u.modelMS) lines.push(`  model ${duration(u.modelMS)}`);
    if (u.actionMS !== undefined) lines.push(`  validate + commit ${duration(u.actionMS)}`);
    if (u.inputTokens || u.outputTokens) {
      lines.push(`tokens ${u.inputTokens ?? 0} in / ${u.outputTokens ?? 0} out`);
    }
    lines.push(u.costMicroUSD ? `cost ${cost(u.costMicroUSD)}` : 'cost none');
    if (u.route === 'fastpath') lines.push('answered by a deterministic pattern');
    return lines.join('\n');
  }
}

/** Milliseconds a person can read at a glance: "840 ms", "1.24 s". */
function duration(ms: number): string {
  return ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(2)} s`;
}

/** Micro-USD is too small to show as dollars without losing the number, so
 * anything under a cent is shown in its own unit. */
function cost(microUSD: number): string {
  return microUSD < 10000 ? `${microUSD} µ$` : `$${(microUSD / 1_000_000).toFixed(4)}`;
}
