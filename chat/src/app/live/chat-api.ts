import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth';
import { isLocalApiBaseUrl, resolveApiBaseUrl, resolveDevUid } from './config';

export interface ChatUsage {
  turns: number;
  costMicroUSD: number;
  durationMS: number;
  /** Space context + conversation history reads, before the prompt is built. */
  contextMS?: number;
  /** The single provider completion call; absent when no model was called. */
  modelMS?: number;
  /** Create/patch, validate and commit through the domain facades. */
  actionMS?: number;
  inputTokens?: number;
  outputTokens?: number;
  /** How the turn was answered: 'model', or 'fastpath' when a deterministic
   * pattern matched and no model was called at all. */
  route?: string;
}

export interface ChatSendResponse {
  conversationID: string;
  reply: string;
  actionIDs?: string[];
  links?: string[];
  usage: ChatUsage;
  /** The provider/model that actually answered this turn, when the host reports it. */
  provider?: string;
  model?: string;
}

export interface ChatMessageDto {
  at: string;
  role: 'user' | 'assistant';
  text: string;
  actionIDs?: string[];
  links?: string[];
  provider?: string;
  model?: string;
}

export interface ChatModelOption {
  id: string;
  title: string;
}

export interface ChatProviderOption {
  id: string;
  title: string;
  models: ChatModelOption[];
  defaultModel: string;
}

export interface ChatOptionsResponse {
  providers: ChatProviderOption[];
  defaultProvider: string;
}

export interface GetConversationResponse {
  conversationID: string;
  messages: ChatMessageDto[];
}

export interface SpaceBrief {
  id: string;
  type: string;
  title?: string;
}

/**
 * Talks to the real Sneat.ai Action Protocol backend (POST chat_send, GET
 * conversation), plus the bootstrap call every Sneat client makes after
 * sign-in (init_user_record) to discover the caller's spaces.
 */
@Injectable({ providedIn: 'root' })
export class ChatApiService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  readonly apiBaseUrl = resolveApiBaseUrl();

  /** The Authorization header value for the current caller: a Firebase ID
   * token in production, or `dev:<uid>` against a local server (either from
   * `?dev-uid=` or, once signed in with Firebase, the signed-in uid — local
   * servers accept only dev bearers, never real Firebase tokens). */
  private async authHeader(): Promise<string> {
    const devUid = resolveDevUid();
    if (devUid) return `Bearer dev:${devUid}`;
    if (isLocalApiBaseUrl(this.apiBaseUrl)) {
      const user = this.authService.user();
      if (user) return `Bearer dev:${user.uid}`;
    }
    const token = await this.authService.getIdToken();
    if (!token) throw new Error('Not signed in');
    return `Bearer ${token}`;
  }

  async sendMessage(
    spaceID: string,
    conversationID: string | null,
    text: string,
    language?: string,
    provider?: string,
    model?: string,
  ): Promise<ChatSendResponse> {
    const headers = { Authorization: await this.authHeader() };
    const body: Record<string, unknown> = { spaceID, text };
    if (conversationID) body['conversationID'] = conversationID;
    if (language) body['language'] = language;
    if (provider) body['provider'] = provider;
    if (model) body['model'] = model;
    return firstValueFrom(
      this.http.post<ChatSendResponse>(`${this.apiBaseUrl}sneatai/chat_send`, body, { headers }),
    );
  }

  /** The providers/models the host offers to choose from, and their
   * defaults. `providers` may come back empty when the host offers no
   * choice — callers should hide the picker in that case. */
  async getChatOptions(): Promise<ChatOptionsResponse> {
    const headers = { Authorization: await this.authHeader() };
    return firstValueFrom(
      this.http.get<ChatOptionsResponse>(`${this.apiBaseUrl}sneatai/chat_options`, { headers }),
    );
  }

  async getConversation(spaceID: string, conversationID: string): Promise<GetConversationResponse> {
    const headers = { Authorization: await this.authHeader() };
    return firstValueFrom(
      this.http.get<GetConversationResponse>(`${this.apiBaseUrl}sneatai/conversation`, {
        headers,
        params: { spaceID, conversationID },
      }),
    );
  }

  /** Bootstraps the caller (idempotent) and returns their spaces. */
  async initUserRecord(): Promise<Record<string, SpaceBrief>> {
    const headers = { Authorization: await this.authHeader() };
    const user = this.authService.user();
    const devUid = resolveDevUid();
    const email = user?.email ?? `${devUid ?? user?.uid ?? 'anon'}@local.test`;
    const body = {
      authProvider: 'password',
      email,
      emailIsVerified: true,
      ianaTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      names: { firstName: user?.displayName ?? 'Sneat Chat user' },
    };
    const resp = await firstValueFrom(
      this.http.post<{ spaces: Record<string, SpaceBrief> }>(
        `${this.apiBaseUrl}users/init_user_record`,
        body,
        { headers },
      ),
    );
    return resp.spaces ?? {};
  }
}
