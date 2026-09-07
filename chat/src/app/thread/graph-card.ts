import { Component, input } from '@angular/core';
import { Card } from 'primeng/card';
import type { GraphCard as GraphCardMessage } from '../mock/conversation';

@Component({
  selector: 'app-graph-card', imports: [Card],
  template: `
    <p-card class="graph">
      <ng-template #title>{{ message().data.question }}</ng-template>
      <div class="people">
        @for (p of message().data.people; track p.name) {
          <div class="person">
            <span class="name">{{ p.name }}</span>
            <span class="path">{{ p.path }}</span>
          </div>
        }
      </div>
      <p class="note">Answer cites the path through your graph.</p>
    </p-card>`,
  styles: `
    .people { display: grid; gap: .5rem; }
    .person { display: grid; gap: .1rem; }
    .name { font-weight: 600; }
    .path { color: var(--p-text-muted-color); font-family: monospace; font-size: .85rem; }
    .note { color: var(--p-text-muted-color); font-size: .85rem; margin-top: .75rem; }
  `,
})
export class GraphCard {
  readonly message = input.required<GraphCardMessage>();
}
