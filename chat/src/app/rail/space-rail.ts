import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Listbox } from 'primeng/listbox';
import { Tag } from 'primeng/tag';
import { ChatStore } from '../chat-store';
import { SPACES } from '../mock/conversation';

@Component({
  selector: 'app-space-rail',
  imports: [FormsModule, Listbox, Tag],
  template: `
    <p-listbox
      [options]="spaces"
      optionLabel="name"
      optionValue="id"
      [ngModel]="store.space()"
      (ngModelChange)="store.space.set($event)"
    />
    <section class="rail-section">
      <h3>Conversations</h3>
      @if (store.isPreview()) {
        <ul>
          <li>Saturday match</li>
          <li>March bills</li>
          <li>Leo's dentist</li>
        </ul>
      } @else {
        <p class="rail-empty">No conversations yet</p>
      }
    </section>
    <section class="rail-section">
      <h3>Agents</h3>
      <p-tag value="Bills" />
      <p-tag value="Assets" />
      <p-tag value="Contacts" />
    </section>
  `,
})
export class SpaceRail {
  protected readonly store = inject(ChatStore);
  protected readonly spaces = SPACES;
}
