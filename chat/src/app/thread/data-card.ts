import { Component, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Card } from 'primeng/card';
import { Chip } from 'primeng/chip';
import { Checkbox } from 'primeng/checkbox';
import { Tag } from 'primeng/tag';
import type { AssetCard, EventCard, ListCard } from '../mock/conversation';

@Component({
  selector: 'app-data-card', imports: [Card, Chip, Checkbox, Tag, FormsModule],
  template: `
    <p-card class="data">
      @switch (message().kind) {
        @case ('event') {
          <ng-template #title>{{ asEvent().data.title }}</ng-template>
          <p class="detail">{{ asEvent().data.when }}</p>
          <div class="chips">
            @for (p of asEvent().data.who; track p) { <p-chip [label]="p" /> }
          </div>
        }
        @case ('list') {
          <ng-template #title>{{ asList().data.name }}</ng-template>
          <div class="items">
            @for (item of asList().data.items; track item.text) {
              <label class="item"><p-checkbox [binary]="true" [ngModel]="item.done" [disabled]="true" />{{ item.text }}</label>
            }
          </div>
        }
        @case ('asset') {
          <ng-template #title>{{ asAsset().data.name }}</ng-template>
          <p class="detail">{{ asAsset().data.model }} · {{ asAsset().data.value }}</p>
          <p class="next">Next service: {{ asAsset().data.nextService }} <p-tag value="Proposed" severity="warn" /></p>
        }
      }
    </p-card>`,
  styles: `.detail { color: var(--p-text-muted-color); } .chips { display: flex; gap: .4rem; flex-wrap: wrap; } .items { display: grid; gap: .4rem; } .item { display: flex; gap: .5rem; align-items: center; } .next { display: flex; gap: .5rem; align-items: center; }`,
})
export class DataCard {
  readonly message = input.required<EventCard | ListCard | AssetCard>();
  asEvent() { return this.message() as EventCard; }
  asList() { return this.message() as ListCard; }
  asAsset() { return this.message() as AssetCard; }
}
