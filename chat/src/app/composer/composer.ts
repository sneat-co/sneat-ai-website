import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputGroup } from 'primeng/inputgroup';
import { InputText } from 'primeng/inputtext';
import { Button } from 'primeng/button';
import { ChatStore } from '../chat-store';
import { ProviderPicker } from './provider-picker';

@Component({
  selector: 'app-composer',
  imports: [FormsModule, InputGroup, InputText, Button, ProviderPicker],
  template: `
    <app-provider-picker />
    <p-inputgroup>
      <p-button icon="pi pi-paperclip" [text]="true" ariaLabel="Attach" />
      <input
        pInputText
        type="text"
        placeholder="Message Sneat Chat…"
        [(ngModel)]="value"
        (keydown.enter)="send()"
      />
      <p-button icon="pi pi-microphone" [text]="true" ariaLabel="Voice" />
      <p-button icon="pi pi-send" (onClick)="send()" ariaLabel="Send" />
    </p-inputgroup>
  `,
})
export class Composer {
  private readonly store = inject(ChatStore);
  protected readonly value = signal('');

  protected send() {
    this.store.send(this.value());
    this.value.set('');
  }
}
