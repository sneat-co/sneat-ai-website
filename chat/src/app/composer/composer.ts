import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputGroup } from 'primeng/inputgroup';
import { InputText } from 'primeng/inputtext';
import { Button } from 'primeng/button';
import { ChatStore } from '../chat-store';

@Component({
  selector: 'app-composer',
  imports: [FormsModule, InputGroup, InputText, Button],
  template: `
    <div class="composer-wrapper">
      <p-inputgroup [class.p-disabled]="isDisabled()">
        <p-button
          icon="pi pi-paperclip"
          [text]="true"
          ariaLabel="Attach"
          [disabled]="isDisabled()"
        />
        <input
          pInputText
          type="text"
          [placeholder]="placeholder()"
          [value]="value()"
          (input)="value.set($any($event.target).value)"
          (keydown.enter)="send()"
          [disabled]="isDisabled()"
        />
        <p-button
          icon="pi pi-microphone"
          [text]="true"
          ariaLabel="Voice"
          [disabled]="isDisabled()"
        />
        <p-button
          icon="pi pi-send"
          (onClick)="send()"
          ariaLabel="Send"
          [disabled]="isDisabled() || !value().trim()"
        />
      </p-inputgroup>
      @if (isDisabled()) {
        <div class="disabled-hint">
          <i class="pi pi-lock"></i>
          <span>Sign in above to enable chat composer</span>
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
      padding: 0.75rem 1rem;
      border-top: 1px solid var(--p-content-border-color, #e2e8f0);
    }
    .composer-wrapper {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .disabled-hint {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.8rem;
      color: var(--p-text-muted-color, #64748b);
      padding: 0 0.5rem;
    }
  `,
})
export class Composer {
  protected readonly store = inject(ChatStore);
  protected readonly value = signal('');

  readonly isDisabled = computed(() => !this.store.isPreview() && !this.store.isSignedIn());

  protected readonly placeholder = computed(() =>
    this.isDisabled()
      ? 'Sign in above to enable composer…'
      : 'Message Sneat Chat…',
  );

  protected send() {
    if (this.isDisabled()) return;
    this.store.send(this.value());
    this.value.set('');
  }
}
