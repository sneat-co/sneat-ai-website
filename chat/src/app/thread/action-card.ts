import { Component, computed, inject, input } from '@angular/core';
import { Card } from 'primeng/card';
import { Button } from 'primeng/button';
import { Tag } from 'primeng/tag';
import { ChatStore } from '../chat-store';
import type { ActionMessage } from '../mock/conversation';

@Component({
  selector: 'app-action-card', imports: [Card, Button, Tag],
  template: `
    <p-card class="action" [class.done]="current().state !== 'proposed'">
      <ng-template #title><span>{{ current().title }}</span>
        <p-tag [value]="label()" [severity]="current().state === 'confirmed' ? 'success' : current().state === 'cancelled' ? 'secondary' : 'warn'" /></ng-template>
      <p class="detail">{{ current().detail }}</p>
      @if (current().state === 'proposed') {
        <div class="actions">
          <p-button label="Confirm" icon="pi pi-check" data-action="confirm" (click)="store.confirm(current().id)" />
          <p-button label="Edit" icon="pi pi-pencil" [outlined]="true" />
          <p-button label="Cancel" icon="pi pi-times" [text]="true" severity="secondary" data-action="cancel" (click)="store.cancel(current().id)" />
        </div>
      }
    </p-card>`,
  styles: `.detail { color: var(--p-text-muted-color); } .actions { display: flex; gap: .5rem; flex-wrap: wrap; } .done { opacity: .85; }`,
})
export class ActionCard {
  readonly store = inject(ChatStore);
  readonly message = input.required<ActionMessage>();
  readonly current = computed(
    () => {
      const msg = this.message();
      if (!msg) return { id: '', kind: 'action', title: '', detail: '', state: 'proposed' } as ActionMessage;
      return (this.store.messages()?.find((m) => m?.id === msg.id) as ActionMessage | undefined) ?? msg;
    },
  );
  label() {
    const s = this.current()?.state;
    return s === 'proposed' ? 'Proposed · nothing changed yet' : s === 'confirmed' ? 'Confirmed' : 'Cancelled';
  }
}
