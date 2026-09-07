import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Select } from 'primeng/select';
import { ChatStore } from '../chat-store';

/**
 * Compact provider/model picker for the composer row. Prototyping-stage
 * control: lets the caller pick which backend (provider) and which of its
 * models answers the next turn — see spec sneatai/chat_options. Hidden
 * entirely when the host offers no choice (`store.providers()` empty).
 */
@Component({
  selector: 'app-provider-picker',
  imports: [FormsModule, Select],
  template: `
    @if (store.providers().length) {
      <div class="provider-picker">
        <p-select
          [options]="store.providers()"
          optionLabel="title"
          optionValue="id"
          [ngModel]="store.selectedProvider()"
          (ngModelChange)="store.setProvider($event)"
          ariaLabel="Provider"
        />
        <p-select
          [options]="models()"
          optionLabel="title"
          optionValue="id"
          [ngModel]="store.selectedModel()"
          (ngModelChange)="store.setModel($event)"
          ariaLabel="Model"
        />
      </div>
    }
  `,
  styles: `
    .provider-picker {
      display: flex;
      gap: 0.4rem;
      padding: 0 0.25rem 0.4rem;
      font-size: 0.85em;
    }
  `,
})
export class ProviderPicker {
  protected readonly store = inject(ChatStore);
  protected readonly models = computed(
    () => this.store.providers().find((p) => p.id === this.store.selectedProvider())?.models ?? [],
  );
}
