import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Select } from 'primeng/select';
import { SelectButton } from 'primeng/selectbutton';
import { ChatStore } from '../chat-store';

/**
 * Compact provider/model picker for the composer row. Prototyping-stage
 * control: lets the caller pick which backend (provider) answers the next
 * turn, and switch between that provider's models in one click via a
 * segmented button row — see spec sneatai/chat_options. Hidden entirely
 * when the host offers no choice (`store.providers()` empty).
 */
@Component({
  selector: 'app-provider-picker',
  imports: [FormsModule, Select, SelectButton],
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
        <div class="model-tabs">
          <p-selectbutton
            [options]="models()"
            optionLabel="title"
            optionValue="id"
            [allowEmpty]="false"
            [ngModel]="store.selectedModel()"
            (ngModelChange)="store.setModel($event)"
            ariaLabel="Model"
          />
        </div>
      </div>
    }
  `,
  styles: `
    .provider-picker {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0 0.25rem 0.4rem;
      font-size: 0.85em;
    }
    .model-tabs {
      flex: 1;
      min-width: 0;
      overflow-x: auto;
    }
    .model-tabs ::ng-deep .p-selectbutton {
      flex-wrap: nowrap;
    }
  `,
})
export class ProviderPicker {
  protected readonly store = inject(ChatStore);
  protected readonly models = computed(
    () => this.store.providers().find((p) => p.id === this.store.selectedProvider())?.models ?? [],
  );
}
