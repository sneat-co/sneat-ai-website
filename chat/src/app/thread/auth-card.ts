import { Component, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Button } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { ChatStore } from '../chat-store';
import type { AuthMessage } from '../mock/conversation';

@Component({
  selector: 'app-auth-card',
  imports: [RouterLink, FormsModule, Button, InputText],
  template: `
    <div class="bubble ai auth-bubble">
      <div class="auth-header">
        <i class="pi pi-lock auth-icon"></i>
        <span>Sign in to Sneat AI</span>
      </div>
      <p class="auth-text">{{ message().text }}</p>

      @if (!store.isSignedIn()) {
        <div class="inline-buttons">
          @for (opt of message().options; track opt.id) {
            <p-button
              [label]="opt.label"
              [icon]="opt.icon"
              [outlined]="true"
              size="small"
              class="auth-opt-btn"
              [attr.data-provider]="opt.id"
              (onClick)="selectOption(opt.id, opt.label)"
            />
          }
        </div>

        @if (showEmailInput()) {
          <div class="email-input-row">
            <input
              pInputText
              type="email"
              placeholder="Enter your email address…"
              [(ngModel)]="emailValue"
              (keydown.enter)="submitEmail()"
              class="email-input"
            />
            <p-button
              label="Continue"
              icon="pi pi-arrow-right"
              size="small"
              (onClick)="submitEmail()"
            />
          </div>
        }

        <div class="preview-prompt">
          <span>Want to try Sneat Chat without signing in?</span>
          <a routerLink="/preview" class="preview-link">
            <p-button label="View preview" [text]="true" size="small" icon="pi pi-external-link" />
          </a>
        </div>
      } @else {
        <div class="signed-in-info">
          <div class="signed-in-badge">
            <i class="pi pi-check-circle signed-in-icon"></i>
            <span>
              Signed in with <strong>{{ store.currentUser()?.provider }}</strong>
              <span class="signed-in-email"> ({{ store.currentUser()?.email }})</span>
            </span>
          </div>
          <p-button
            label="Sign out"
            icon="pi pi-sign-out"
            [text]="true"
            size="small"
            severity="secondary"
            (onClick)="store.signOut()"
          />
        </div>
      }
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    .auth-bubble {
      max-width: 560px;
      padding: 1rem;
      border-radius: 14px;
      background: var(--p-surface-100, #f8fafc);
      border: 1px solid var(--p-content-border-color, #e2e8f0);
      margin: 0;
    }
    .auth-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
      font-size: 0.95rem;
      color: var(--sneat-accent, #0f766e);
      margin-bottom: 0.5rem;
    }
    .auth-icon {
      font-size: 1rem;
    }
    .auth-text {
      margin: 0 0 0.85rem 0;
      line-height: 1.45;
      color: var(--p-text-color, #334155);
      font-size: 0.92rem;
    }
    .inline-buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 0.75rem;
    }
    .auth-opt-btn {
      flex: 1 1 calc(33.333% - 0.5rem);
      min-width: 105px;
    }
    .email-input-row {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 0.75rem;
      align-items: center;
    }
    .email-input {
      flex: 1;
    }
    .preview-prompt {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.35rem;
      font-size: 0.82rem;
      color: var(--p-text-muted-color, #64748b);
      border-top: 1px solid var(--p-content-border-color, #e2e8f0);
      padding-top: 0.6rem;
      margin-top: 0.4rem;
    }
    .preview-link {
      text-decoration: none;
    }
    .signed-in-info {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.6rem 0.75rem;
      background: color-mix(in srgb, var(--sneat-accent, #0f766e) 10%, transparent);
      border-radius: 8px;
    }
    .signed-in-badge {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.88rem;
    }
    .signed-in-icon {
      color: var(--sneat-accent, #0f766e);
    }
    .signed-in-email {
      color: var(--p-text-muted-color, #64748b);
      font-size: 0.82rem;
    }
  `,
})
export class AuthCard {
  readonly store = inject(ChatStore);
  readonly message = input.required<AuthMessage>();

  protected readonly showEmailInput = signal(false);
  protected readonly emailValue = signal('');

  protected selectOption(providerId: string, providerName: string) {
    if (providerId === 'email') {
      this.showEmailInput.update((v) => !v);
      return;
    }
    this.store.signIn(providerId, providerName);
  }

  protected submitEmail() {
    const email = this.emailValue().trim() || 'alex@sneat.ai';
    this.store.signIn('email', 'Email', email);
    this.showEmailInput.set(false);
  }
}
