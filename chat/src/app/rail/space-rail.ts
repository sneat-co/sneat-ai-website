import { Component, computed, inject } from '@angular/core';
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
      [options]="spaces()"
      optionLabel="name"
      optionValue="id"
      [ngModel]="store.space()"
      (ngModelChange)="store.space.set($event)"
    />
    <section class="rail-section">
      <h3>Conversations</h3>
      <ul>
        <li>Saturday match</li>
        <li>March bills</li>
        <li>Leo's dentist</li>
      </ul>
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

  // Once signed in, the caller's real spaces (from init_user_record)
  // replace the mockup's decorative family/private/work list.
  protected readonly spaces = computed(() => {
    const live = this.store.liveSpaces();
    if (live.length === 0) return SPACES;
    return live.map((s) => ({ id: s.id, name: s.title || s.type, icon: s.type === 'family' ? 'pi pi-home' : 'pi pi-briefcase' }));
  });
}
