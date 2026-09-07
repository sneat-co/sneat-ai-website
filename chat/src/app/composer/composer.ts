import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputGroup } from 'primeng/inputgroup';
import { InputText } from 'primeng/inputtext';
import { Button } from 'primeng/button';
import { ChatStore } from '../chat-store';

/**
 * The message input row, pinned to the bottom of the thread column (the
 * thread scrolls behind it — see shell.scss). Provider/model choice lives
 * in the left rail's Settings section now, so this is input-only.
 */
@Component({
  selector: 'app-composer',
  imports: [FormsModule, InputGroup, InputText, Button],
  template: `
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
  styles: `
    :host {
      display: block;
    }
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
