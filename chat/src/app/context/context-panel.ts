import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { Tag } from 'primeng/tag';
import { ChatStore } from '../chat-store';
import { SCOPES, type ScopeId } from '../mock/conversation';

@Component({
  selector: 'app-context-panel',
  imports: [FormsModule, ToggleSwitch, Tag],
  template: `
    <section>
      <h3>What the model can see</h3>
      @for (scope of scopes; track scope.id) {
        <div class="scope-row">
          <span>{{ scope.name }}</span>
          <p-toggleswitch
            [ngModel]="store.scopes()[scope.id]"
            (ngModelChange)="setScope(scope.id, $event)"
          />
        </div>
      }
    </section>
    <section>
      <h3>Channels</h3>
      <p-tag value="Web" />
      <p-tag value="Telegram" severity="secondary" />
      <p-tag value="WhatsApp" severity="secondary" />
      <p-tag value="CLI" />
    </section>
  `,
  styles: `
    .scope-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.35rem 0;
    }
  `,
})
export class ContextPanel {
  protected readonly store = inject(ChatStore);
  protected readonly scopes = SCOPES;

  protected setScope(id: ScopeId, value: boolean) {
    this.store.scopes.update((scopes) => ({ ...scopes, [id]: value }));
  }
}
