import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { Tag } from 'primeng/tag';
import { ChatStore } from '../chat-store';
import { SCOPES, type ScopeId } from '../mock/conversation';
import { ProviderPicker } from './provider-picker';

/**
 * The "Settings" section of the left rail, directly under Agents: the
 * provider/model picker, what the model can see, and which channels it can
 * reach the space through. Everything that used to be a separate right-hand
 * context panel lives here now, one click away from the conversation list.
 */
@Component({
  selector: 'app-settings-panel',
  imports: [FormsModule, ToggleSwitch, Tag, ProviderPicker],
  template: `
    <app-provider-picker />
    <div class="settings-group">
      <h4>What the model can see</h4>
      @for (scope of scopes; track scope.id) {
        <div class="scope-row">
          <span>{{ scope.name }}</span>
          <p-toggleswitch
            [ngModel]="store.scopes()[scope.id]"
            (ngModelChange)="setScope(scope.id, $event)"
          />
        </div>
      }
    </div>
    <div class="settings-group">
      <h4>Channels</h4>
      <div class="channel-tags">
        <p-tag value="Web" />
        <p-tag value="Telegram" severity="secondary" />
        <p-tag value="WhatsApp" severity="secondary" />
        <p-tag value="CLI" />
      </div>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      gap: var(--sneat-space-md, 0.75rem);
    }
    .settings-group h4 {
      margin: 0 0 var(--sneat-space-xs, 0.25rem);
      font-size: 0.78rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      color: var(--p-text-muted-color);
    }
    .scope-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.3rem 0;
      font-size: 0.85rem;
    }
    .channel-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }
  `,
})
export class SettingsPanel {
  protected readonly store = inject(ChatStore);
  protected readonly scopes = SCOPES;

  protected setScope(id: ScopeId, value: boolean) {
    this.store.scopes.update((scopes) => ({ ...scopes, [id]: value }));
  }
}
