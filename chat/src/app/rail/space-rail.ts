import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Listbox } from 'primeng/listbox';
import { Tag } from 'primeng/tag';
import { ChatStore } from '../chat-store';
import { SPACES } from '../mock/conversation';
import { SettingsPanel } from './settings-panel';

@Component({
  selector: 'app-space-rail',
  imports: [FormsModule, Listbox, Tag, SettingsPanel],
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
      <div class="agent-tags">
        <p-tag value="Bills" />
        <p-tag value="Assets" />
        <p-tag value="Contacts" />
      </div>
    </section>
    <section class="rail-section">
      <h3>Settings</h3>
      <app-settings-panel />
    </section>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--sneat-space-lg, 1rem);
    }
    .rail-section h3 {
      margin: 0 0 var(--sneat-space-sm, 0.5rem);
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--p-text-muted-color);
    }
    .rail-section ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 0.2rem;
    }
    .rail-section li {
      padding: 0.4rem 0.5rem;
      border-radius: 8px;
      font-size: 0.9rem;
      cursor: pointer;
    }
    .rail-section li:hover {
      background: var(--p-surface-100);
    }
    .agent-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }
  `,
})
export class SpaceRail {
  protected readonly store = inject(ChatStore);

  // Once signed in, the caller's real spaces (from init_user_record)
  // replace the mockup's decorative family/private/work list.
  protected readonly spaces = computed(() => {
    const live = this.store.liveSpaces();
    if (live.length === 0) return SPACES;
    return live.map((s) => ({
      id: s.id,
      name: s.title || s.type,
      icon: s.type === 'family' ? 'pi pi-home' : 'pi pi-briefcase',
    }));
  });
}
