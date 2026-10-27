import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { Select } from 'primeng/select';
import { Tag } from 'primeng/tag';
import { Button } from 'primeng/button';
import { ChatStore } from '../chat-store';
import { SCOPES, MODELS, type ScopeId } from '../mock/conversation';

@Component({
  selector: 'app-context-panel',
  imports: [RouterLink, FormsModule, ToggleSwitch, Select, Tag, Button],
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
      <h3>Model</h3>
      <p-select
        [options]="models"
        [ngModel]="store.model()"
        (ngModelChange)="store.model.set($event)"
      />
    </section>
    <section>
      <h3>Channels</h3>
      <p-tag value="Web" />
      <p-tag value="Telegram" severity="secondary" />
      <p-tag value="WhatsApp" severity="secondary" />
      <p-tag value="CLI" />
    </section>
    <section>
      <h3>Mode</h3>
      @if (store.isPreview()) {
        <div class="mode-row">
          <p-tag value="Preview Mockup" severity="info" />
          <a routerLink="/" style="text-decoration: none;">
            <p-button label="Open Live Chat" icon="pi pi-sign-in" size="small" [outlined]="true" />
          </a>
        </div>
      } @else {
        <div class="mode-row">
          @if (store.isSignedIn()) {
            <p-tag [value]="'Signed in (' + store.currentUser()?.provider + ')'" severity="success" />
          } @else {
            <p-tag value="Signed out" severity="secondary" />
          }
          <a routerLink="/preview" style="text-decoration: none;">
            <p-button label="View preview" icon="pi pi-external-link" size="small" [text]="true" />
          </a>
        </div>
      }
    </section>
  `,
  styles: `
    .mode-row {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      align-items: flex-start;
    }
  `,
})
export class ContextPanel {
  protected readonly store = inject(ChatStore);
  protected readonly scopes = SCOPES;
  protected readonly models = MODELS;

  protected setScope(id: ScopeId, value: boolean) {
    this.store.scopes.update((scopes) => ({ ...scopes, [id]: value }));
  }
}
